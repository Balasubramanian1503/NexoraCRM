import type { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
import { env } from "../config/env";
import type { UserRole } from "../types/models";

interface TokenPayload {
  userId: string;
  role: UserRole;
  name: string;
  email: string;
}

export function requireAuth(req: Request, res: Response, next: NextFunction) {
  const token = req.cookies?.clearcrm_session as string | undefined;
  if (!token) return res.status(401).json({ message: "Please sign in to continue." });

  try {
    const payload = jwt.verify(token, env.JWT_SECRET) as TokenPayload;
    req.auth = payload;
    next();
  } catch {
    res.clearCookie("clearcrm_session", cookieOptions());
    return res.status(401).json({ message: "Your session has expired. Please sign in again." });
  }
}

export function requireAdmin(req: Request, res: Response, next: NextFunction) {
  if (req.auth?.role !== "ADMIN") {
    return res.status(403).json({ message: "Administrator access is required." });
  }
  next();
}

export function cookieOptions() {
  return {
    httpOnly: true,
    secure: env.COOKIE_SECURE === "true",
    sameSite: "lax" as const,
    path: "/",
    maxAge: 8 * 60 * 60 * 1000
  };
}
