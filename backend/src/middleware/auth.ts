import type { NextFunction, Request, Response } from "express";
import jwt from "jsonwebtoken";

export type JwtUser = {
  userId: string;
  email: string;
};

export type AuthenticatedRequest = Request & {
  user?: JwtUser;
};

export function requireAuth(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  const header = req.headers.authorization;

  if (!header?.startsWith("Bearer ")) {
    return res.status(401).json({ message: "Authorization bearer token is required" });
  }

  const token = header.slice("Bearer ".length);
  const secret = process.env.JWT_SECRET;

  if (!secret) {
    return res.status(500).json({ message: "JWT_SECRET is not configured" });
  }

  try {
    req.user = jwt.verify(token, secret) as JwtUser;
    return next();
  } catch {
    return res.status(401).json({ message: "Invalid or expired token" });
  }
}
