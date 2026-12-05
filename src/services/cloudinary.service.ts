import { v2 as cloudinary } from "cloudinary";
import { ApiError } from "@/lib/api-response";
import {
  ALLOWED_IMAGE_TYPES,
  MAX_IMAGE_SIZE_BYTES,
} from "@/lib/validations/image";

const imageFolder = process.env.CLOUDINARY_UPLOAD_FOLDER || "reclaim/items";

function getCloudinaryClient() {
  const cloudName = process.env.CLOUDINARY_CLOUD_NAME;
  const apiKey = process.env.CLOUDINARY_API_KEY;
  const apiSecret = process.env.CLOUDINARY_API_SECRET;

  if (!cloudName || !apiKey || !apiSecret) {
    throw new ApiError(
      "Image storage is not configured. Contact the site administrator.",
      503,
      "IMAGE_STORAGE_UNAVAILABLE",
    );
  }

  cloudinary.config({
    cloud_name: cloudName,
    api_key: apiKey,
    api_secret: apiSecret,
    secure: true,
  });

  return cloudinary;
}

function hasExpectedSignature(file: File, bytes: Buffer) {
  if (file.type === "image/jpeg") {
    return bytes.length >= 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
  }

  if (file.type === "image/png") {
    return bytes.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]));
  }

  if (file.type === "image/webp") {
    return (
      bytes.length >= 12 &&
      bytes.toString("ascii", 0, 4) === "RIFF" &&
      bytes.toString("ascii", 8, 12) === "WEBP"
    );
  }

  return false;
}

export function validateImageFiles(files: File[]) {
  if (files.length > 3) {
    throw new ApiError("You can upload up to 3 images.", 422, "TOO_MANY_IMAGES");
  }

  for (const file of files) {
    if (!ALLOWED_IMAGE_TYPES.includes(file.type as (typeof ALLOWED_IMAGE_TYPES)[number])) {
      throw new ApiError(
        "Images must be JPEG, PNG, or WEBP files.",
        422,
        "INVALID_IMAGE_TYPE",
      );
    }

    if (file.size === 0 || file.size > MAX_IMAGE_SIZE_BYTES) {
      throw new ApiError(
        "Each image must be smaller than 5 MB.",
        422,
        "INVALID_IMAGE_SIZE",
      );
    }
  }
}

async function uploadImage(file: File) {
  const bytes = Buffer.from(await file.arrayBuffer());
  if (!hasExpectedSignature(file, bytes)) {
    throw new ApiError(
      "The selected file does not match its image format.",
      422,
      "INVALID_IMAGE_CONTENT",
    );
  }

  const client = getCloudinaryClient();

  try {
    const result = await new Promise<{ secure_url: string }>((resolve, reject) => {
      const stream = client.uploader.upload_stream(
        {
          folder: imageFolder,
          resource_type: "image",
          allowed_formats: ["jpg", "jpeg", "png", "webp"],
          overwrite: false,
        },
        (error, uploadResult) => {
          if (error || !uploadResult) {
            reject(error ?? new Error("Cloudinary returned no upload result."));
            return;
          }
          resolve(uploadResult);
        },
      );

      stream.end(bytes);
    });

    return result.secure_url;
  } catch {
    console.error("Cloudinary image upload failed.");
    throw new ApiError(
      "An image could not be uploaded. Please try again.",
      502,
      "IMAGE_UPLOAD_FAILED",
    );
  }
}

export async function uploadImages(files: File[]) {
  validateImageFiles(files);
  const uploadedUrls: string[] = [];

  try {
    for (const file of files) {
      uploadedUrls.push(await uploadImage(file));
    }
    return uploadedUrls;
  } catch (error) {
    if (uploadedUrls.length > 0) {
      try {
        const cleanup = await deleteCloudinaryImages(uploadedUrls);
        if (cleanup.failed.length > 0) {
          throw new Error("Cloudinary rejected cleanup for one or more uploaded images.");
        }
      } catch {
        console.error("Some Cloudinary uploads could not be cleaned up.");
        throw new ApiError(
          "An image upload failed and temporary files could not be cleaned up.",
          502,
          "IMAGE_UPLOAD_CLEANUP_FAILED",
        );
      }
    }
    throw error;
  }
}

function getPublicId(secureUrl: string) {
  let url: URL;
  try {
    url = new URL(secureUrl);
  } catch {
    throw new ApiError("An item contains an invalid stored image URL.", 500, "INVALID_IMAGE_URL");
  }

  if (
    url.protocol !== "https:" ||
    !/^res\.cloudinary\.com$/i.test(url.hostname)
  ) {
    throw new ApiError("An item contains an invalid stored image URL.", 500, "INVALID_IMAGE_URL");
  }

  const segments = url.pathname.split("/").filter(Boolean);
  const uploadIndex = segments.indexOf("upload");
  if (uploadIndex < 0 || segments[uploadIndex - 1] !== "image") {
    throw new ApiError("An item contains an invalid stored image URL.", 500, "INVALID_IMAGE_URL");
  }

  const assetSegments = segments.slice(uploadIndex + 1);
  if (/^v\d+$/.test(assetSegments[0] ?? "")) assetSegments.shift();
  const filename = assetSegments.pop();
  if (!filename || assetSegments.length === 0) {
    throw new ApiError("An item contains an invalid stored image URL.", 500, "INVALID_IMAGE_URL");
  }

  const publicId = [...assetSegments, filename.replace(/\.[^.]+$/, "")].join("/");
  if (!publicId || publicId.includes("..")) {
    throw new ApiError("An item contains an invalid stored image URL.", 500, "INVALID_IMAGE_URL");
  }

  return publicId;
}

export async function deleteCloudinaryImages(urls: string[]) {
  if (urls.length === 0) return { deleted: 0, failed: [] as string[] };
  const client = getCloudinaryClient();
  const outcomes = await Promise.allSettled(
    urls.map((url) => client.uploader.destroy(getPublicId(url), { resource_type: "image" })),
  );
  const failed: string[] = [];

  outcomes.forEach((outcome, index) => {
    if (outcome.status === "rejected") {
      failed.push(urls[index]);
      return;
    }
    if (outcome.value.result !== "ok" && outcome.value.result !== "not found") {
      failed.push(urls[index]);
    }
  });

  return { deleted: urls.length - failed.length, failed };
}
