import type { Request, Response } from "express";
import { pool } from "../db/pool";

const fields = ["name", "email", "phone", "company", "status", "notes"] as const;

export async function listCustomers(req: Request, res: Response) {
  const page = Math.max(1, Number(req.query.page) || 1);
  const limit = Math.min(50, Math.max(1, Number(req.query.limit) || 10));
  const offset = (page - 1) * limit;
  const search = String(req.query.search ?? "").trim();
  const status = String(req.query.status ?? "").trim();
  const values: unknown[] = [];
  const where: string[] = [];

  if (req.auth!.role !== "ADMIN") {
    values.push(req.auth!.userId);
    where.push(`owner_id = $${values.length}`);
  }
  if (search) {
    values.push(`%${search}%`);
    where.push(`(name ILIKE $${values.length} OR email ILIKE $${values.length} OR company ILIKE $${values.length})`);
  }
  if (["LEAD", "ACTIVE", "INACTIVE"].includes(status)) {
    values.push(status);
    where.push(`status = $${values.length}`);
  }

  const clause = where.length ? `WHERE ${where.join(" AND ")}` : "";
  const countResult = await pool.query(`SELECT COUNT(*)::int AS total FROM customers ${clause}`, values);
  const total = countResult.rows[0].total as number;
  const dataValues = [...values, limit, offset];
  const result = await pool.query(
    `SELECT c.id, c.name, c.email, c.phone, c.company, c.status, c.notes,
            c.owner_id, c.created_at, c.updated_at, u.name AS owner_name
     FROM customers c JOIN users u ON u.id = c.owner_id
     ${clause.replaceAll("owner_id", "c.owner_id").replaceAll("name ILIKE", "c.name ILIKE").replaceAll("email ILIKE", "c.email ILIKE").replaceAll("company ILIKE", "c.company ILIKE").replaceAll("status =", "c.status =")}
     ORDER BY c.created_at DESC LIMIT $${values.length + 1} OFFSET $${values.length + 2}`,
    dataValues
  );
  return res.json({ data: result.rows, pagination: { page, limit, total, pages: Math.ceil(total / limit) } });
}

export async function getCustomer(req: Request, res: Response) {
  const values = [req.params.id];
  let ownerClause = "";
  if (req.auth!.role !== "ADMIN") {
    values.push(req.auth!.userId);
    ownerClause = "AND owner_id = $2";
  }
  const result = await pool.query(`SELECT * FROM customers WHERE id = $1 ${ownerClause}`, values);
  if (!result.rowCount) return res.status(404).json({ message: "Customer not found." });
  return res.json({ data: result.rows[0] });
}

export async function createCustomer(req: Request, res: Response) {
  const data = req.body as Record<string, string | null | undefined>;
  const result = await pool.query(
    `INSERT INTO customers (name, email, phone, company, status, notes, owner_id)
     VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING *`,
    [data.name, data.email, data.phone ?? null, data.company ?? null, data.status ?? "LEAD", data.notes ?? null, req.auth!.userId]
  );
  return res.status(201).json({ data: result.rows[0] });
}

export async function updateCustomer(req: Request, res: Response) {
  const data = req.body as Record<string, string | null | undefined>;
  const entries = fields.filter((field) => data[field] !== undefined);
  const values: unknown[] = entries.map((field) => data[field]);
  values.push(req.params.id);
  let ownerClause = "";
  if (req.auth!.role !== "ADMIN") {
    values.push(req.auth!.userId);
    ownerClause = `AND owner_id = $${values.length}`;
  }
  const assignments = entries.map((field, index) => `${field} = $${index + 1}`).join(", ");
  const result = await pool.query(
    `UPDATE customers SET ${assignments}, updated_at = NOW()
     WHERE id = $${entries.length + 1} ${ownerClause} RETURNING *`,
    values
  );
  if (!result.rowCount) return res.status(404).json({ message: "Customer not found." });
  return res.json({ data: result.rows[0] });
}

export async function deleteCustomer(req: Request, res: Response) {
  const values = [req.params.id];
  let ownerClause = "";
  if (req.auth!.role !== "ADMIN") {
    values.push(req.auth!.userId);
    ownerClause = "AND owner_id = $2";
  }
  const result = await pool.query(`DELETE FROM customers WHERE id = $1 ${ownerClause} RETURNING id`, values);
  if (!result.rowCount) return res.status(404).json({ message: "Customer not found." });
  return res.json({ message: "Customer deleted." });
}

export async function dashboard(req: Request, res: Response) {
  const values: unknown[] = [];
  let where = "";
  if (req.auth!.role !== "ADMIN") {
    values.push(req.auth!.userId);
    where = "WHERE owner_id = $1";
  }
  const result = await pool.query(
    `SELECT COUNT(*)::int AS total,
      COUNT(*) FILTER (WHERE status = 'LEAD')::int AS leads,
      COUNT(*) FILTER (WHERE status = 'ACTIVE')::int AS active,
      COUNT(*) FILTER (WHERE status = 'INACTIVE')::int AS inactive
     FROM customers ${where}`,
    values
  );
  return res.json({ data: result.rows[0] });
}
