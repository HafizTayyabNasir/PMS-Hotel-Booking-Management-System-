# Paramount PMS

A demo-grade Hotel Property Management System (PMS) with a simulated Channel Manager for **Paramount Hospitality Group** (Karachi & Islamabad properties), built with Next.js App Router, TypeScript, Tailwind CSS, Zustand (`persist`), React Hook Form + Zod, Recharts, Vitest, and Playwright.

## Tech Stack & Notes

- **Framework**: Next.js 16 (App Router, TypeScript strict mode)
- **Styling**: Tailwind CSS + Radix UI primitives + `lucide-react` + `Inter` via `next/font/google`
- **State**: Zustand with `persist` middleware (`localStorage` key `paramount_pms_v1`)
- **Forms & Validation**: `react-hook-form` + `zod`
- **Charts**: Recharts
- **Exports**: `xlsx` and `jspdf` + `jspdf-autotable` (added for real client-side Excel & PDF report downloads)
- **Testing**: Vitest (domain rules) + Playwright (end-to-end flow)

## Setup & Commands

```bash
npm install
npm run dev        # Start development server at http://localhost:3000
npm run lint       # Run ESLint
npm run typecheck  # Run TypeScript compiler check
npm test           # Run Vitest domain unit tests
npm run e2e        # Run Playwright end-to-end test (starts dev server automatically)
npm run build      # Production build
```

## Folder Structure

```text
src/
  app/
    login/page.tsx                    # Demo login + 4 quick role buttons
    (app)/layout.tsx                  # Sidebar + Topbar shell, role route guard
    (app)/dashboard/page.tsx          # KPIs & Recharts charts
    (app)/calendar/page.tsx           # Interactive Room Calendar grid
    (app)/reservations/page.tsx       # Searchable/filterable reservations list
    (app)/reservations/[id]/page.tsx  # Check In, Modify, Cancel, No-show
    (app)/front-desk/page.tsx         # Arrivals, In-house, Departures tabs
    (app)/housekeeping/page.tsx       # Room condition board & maintenance notes
    (app)/guests/page.tsx             # Guest directory (dummy data)
    (app)/guests/[id]/page.tsx        # Guest profile & stay history
    (app)/billing/page.tsx            # Folios & invoices list
    (app)/billing/[id]/page.tsx       # Folio charges, payments, Check Out
    (app)/billing/[id]/invoice/page.tsx # Printable tax invoice
    (app)/rates/page.tsx              # Rate overrides, min stay, stop sell
    (app)/channel-manager/page.tsx    # Simulated Sync (Booking.com & Agoda)
    (app)/reports/page.tsx            # Operations reports + Excel/PDF export
    (app)/settings/page.tsx           # Sample tax, properties, users & roles
    (app)/addons/page.tsx             # Static previews ("not included in scope")
  components/                         # Reusable UI, layout, and booking drawer
  lib/
    domain/                           # Pure, unit-tested business logic
    repo/                             # Repository interface + localStorage impl
    store/                            # Zustand store + seed data
    format.ts                         # PKR currency & date formatting
    rbac.ts                           # Role-based access control
  tests/                              # Vitest unit tests
e2e/                                  # Playwright E2E test suite
```

## Live Demo Script

1. Open `/login` and click **Owner** (or any of the 4 quick demo role buttons).
2. Click **Reset Demo** in the top bar to ensure the exact seed state (Karachi rooms 101 free, 102 booked for Demo Guest A on 12–13 Dec 2026; Islamabad rooms 201–203 free; Sample tax 10% exclusive).
3. Go to **Room Calendar**, click **Room 101** on **10 Dec**, and create a 1-night booking (`PKR 8,000 + 10% Sample tax = PKR 8,800`).
4. Try creating an overlapping booking on Room 101 for 10 Dec — observe the overlap block.
5. Open the reservation, click **Check In**, then **Open Billing**.
6. Record **PKR 3,000** Cash (balance `PKR 5,800`), then **PKR 5,800** Card (balance `PKR 0`), then click **Check Out** to issue `INV-KHI-0001` and mark Room 101 **Dirty**.
7. Open **View / Print Invoice** to preview the printable invoice.
8. Go to **Housekeeping** and mark Room 101 **Clean**.
9. Switch property to **Islamabad (ISB)**, open **Channel Manager**, and click **Simulate Agoda Booking** twice (`AGD-DEMO-001` allocates a room and drops availability 3 → 2; the second click is idempotent and shows `"Already received"`).
10. Change **Sample tax** in **Settings** to 15% and verify `INV-KHI-0001` remains unchanged at 10% (`PKR 8,800`).

## Swapping `src/lib/repo/` for Prisma + PostgreSQL Later

All persistence is isolated behind `PmsRepository` in `src/lib/repo/types.ts` (currently implemented by `src/lib/repo/localStorageRepo.ts`). To migrate to Prisma + PostgreSQL:

1. Add Prisma schema matching the TypeScript interfaces in `src/lib/types.ts` (`Property`, `RoomType`, `Room`, `Guest`, `Reservation`, `Folio`, `FolioCharge`, `Payment`, `RateOverride`, `TaxSettings`, `ChannelEvent`, `User`).
2. Create Next.js API routes or Server Actions backed by `PrismaClient`.
3. Implement a `prismaRepo.ts` adhering to `PmsRepository` (or async action adapters) and swap the store persistence layer without modifying any UI components or `src/lib/domain/` pure functions.
