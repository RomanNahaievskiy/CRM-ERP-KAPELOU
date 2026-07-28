import type { ErrorRequestHandler, RequestHandler } from "express";

export const notFound: RequestHandler = (_request, response) => {
  response.status(404).json({ ok: false, error: "Not found" });
};

export const errorHandler: ErrorRequestHandler = (
  error,
  _request,
  response,
  next,
) => {
  console.error("Unhandled request error.", error);
  if (response.headersSent) {
    next(error);
    return;
  }
  response.status(500).json({ ok: false, error: "Internal server error" });
};
