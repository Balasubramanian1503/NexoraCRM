import type { Request, Response } from "express";
import { pool } from "../db/pool";

export async function listQueries(req: Request, res: Response) {
  const isAdmin = req.auth!.role === "ADMIN";
  const values = isAdmin ? [] : [req.auth!.userId];
  const result = await pool.query(
    `SELECT q.id, q.subject, q.description, q.priority, q.status, q.admin_response,
            q.created_at, q.updated_at, q.created_by, u.name AS created_by_name
     FROM queries q JOIN users u ON u.id = q.created_by
     ${isAdmin ? "" : "WHERE q.created_by = $1"}
     ORDER BY q.created_at DESC`, values
  );
  return res.json({ data: result.rows });
}

export async function createQuery(req: Request, res: Response) {
  const { subject, description, priority } = req.body as { subject?: string; description?: string; priority?: string };
  if (!subject?.trim() || subject.trim().length > 150 || !description?.trim() || description.trim().length > 3000 || !["LOW", "MEDIUM", "HIGH"].includes(priority ?? "")) {
    return res.status(400).json({ message: "Enter a subject, description and valid priority." });
  }
  const result = await pool.query(
    `INSERT INTO queries (subject, description, priority, created_by)
     VALUES ($1, $2, $3, $4)
     RETURNING id, subject, description, priority, status, admin_response, created_at, updated_at, created_by`,
    [subject.trim(), description.trim(), priority, req.auth!.userId]
  );
  return res.status(201).json({ data: result.rows[0] });
}

export async function respondToQuery(req: Request, res: Response) {
  const { response, status } = req.body as { response?: string; status?: string };
  if (!response?.trim() || response.trim().length > 3000 || !["OPEN", "IN_PROGRESS", "RESOLVED"].includes(status ?? "")) {
    return res.status(400).json({ message: "Enter a response and valid query status." });
  }
  const result = await pool.query(
    `UPDATE queries SET admin_response = $1, status = $2, responded_by = $3, updated_at = NOW()
     WHERE id = $4 RETURNING id, subject, description, priority, status, admin_response, created_at, updated_at, created_by`,
    [response.trim(), status, req.auth!.userId, req.params.id]
  );
  if (!result.rowCount) return res.status(404).json({ message: "Query not found." });
  return res.json({ data: result.rows[0] });
}
