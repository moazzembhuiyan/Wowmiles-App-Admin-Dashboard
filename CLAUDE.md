# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

@AGENTS.md

## What this is

Frontend-only prototype of the WowMiles platform, built from the Figma file `3j25grXniETyEvBcNjNgs2` (pages: Admin Dashboard `607:2`, Provider Portal `892:2`, Vendor Portal `709:7393`). There are three portals (admin, provider, vendor) in one Next.js app. All data is local sample data. There is no backend or API.

The README's "Project structure" section is out of date (it describes an older `src/components/dashboard` layout). Trust this file and the code instead.

## Commands

```bash
npm run dev            # dev server on http://localhost:3000 (Turbopack)
npm run build          # production build; catches Cache Components / Suspense errors that dev may not
npm run lint           # eslint
npx tsc --noEmit       # type-check
```

There is no test suite. To verify UI changes, run the app in a real browser. If you move or rename routes and see stale type errors, delete `.next`.

Demo logins (`src/features/auth/data/demo-users.ts`; the login page also has a click-to-fill "Demo accounts" box):
- admin@wowmiles.com / Admin@12345 → `/`
- provider@wowmiles.com / Provider@12345 → `/provider`
- vendor@wowmiles.com / Vendor@12345 → `/vendor`
- operations@wowmiles.com / Operations@12345, finance@wowmiles.com / Finance@12345, readonly@wowmiles.com / ReadOnly@12345 → admin portal with that role

## Next.js 16 specifics that matter here

- `next.config.ts` enables `cacheComponents` and `partialPrefetching`. Any client component that reads `usePathname`, `useSearchParams`, or route params must render inside a `<Suspense>` boundary, otherwise `next build` fails. `AppShell`, `(auth)/layout.tsx`, and the root layout's `RouteProgress` are already wrapped. Keep new code inside those boundaries.
- Route guarding lives in `src/proxy.ts`. In Next 16, `proxy.ts` replaces `middleware.ts`.
- Tailwind v4 is loaded through `@tailwindcss/turbopack`. There is no `tailwind.config`. Design tokens are CSS variables exposed through `@theme inline` in `src/app/globals.css`. Use the token classes (`bg-canvas`, `bg-surface`, `border-hairline`, `text-ink`, `text-ink-tertiary`, `text-brand`, `bg-brand-subtle`, the success/warning/error/info tokens, `shadow-card`) rather than raw hex values.

## Architecture

### Routing
- `src/app/(admin)/`: the admin portal, served at the URL root (`/`, `/bookings`, `/finance`, ...).
- `src/app/provider/**` and `src/app/vendor/**`: the provider and vendor portals.
- `src/app/(auth)/`: shared auth pages (`/login`, `/forgot-password`, `/reset-password`) plus the public partner application flow (`/apply`).
- Route files are thin. Each one exports `metadata`, renders `<PageMeta>`, and renders a single feature component. Page logic belongs in `src/features`.

### One shell for all portals
`src/components/layout/AppShell` takes a `PortalConfig` (`portal-config.ts`) that defines the brand, the nav groups, the user, and `logoutHref`. Each portal's config lives in `src/features/<portal>/<portal>-shell.tsx` and is used by that portal's `layout.tsx`. `Sidebar` and `Header` are generic, so to add a page you add a nav item to the config and do not touch the shell. The sidebar marks an item active by longest-prefix match.

`PageMeta` (`page-meta.tsx`) sets the header title and subtitle. It also portals page-level action buttons into the header's slot. `search-context.tsx` provides `useGlobalSearch` for the header search box.

### Auth: one flow for every role (a hard requirement)
All three roles use the same login, forgot-password, and reset-password screens and the same session mechanism. Do not fork any of these per role.
- `src/features/auth/roles.ts` defines `Role`, `SESSION_COOKIE` (`wm_session`, whose value is the role), `roleHome`, `PUBLIC_PATHS`, and `roleForPath`.
- `session.ts` contains `startSession` and `endSession`, which set the cookie client-side. This is prototype-only.
- `src/proxy.ts` handles routing: a signed-out user is sent to `/login`, a user on another role's portal is sent to their own home, and `/login` while signed in redirects to the role's home.
- Logout always goes through a `ConfirmModal` in the sidebar.

### Admin roles (decision D11)
`src/features/auth/permissions.ts` holds the role matrix (`administrator`, `operations`, `finance`, `read_only`), `can(role, permission)` and `canViewPath`. The role lives in the `wm_admin_role` cookie (prototype only). `(admin)/layout.tsx` reads it on the server (`server-session.ts`) and passes it to `AdminRoleProvider` (`auth/can.tsx`), which also narrows every `RowMenu` and hides `FormActionBar` for roles without write access in the current area. Use `<Can permission>`, `<Writable>` or `useCan()` for other write controls. `proxy.ts` redirects to `/` when the role may not view a path (and for new/compose/edit paths without write access).

### Features and the shared UI library
- `src/features/<portal>/<section>/{components,data}`: feature UI plus typed sample data. Portals must not import from one another. If a piece is needed by more than one portal, move it to `src/components/ui`.
- `src/components/ui/`: the one shared component library (Button, Card, Pill, Tabs, Modal plus ConfirmModal/SuccessModal/DetailsModal, Toast, DataTable/Table, Pagination, FilterMenu, RowMenu, form inputs, StatCard, BackLink, FileInput, ...). Each component has its own file, and everything is exported from `index.ts`. Reuse these rather than creating per-feature copies.
- `src/lib/`: `cn`, money formatting, and small hooks (`use-dismiss`, `use-mounted`, `use-unsaved-warning`, `validate-upload`).

### Navigation feedback
`RouteProgress` (root layout) draws a top loading bar. It starts on internal link clicks and on `popstate`, and finishes when the pathname changes. For programmatic navigation, call `startRouteProgress()` (`route-progress-events.ts`) before `router.push`. Do not patch `history.pushState`: doing so caused a "useInsertionEffect must not schedule updates" React error. Each portal also has a `loading.tsx` skeleton.
