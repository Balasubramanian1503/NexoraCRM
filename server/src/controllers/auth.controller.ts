import type { Request, Response } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { pool } from "../db/pool";
import { env } from "../config/env";
import { cookieOptions } from "../middleware/auth";

export async function login(req: Request, res: Response) {
  const { email, password, portal } = req.body as { email: string; password: string; portal: "ADMIN" | "USER" };
  const result = await pool.query(
    "SELECT id, name, email, password_hash, role FROM users WHERE email = $1",
    [email]
  );
  const user = result.rows[0];
  if (!user || user.role !== portal || !(await bcrypt.compare(password, user.password_hash))) {
    return res.status(401).json({ message: "Email or password is incorrect." });
  }

  const token = jwt.sign(
    { userId: user.id, role: user.role, name: user.name, email: user.email },
    env.JWT_SECRET,
    { expiresIn: env.JWT_EXPIRES_IN as jwt.SignOptions["expiresIn"] }
  );
  res.cookie("clearcrm_session", token, cookieOptions());
  return res.json({
    user: { id: user.id, name: user.name, email: user.email, role: user.role }
  });
}

export async function logout(_req: Request, res: Response) {
  res.clearCookie("clearcrm_session", cookieOptions());
  return res.json({ message: "You have been signed out." });
}

export async function me(req: Request, res: Response) {
  return res.json({ user: req.auth });
}


// Public sign-up always creates a USER. Admin privileges can only be granted by an existing admin.
export async function signup(req: Request, res: Response) {
  const { name, email, password } = req.body as { name: string; email: string; password: string };
  const passwordHash = await bcrypt.hash(password, 12);
  try {
    const result = await pool.query(
      "INSERT INTO users (name, email, password_hash, role) VALUES ($1, $2, $3, 'USER') RETURNING id, name, email, role",
      [name, email, passwordHash]
    );
    const user = result.rows[0];
    const token = jwt.sign(
      { userId: user.id, role: user.role, name: user.name, email: user.email },
      env.JWT_SECRET,
      { expiresIn: env.JWT_EXPIRES_IN as jwt.SignOptions["expiresIn"] }
    );
    res.cookie("clearcrm_session", token, cookieOptions());
    return res.status(201).json({ user });
  } catch (error: unknown) {
    if ((error as { code?: string }).code === "23505") {
      return res.status(409).json({ message: "An account with this email already exists." });
    }
    throw error;
  }
}
