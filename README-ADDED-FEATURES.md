# ClearCRM – Added query management and password visibility

## Added in this update
- Password show/hide control on sign-in, sign-up and Admin-created team member forms.
- User query submission with subject, description and Low/Medium/High priority.
- Admin query inbox showing all submitted queries and the employee who raised each one.
- Admin response and status update (Open, In Progress, Resolved).
- Users can see only their own queries and Admin responses; Admin can see all queries.
- PostgreSQL `queries` table and indexes are included in `server/src/db/schema.sql`.

## Apply the database change
From the `server` directory, with PostgreSQL running and `.env` configured:

```bash
npm run db:init
```

The initializer uses `CREATE TABLE IF NOT EXISTS`, so it adds the new table without deleting existing users or customers. It does not reset an existing Admin password.

## Run locally
Terminal 1:

```bash
cd server
npm install
npm run dev
```

Terminal 2:

```bash
cd client
npm install
npm run dev
```

Open `http://localhost:5173`.

## New API endpoints
- `GET /api/queries` – authenticated user sees their own queries; Admin sees all.
- `POST /api/queries` – authenticated user submits a query.
- `PATCH /api/queries/:id/respond` – Admin-only response and status update.

## Deployment notes
Deploy the backend and frontend as separate services or configure a single hosting platform with a PostgreSQL database. Set the production `DATABASE_URL`, a strong `JWT_SECRET` (32+ characters), `NODE_ENV=production`, `COOKIE_SECURE=true`, and `CLIENT_ORIGIN` to the deployed frontend origin. Use HTTPS. Run `npm run db:init` once against the production database before testing. Never commit `.env` or real customer data.

## Demo flow
1. Sign in as a normal User and open **My queries**.
2. Submit a sample query with priority.
3. Sign out and sign in as Admin.
4. Open **Customer queries**, enter a response and choose a status, then send.
5. Sign back in as the User to show the response and status.
