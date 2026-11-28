# WowMiles Admin Dashboard

A responsive frontend prototype based on the WowMiles admin dashboard design in Figma. It uses Next.js App Router, TypeScript, and Tailwind CSS. All dashboard values currently come from local sample data; no backend or API is connected.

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

Replace the sample data with API responses when the backend integration is ready.
