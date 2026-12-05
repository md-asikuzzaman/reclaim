import { Prisma } from "@prisma/client";
import { ZodError } from "zod";

type ApiSuccess<T> = {
  success: true;
  message: string;
  data: T;
  meta: Record<string, unknown>;
};

type ApiFailure = {
  success: false;
  message: string;
  error: {
    code: string;
    details?: unknown;
  };
};

export class ApiError extends Error {
  constructor(
    message: string,
    readonly status: number,
    readonly code: string,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

export function apiSuccess<T>(
  data: T,
  message = "Success",
  status = 200,
  meta: Record<string, unknown> = {},
) {
  const body: ApiSuccess<T> = { success: true, message, data, meta };
  return Response.json(body, { status });
}

export function apiFailure(
  message: string,
  code: string,
  status: number,
  details?: unknown,
) {
  const body: ApiFailure = {
    success: false,
    message,
    error: { code, ...(details === undefined ? {} : { details }) },
  };
  return Response.json(body, { status });
}

export function handleApiError(error: unknown) {
  if (error instanceof ApiError) {
    return apiFailure(error.message, error.code, error.status);
  }

  if (error instanceof ZodError) {
    return apiFailure(
      "Please check the submitted information.",
      "VALIDATION_ERROR",
      422,
      error.issues.map((issue) => ({
        field: issue.path.join("."),
        message: issue.message,
      })),
    );
  }

  if (error instanceof SyntaxError) {
    return apiFailure("Request body must be valid JSON.", "BAD_REQUEST", 400);
  }

  if (
    error instanceof Prisma.PrismaClientKnownRequestError &&
    error.code === "P2002"
  ) {
    return apiFailure("A record with that information already exists.", "CONFLICT", 409);
  }

  console.error("Unexpected API error.");
  return apiFailure(
    "An unexpected error occurred. Please try again.",
    "INTERNAL_SERVER_ERROR",
    500,
  );
}
