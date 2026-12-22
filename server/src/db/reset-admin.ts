
import bcrypt from "bcryptjs";
import { pool } from "./pool";
import { env } from "../config/env";

async function main() {
  const hash = await bcrypt.hash(env.ADMIN_PASSWORD, 12);

  const result = await pool.query(
    `UPDATE users
     SET password_hash = $1
     WHERE email = $2 AND role = 'ADMIN'
     RETURNING email`,
    [hash, env.ADMIN_EMAIL.toLowerCase()]
  );

  if (result.rowCount === 0) {
    console.log("Admin account not found.");
  } else {
    console.log("Admin password reset successfully.");
  }
}

main()
  .catch(console.error)
  .finally(async () => {
    await pool.end();
  });
