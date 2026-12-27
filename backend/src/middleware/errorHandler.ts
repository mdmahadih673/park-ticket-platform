import type { ErrorRequestHandler, Response } from "express";

/**
 * Formats API errors using the uniform envelope defined in docs/api/API_SPECIFICATION.md.
 */
export function sendApiError(
  res: Response,
  status: number,
  code: string,
  message: string,
  details?: Record<string, unknown>,
) {
  const error = details === undefined ? { code, message } : { code, message, details };
  return res.status(status).json({ error });
}

/**
 * Global Express error-handling middleware.
 */
export const errorHandler: ErrorRequestHandler = (err: unknown, _req, res, _next) => {
  void _next;
  const error =
    typeof err === "object" && err !== null
      ? (err as {
          status?: unknown;
          code?: unknown;
          message?: unknown;
        })
      : undefined;
  const status = typeof error?.status === "number" ? error.status : 500;
  const code = typeof error?.code === "string" ? error.code : "INTERNAL_ERROR";
  const message =
    status >= 500
      ? "An unexpected server error occurred."
      : typeof error?.message === "string" && error.message
        ? error.message
        : "Request failed.";

  if (status >= 500) {
    console.error(`[backend] Request failed with status ${status} and code ${code}.`);
  }

  return sendApiError(res, status, code, message);
};
