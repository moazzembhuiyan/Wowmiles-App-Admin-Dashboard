# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

@AGENTS.md

## What this is

The WowMiles dashboard: admin, provider and vendor (supplier) portals in one Next.js app, talking to the real WowMiles backend. The UI is the Figma design (Figma file `3j25grXniETyEvBcNjNgs2`) built with Tailwind and the in-house components in `src/components/ui`. Data flows through **Redux Toolkit + RTK Query**, and the folders follow the Consult dashboard layout: `app/<portal>/<section>/_components`, `redux/api/<area>Api.ts`.

This branch (`rewrite/consult-structure`) rewrites the server-action version on `main`. The screens and their wording are the same as on `main`; what changed is where the data comes from.

## Commands

```bash
npm run dev         # http://localhost:3000
npm run build       # production build
npm run lint        # eslint
npm run typecheck   # tsc --noEmit
```

There is no test suite: check UI changes in a browser. `.env` needs `API_URL`, the backend origin without `/api/v1` (see `.env.example`).

## Security note

Commit d3e51f2 on `main` hid an obfuscated payload in `init` and `eslint.config.mjs`, and bf8b6e8 removed it. Before you run any npm script, check that `package.json` scripts, `eslint.config.mjs` and any new root files contain no hidden code, for example no line longer than 1000 characters.

## Structure

```
src/
├── app/
│   ├── (Auth)/                    login, forgot-password (+/sent), reset-password (?token=, /success, /expired),
│   │                              set-new-password, apply (partner signup). _components/ holds the auth frame and forms.
│   ├── admin/                     admin portal: dashboard, bookings, agencies, loyalty, events, academy, support,
│   │                              vendors, experiences, rewards, campaigns, notifications, finance, reports,
│   │                              settings, team, audit-log, profile. _components/AdminShell.tsx = sidebar config.
│   ├── provider/                  provider portal (_components/ProviderShell.tsx)
│   ├── vendor/                    vendor portal (_components/VendorShell.tsx, _shared/ helpers)
│   └── api/v1/[...path]/route.ts  same-origin proxy to the backend
├── components/
│   ├── ui/                        the shared design-system components (Button, Card, Pill, Tabs, Modal, DataTable, …)
│   ├── layout/                    AppShell, Sidebar, Header, PageMeta, PageSkeleton, route states, route progress
│   └── shared/ErrorState.tsx      failed RTK Query call, in the route-state style
├── config/                        roles.ts (portals, cookies, routing), permissions.ts (admin role matrix)
├── hooks/                         can.tsx (AdminRoleProvider, useCan, Can, Writable), useLogout, usePortalGuard
├── lib/                           cn, format-eur, paging, small hooks
├── redux/
│   ├── api/baseApi.ts             Bearer token, one shared refresh on 401, ApiResponse envelope, qs(), newIdempotencyKey()
│   ├── api/*.ts, api/provider/*, api/vendor/*   one injectEndpoints file per area
│   ├── features/authSlice.ts      user + tokens (persisted to localStorage), routing cookies
│   └── store.ts, hooks.ts, lib/ReduxProvider.tsx
├── schema/authSchema.ts           Zod password rules
├── utils/                         customMessage (parseApiError), format, session (toSession), token
└── proxy.ts                       route guard (Next 16 replaces middleware.ts with proxy.ts)
```

## How a page is built

1. `page.tsx` is a server file. It exports `metadata`, awaits `params`/`searchParams`, and renders one client container from `_components/`.
2. The container calls RTK Query hooks. While loading it shows `PageSkeleton`. On an error it shows `ErrorState`, or `RouteNotFound` on a 404. It sets the header with `PageMeta` and renders the design component.
3. Mapping from API shapes to view models lives in `_components/mappers.ts`. Writes go through a per-section hook in `_components/actions.ts` (for example `useBookingActions()`). The hook wraps the mutations and returns `{ ok, error }` with friendly messages for the backend's error codes, so components keep their toast/inline feedback.
4. Keep markup and Tailwind classes as the design has them. Use the token classes (`bg-canvas`, `bg-surface`, `border-hairline`, `text-ink`, `text-ink-tertiary`, `text-brand`, `bg-brand-subtle`, status tokens, `shadow-card`), not raw hex.
5. Client components that read `useSearchParams` sit under a page that is dynamic (it awaits `searchParams`), or inside `<Suspense>`.

## How the pieces fit

- **API calls:** the browser calls this app's `/api/v1/*`, and `app/api/v1/[...path]/route.ts` forwards the call to `API_URL` server to server. This avoids CORS and mixed content, because the backend is plain http. It also drops the browser `Origin` header, because the backend answers HTTP 500 for origins that are not on its allow-list. Responses are `{ success, message, data, meta }`. Errors may start with a machine code, as in `ADMIN_READ_ONLY: …`, which `parseApiError` splits off.
- **Auth:**
  - `POST /auth/login-with-email` returns the user plus `accessToken`, `refreshToken` and `refreshTokenExpiresAt`. Backend role `supplier` maps to the `vendor` portal, and agents have no dashboard (see `toSession`).
  - Tokens live in the persisted auth slice. The `wm_token` and `wm_role` cookies exist only for `proxy.ts` routing.
  - On a 401, the app tries one `POST /auth/refresh-token` with `{ refreshToken }`. If that fails, it logs out and goes to `/login?expired=1`.
  - Accounts with `needsPasswordChange` can only reach `/set-new-password`.
  - Each portal layout runs `usePortalGuard(role)`.
- **Admin roles:** the matrix is in `config/permissions.ts`. `AdminShell` hides areas a role cannot view, and `RouteForbidden` sends a forbidden URL back to the dashboard. `AdminRoleProvider` narrows every `RowMenu` and hides `FormActionBar`/`Writable` where the role cannot write. For other write controls use `<Can permission>` or `useCan()`. The backend enforces the same rules.
- **Money:** amounts are euro minor units (cents) unless an API field says otherwise (some supplier fields are whole euros, see `vendor/*/mappers.ts`). Miles and money writes send an `Idempotency-Key` created once per user action.

## Still sample data or local-only (no backend endpoint yet)

- Admin: `/admin/finance/subscriptions/[vendorId]` and `/plans/[id]`.
- Vendor: `/vendor/commissions/fund` and `/fund/refund`, `/vendor/team/account`, `/vendor/subscription/billing`. `/vendor/team`, `/vendor/subscription` and `/invoices` are "not available" placeholders.
- These actions only show a toast and send nothing: commission query, statement "Pay" and "Download PDF", and network "Ask Beverly to introduce us".
- These figures are hard-coded, as in the design: the reward sidebar "Redemption this month", the campaign budget split, "of 1,284 active", the consultant detail value cards, and "November statement" in vendor reservations.
