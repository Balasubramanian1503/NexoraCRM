# ClearCRM

A compact, responsive customer relationship management app built with React + TypeScript, Node.js + Express + TypeScript, and PostgreSQL.

## Features
- Separate Admin and User login options, public User sign-up, and logout using an HTTP-only JWT cookie.
- Two roles: `ADMIN` and `USER`.
- Admin can view, create, edit, and delete all customers, and manage users. Public sign-up can only create USER accounts.
- User can view and manage only customers they own.
- Customer search, status filtering, pagination, and dashboard summaries.
- Zod request validation, parameterized SQL, password hashing, rate limiting, Helmet, and role/ownership checks.
- Responsive layout for desktop, tablet, and mobile.

## Requirements
- Node.js 20+
- PostgreSQL 14+
- npm

## 1. Database
Create a PostgreSQL database:
```sql
CREATE DATABASE clearcrm;
```
Copy `server/.env.example` to `server/.env` and set `DATABASE_URL`, `JWT_SECRET`, and the initial admin details.

## 2. Backend
```bash
cd server
npm install
npm run db:init
npm run dev
```
The API runs at `http://localhost:4000`.

The first admin is created by `npm run db:init` from `ADMIN_NAME`, `ADMIN_EMAIL`, and `ADMIN_PASSWORD`. If the email already exists, it is not recreated. New users can register from the Sign up tab; public registration never accepts an admin role.

## 3. Frontend
In another terminal:
```bash
cd client
npm install
npm run dev
```
Open `http://localhost:5173`.

## Environment
See `server/.env.example` and `client/.env.example`.

For local development the Vite dev server proxies `/api` to the backend. In production, serve the built frontend and API behind the same origin, or configure `CLIENT_ORIGIN` and `VITE_API_URL` appropriately.

## Security notes
- Passwords are stored as bcrypt hashes.
- JWT is stored in an HTTP-only, SameSite=Lax cookie, not browser localStorage.
- Use HTTPS in production and set `COOKIE_SECURE=true`.
- Set a long, random `JWT_SECRET` (32+ random bytes).
- Do not commit `.env` files.
- This starter uses cookie-based authentication. For high-risk production deployments, add CSRF protection and operational controls such as audit logging, backups, monitoring, and account recovery.

## Interface
The interface uses a navy-and-indigo visual theme with distinct Admin and User workspace headings, responsive navigation, and accessible focus states.
