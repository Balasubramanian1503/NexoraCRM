import type { Request, Response } from "express";
import bcrypt from "bcryptjs";
import { pool } from "../db/pool";

export async function listUsers(_req: Request, res: Response) {
  const result = await pool.query(
    "SELECT id, name, email, role, created_at FROM users ORDER BY created_at DESC"
  );
  return res.json({ data: result.rows });
}

export async function createUser(req: Request, res: Response) {
  const { name, email, password, role } = req.body as {
    name: string; email: string; password: string; role: "ADMIN" | "USER";
  };
  const hash = await bcrypt.hash(password, 12);
  try {
    const result = await pool.query(
      "INSERT INTO users (name, email, password_hash, role) VALUES ($1, $2, $3, $4) RETURNING id, name, email, role, created_at",
      [name, email, hash, role]
    );
    return res.status(201).json({ data: result.rows[0] });
  } catch (error: unknown) {
    if ((error as { code?: string }).code === "23505") {
      return res.status(409).json({ message: "An account with this email already exists." });
    }
    throw error;
  }
}
