# WowMiles Admin Dashboard

A responsive frontend prototype based on the WowMiles admin dashboard design in Figma. It uses Next.js App Router, TypeScript, and Tailwind CSS. The admin, vendor and provider portals read and write through the WowMiles backend API (see "Running against the backend").

## Getting started

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Project structure

- `src/app/` — App Router pages for the dashboard, bookings, and agencies
- `src/components/layout/` — shared admin sidebar, header, and responsive shell
- `src/components/dashboard/` — overview heading, metric cards, attention list, and fund panels
- `src/components/bookings/` — booking verification controls and table
- `src/components/agencies/` — agency directory, table, and review panel
- `src/lib/` — typed sample data for dashboard, bookings, and agencies

## Running against the backend

Create `.env.local` with:

| Variable | Purpose |
|---|---|
| `API_URL` | Backend origin without the `/api/v1` suffix, e.g. `http://localhost:5000`. Only read on the server. |
| `SESSION_SECRET` | At least 32 characters. Encrypts the session cookie (AES-256-GCM) that holds the tokens, role and admin role. |

Start the backend first, then `npm run dev`.

Login flow: `/login` posts to `POST /auth/login-with-email`; the access and refresh tokens are sealed into an httpOnly cookie and never reach the browser. The proxy rotates tokens shortly before expiry and re-reads the account from `GET /auth/me`, so a role change applies without signing in again. Admins, suppliers (vendor portal) and providers can sign in; agents have no dashboard. Expired sessions go to `/login`.

Partner application (`/apply`): company details, documents, then the 6-digit email code (`POST /otp/verify?type=signup`). The signup token lives in the httpOnly `wm_apply` cookie until the code is confirmed.

Lists are paged on the server with `?page=N` (25 per page) using the backend `meta`.
