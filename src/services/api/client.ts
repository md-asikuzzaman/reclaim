export type ApiEnvelope<T> =
  | {
      success: true;
      message: string;
      data: T;
      meta: Record<string, unknown>;
    }
  | {
      success: false;
      message: string;
      error: { code: string; details?: unknown };
    };

export class ApiClientError extends Error {
  constructor(
    message: string,
    readonly status: number,
    readonly code: string,
  ) {
    super(message);
    this.name = "ApiClientError";
  }
}

export async function parseApiResponse<T>(response: Response): Promise<T> {
  const body = (await response.json()) as ApiEnvelope<T>;

  if (!response.ok || !body.success) {
    if (!body.success) {
      throw new ApiClientError(body.message, response.status, body.error.code);
    }
    throw new ApiClientError(
      "The request could not be completed.",
      response.status,
      "REQUEST_FAILED",
    );
  }

  return body.data;
}
