import type { Request, Response } from "express";
import app from "../src/app.js";
import { connectToMongoDB } from "../src/config/db.js";
import { sendApiError } from "../src/middleware/errorHandler.js";

export default async function handler(req: Request, res: Response) {
  try {
    await connectToMongoDB();
    app(req, res);
  } catch {
    sendApiError(res, 500, "INTERNAL_ERROR", "An unexpected server error occurred.");
  }
}
