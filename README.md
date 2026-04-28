# BuildBoard — Construction Management (Frontend Demo)

A Next.js (JavaScript, App Router) frontend-only demo of a construction
management workspace. Track projects, expenses, materials, equipment and
crew across a light, airy interface with charts, daily logs, and Excel
import/export.

> The brief asked for the frontend only — no backend yet. All data is
> seeded into your browser's `localStorage` on first load, persists across
> refreshes, and can be reset from your profile page.

## Features

- **Sidebar navigation**: Dashboard, Projects, Expenses, Material, Equipment, Team Member, Profile.
- **Active project context**: every list page filters by the project you've selected in the topbar switcher (one project active at a time).
- **Dashboard**: 4 KPI cards (Budget, Spent, Remaining, Headcount) plus 4 charts (Budget vs Spent, Expenses by Category, Monthly Burn, 14-day Material Usage), equipment watchlist and certification expiry list — all scoped to the active project.
- **Projects**: grid + table views, full CRUD, "Set active" toggle, status badges, project detail page that summarises linked expenses/materials/equipment.
- **Expenses**: category tabs (Site / Team / Others), date-range and payment filters, CRUD, Excel export.
- **Materials**: per-material rail (cement, sand, concrete, steel, iron rod, diesel) with daily entry CRUD, supplier/date filters, 30-day analytics chart, and per-material **Excel import** (each material has its own column schema, validated row-by-row with error preview).
- **Equipment**: full CRUD plus a Maintenance tab tracking issue type, days to fix, estimated repair cost, technician and status.
- **Team & Vendors**: tabbed CRUD with roles (Admin/Manager/Engineer/Operator/Worker/Safety), certification expiry tracking, and a vendor directory with star ratings.
- **Light authentication**: mocked sign-in / sign-up, multi-step onboarding (company → first project → invite team), profile page with Reset Demo Data and Replay Onboarding.
- **Excel everywhere**: every list has an Export to Excel action.
- **Responsive & accessible**: sidebar collapses to a slide-over drawer on small screens, focus rings, semantic structure, modal focus management, ARIA-live toasts.

## Tech stack

- [Next.js 14](https://nextjs.org/) (App Router, JavaScript only — no TypeScript)
- [Tailwind CSS](https://tailwindcss.com/) for the light/airy design system
- [Recharts](https://recharts.org/) for charts
- [SheetJS / xlsx](https://github.com/SheetJS/sheetjs) for Excel import/export
- [react-hook-form](https://react-hook-form.com/) for form handling
- [lucide-react](https://lucide.dev/) for icons
- [date-fns](https://date-fns.org/) for date utilities

## Getting started

```bash
# from the project root
npm install
npm run dev
```

Then open <http://localhost:3000>.

You'll land on the login page. Any non-empty email + password works (this is
a frontend demo). The first time through, you'll see a 3-step onboarding —
once finished, you land on the Dashboard with rich pre-seeded data.

## Project structure

```
app/
  (auth)/       login & onboarding
  (app)/        protected workspace (sidebar shell)
    dashboard/
    projects/
    expenses/
    materials/
    equipment/
    team/
    profile/
components/
  layout/       Sidebar, Topbar, ProjectSwitcher
  ui/           Button, Card, Input, Modal, DataTable, Tabs, Toast, …
  dashboard/    StatCard, charts
  projects/, expenses/, materials/, equipment/, team/   page-specific forms
context/        AuthContext, DataContext, ProjectContext (LocalStorage-backed)
lib/            mockData, schemas, importSheet, exportSheet, utils, storage
```

## Importing materials from Excel

Each material has its own template — open Materials → pick a material →
"Import sheet" and either:

1. Click **Download template** to get an empty .xlsx with the right columns,
   fill it in, then re-upload, or
2. Upload an existing sheet — column names are matched case-insensitively
   against the schema, dates and numbers are coerced, and rows with
   problems are listed (and skipped) in the preview before you commit.

Required columns vary by material (e.g. cement uses *Bags*, diesel uses
*Liters* and *Vendor*) — see `lib/schemas.js` for the full contracts.

## Notes

- All state is persisted to `localStorage` under the `bb_` prefix. Clearing
  site data (or hitting "Reset demo data" in your profile) restores the
  original seed.
- Authentication is intentionally mocked. The brief defers backend, API
  integration and real auth to a later milestone.
- The active project is persisted across reloads. Switching it instantly
  re-scopes every list page, the dashboard, and project-specific filters.

## Out of scope (deferred)

- Real backend / REST API integration
- Real authentication, password reset, RBAC server-side
- Offline / PWA, dark mode, internationalisation
