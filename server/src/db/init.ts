import fs from "node:fs";
import path from "node:path";
import bcrypt from "bcryptjs";
import { pool } from "./pool";
import { env } from "../config/env";

async function main() {
  const schema = fs.readFileSync(path.join(__dirname, "schema.sql"), "utf8");
  await pool.query('CREATE EXTENSION IF NOT EXISTS "pgcrypto"');
  await pool.query(schema);

  const existing = await pool.query("SELECT id FROM users WHERE email = $1", [env.ADMIN_EMAIL.toLowerCase()]);
  if (existing.rowCount === 0) {
    const hash = await bcrypt.hash(env.ADMIN_PASSWORD, 12);
    await pool.query(
      "INSERT INTO users (name, email, password_hash, role) VALUES ($1, $2, $3, 'ADMIN')",
      [env.ADMIN_NAME, env.ADMIN_EMAIL.toLowerCase(), hash]
    );
    console.log(`Initial admin created: ${env.ADMIN_EMAIL}`);
  } else {
    console.log("Initial admin already exists; leaving it unchanged.");
  }
  console.log("Database initialized.");
}

main().catch((error) => {
  console.error("Database initialization failed:", error);
  process.exitCode = 1;
}).finally(async () => {
  await pool.end();
});
