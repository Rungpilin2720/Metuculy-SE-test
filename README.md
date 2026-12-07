# Meticuly Flow — Manufacturing Process Tracker

Prototype platform for tracking patient-specific implant orders through a fixed multi-step manufacturing sequence, with visibility into WIP capacity and resource consumption.

Built for the **Meticuly Software Engineer preliminary assignment**.

## Features

- Create manufacturing orders and advance them through defined steps
- Production board showing orders currently in progress at each step (with WIP capacity)
- Resource consumption tracking (materials stock-limited; machine time & labour observed)
- Operations overview of all order statuses, bottlenecks, overdue, and low stock
- Order detail with step timeline, resource usage, and audit trail

## Tech stack

| Layer | Choice |
|---|---|
| App | Next.js 16 (App Router) + TypeScript |
| UI | Tailwind CSS 4 |
| DB | SQLite via Prisma 6 |
| Validation | Zod |
| Tests | Vitest (pure business rules) |

## Quick start

```bash
# 1. Install dependencies
npm install --legacy-peer-deps

# 2. Configure env
cp .env.example .env

# 3. Create DB schema + seed demo data
npx prisma migrate deploy
npm run db:seed

# 4. Run
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

### Useful scripts

| Command | Purpose |
|---|---|
| `npm run dev` | Development server |
| `npm run build` / `npm start` | Production build & serve |
| `npm test` | Unit tests for domain rules |
| `npm run db:seed` | Re-seed demo data |
| `npm run db:reset` | Reset DB + re-run migrations & seed |

## Demo walkthrough

1. **Overview** (`/`) — status counts, all orders, step load, alerts, recent activity
2. **Board** (`/board`) — Kanban-style columns per step; click **Advance →** on an order card
3. **Resources** (`/resources`) — stock, consumption by step, bill of resources, usage log
4. **New order** (`/orders/new`) — create an order (enters Design Review if capacity allows)
5. **Order detail** (`/orders/[id]`) — timeline, resources used, audit events; advance or cancel

### Seeded process

1. Design Review → 2. CNC Machining → 3. Surface Finishing → 4. Quality Inspection → 5. Packaging & Sterilization

Resources: Titanium Grade 5 (kg), CNC Machine Time (hr), Technician Labour (hr), Sterile Packaging Kit (unit).

## Business rules (summary)

- Orders move only forward in sequence (no skipping)
- Each step has a WIP capacity; advancing into a full step is blocked
- Completing a step records resource usage; **material** stock is decremented and checked
- Machine time / labour are tracked for visibility but do not block
- Every create / advance / cancel writes an audit event

## Project layout

```
prisma/                 # schema, migrations, seed
src/app/                # pages + API routes
src/components/         # shared UI
src/lib/domain/         # business rules + services
src/lib/prisma.ts       # Prisma client singleton
ASSIGNMENT_SUMMARY.md   # ~1-page written summary (deliverable)
REQUIREMENTS_ANALYSIS.md
```

## Assignment notes

- See `ASSIGNMENT_SUMMARY.md` for the written summary deliverable.
- AI-assisted tools were used during development; usage notes are in that document.
