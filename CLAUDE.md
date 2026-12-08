# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

@AGENTS.md

## What this is

The WowMiles dashboard: admin, provider and vendor (supplier) portals in one Next.js app, talking to the real WowMiles backend. The folder layout follows the Consult admin dashboard: Ant Design, Redux Toolkit with RTK Query, react-hook-form with Zod.

This branch (`rewrite/consult-structure`) is a rewrite of the earlier server-action version on `main`. Admin dashboard and auth are done. The other admin pages, and the provider and vendor portals, are still to port. The `main` branch's `src/features/*/api.ts` files are the reference for each endpoint and its response shape.

## Commands

```bash
npm run dev         # http://localhost:3000
npm run build       # production build
npm run lint        # eslint
npm run typecheck   # tsc --noEmit
```

`.env` needs `API_URL`, the backend origin without `/api/v1` (see `.env.example`).

## Security note

Commit d3e51f2 on `main` hid an obfuscated payload in `init` and `eslint.config.mjs`; bf8b6e8 removed it. Before you run any npm script, make sure `package.json` scripts, `eslint.config.mjs` and any new root files contain no hidden code. For example, check that no line is longer than 1000 characters.

## Structure

```
src/
├── app/
│   ├── (Auth)/                 login, forgot-password, reset-password (?token=), set-new-password
│   ├── admin/<section>/        page.tsx (metadata + one container) and _components/
│   ├── api/v1/[...path]/       same-origin proxy to the backend (see below)
│   └── layout.tsx              fonts, Providers (antd), ReduxProvider
├── components/
│   ├── Form/                   FormWrapper + UInput/USelect/UTextArea (react-hook-form via context)
│   ├── shared/                 PortalLayout, SidebarContainer, HeaderContainer, PageHeader, StatCard, StatusTag, ErrorState
│   └── SkeletonCard/
├── config/                     roles.ts (portals, cookies, routing), permissions.ts (admin role matrix), nav.tsx (sidebar)
├── hooks/                      useCan, useLogout
├── redux/
│   ├── api/baseApi.ts          RTK Query base: Bearer token, one shared refresh on 401, envelope types, qs()
│   ├── api/<area>Api.ts        one injectEndpoints file per area
│   ├── features/authSlice.ts   user, tokens (persisted to localStorage), routing cookies
│   └── store.ts, hooks.ts, lib/ReduxProvider.tsx
├── schema/                     Zod schemas
├── theme/mainTheme.ts          antd theme from the design tokens
├── utils/                      format (eur from minor units, dates), customMessage (API errors), token, session
└── proxy.ts                    route guard (Next 16 replaces middleware.ts with proxy.ts)
```

## How the pieces fit

- **API calls.** The browser calls this app's own `/api/v1/*`, and `app/api/v1/[...path]/route.ts` forwards the call to `API_URL` server to server. This avoids CORS and mixed content, because the backend is plain http. It also removes the browser `Origin` header: the backend returns HTTP 500 for any origin that is not on its allow-list. Every response is `{ success, message, data, meta }`. Error messages may start with a machine code, as in `ADMIN_READ_ONLY: ...`, and `parseApiError` splits that code out.
- **Auth.** `POST /auth/login-with-email` returns the user, `accessToken`, `refreshToken` and `refreshTokenExpiresAt`. The backend role `supplier` maps to the `vendor` portal, and agents have no dashboard. `toSession` handles both mappings. Tokens live in the persisted Redux auth slice. `wm_token` and `wm_role` cookies exist only so that `proxy.ts` can route. A 401 response triggers a single refresh through `POST /auth/refresh-token` with `{ refreshToken }`. If that refresh fails, the user is logged out and sent to `/login?expired=1`. Accounts with `needsPasswordChange` can only reach `/set-new-password`.
- **Admin roles.** `config/permissions.ts` defines the matrix (administrator, operations, finance, read_only). The sidebar hides areas a role cannot view, and `PortalLayout` shows a 403 for URLs the role cannot open. Hide write controls with `useCan()("area.write")`. The backend enforces the same rules either way.
- **Money.** Amounts arrive in euro minor units (cents). Format them with `eur()`. Miles and money writes send an `Idempotency-Key` from `newIdempotencyKey()`, created once per user action.

## Adding an admin page

1. Add `redux/api/<area>Api.ts` with `baseApi.injectEndpoints`, typed responses and `providesTags`/`invalidatesTags` from the tag list in `baseApi.ts`. Copy endpoint paths and shapes from `main`'s `src/features/admin/<area>/api.ts` and `actions.ts`.
2. Add `app/admin/<area>/page.tsx` that exports `metadata` and renders a single container from `_components/`.
3. The nav item already exists in `config/nav.tsx`.
