import { getAuth } from "@clerk/express";
import type { ApiError } from "@workspace/api-zod";
import type { RequestHandler } from "express";

export const requireAuth: RequestHandler = (req, res, next) => {
  const userId = getAuth(req).userId;

  if (!userId) {
    const response: ApiError = { error: "Unauthorized" };
    res.status(401).json(response);
    return;
  }

  res.locals.userId = userId;
  next();
};
