import ky, { isHTTPError, isNetworkError, isTimeoutError } from "ky";

export type HttpErrorKind = "http" | "network" | "timeout" | "unknown";

export class HttpError extends Error {
  override readonly name = "HttpError";

  constructor(
    message: string,
    readonly kind: HttpErrorKind,
    readonly status: number | null,
    cause: Error,
  ) {
    super(message, { cause });
  }
}

function normalizeHttpError(error: Error) {
  if (isHTTPError(error)) {
    return new HttpError(
      `HTTP request failed with status ${error.response.status}.`,
      "http",
      error.response.status,
      error,
    );
  }

  if (isTimeoutError(error)) {
    return new HttpError("HTTP request timed out.", "timeout", null, error);
  }

  if (isNetworkError(error) || error.name === "TypeError") {
    return new HttpError("HTTP request could not reach the server.", "network", null, error);
  }

  return new HttpError("HTTP request failed.", "unknown", null, error);
}

export const http = ky.create({
  prefix: "/api",
  timeout: 10_000,
  retry: {
    limit: 2,
  },
  hooks: {
    beforeError: [({ error }) => normalizeHttpError(error)],
  },
});
