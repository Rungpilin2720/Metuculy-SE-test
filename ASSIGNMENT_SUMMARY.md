# Manufacturing Process Tracking Platform — Written Summary

## 1. Summary of the requirements

The goal is a prototype that follows manufacturing orders through a multi-step process and shows how resources are used along the way. Users should be able to create orders, move them through the steps, see which orders are currently at each step, watch resource consumption as work progresses, and get an overview of all order statuses. How steps, orders, resources, and the UI are defined is up to me — the main point is how I think about the process as a whole.

## 2. From requirements to functional specifications

I designed the manufacturing workflow as a sequence of steps with clear progression rules, rather than treating each order as a simple status update.

| Requirement | How I turned it into behavior |
|---|---|
| Defined sequence | Orders move only to the next step — no skipping |
| Concurrent work per step | Each step has a WIP limit; if it is full, new orders cannot enter |
| Resource consumption | Each step has a resource list; usage is recorded when the step is completed |
| Visibility into progress | Order timeline, resource usage history, and an activity log |
| Overview | Status counts, step load, overdue orders, and low-stock alerts |

I assumed materials have limited stock and can block advancement, while machine time and labour are tracked for visibility but do not block. There is no login in this prototype. I used a patient-specific implant manufacturing scenario because it fits Meticuly’s domain and makes the demo easier to understand.

For example, when an order moves from Design Review into CNC Machining, the system checks whether the required materials are available. If stock is insufficient, the order cannot proceed. Once the step is completed, the system records the resource usage and updates the remaining stock.

## 3. Software design (brief)

I built this with Next.js, TypeScript, Prisma, and SQLite. I chose SQLite instead of PostgreSQL because reviewers should be able to run the project locally without installing a database server. For a one-week prototype, that mattered more than multi-user production scaling.

The app is split into UI pages, API routes, and domain services. Business rules (sequence, capacity, stock checks) live in a separate module so they are easy to test. When an order advances, the system processes the completion in a single database transaction. It records the completed step, saves resource usage, updates material stock, and moves the order to the next step. I used a transaction because those updates belong together — if stock is deducted but the order fails to move, the data would be inconsistent.

Main models: Step, Resource, Order, OrderStepRecord, ResourceUsage, and AuditEvent.

## 4. Simplified user manual

1. Install dependencies with `npm install --legacy-peer-deps`, copy `.env.example` to `.env`, then run `npx prisma migrate deploy`, `npm run db:seed`, and `npm run dev`.
2. Open **Overview** to see order status and alerts.
3. Open **Board** to see orders by step. Click **Advance →** to finish the current step.
4. Use **New order** to create work. It starts in Design Review if that step still has capacity.
5. Open an order to see its timeline, resources used, and activity history.
6. Use **Resources** to check stock and consumption by step.

## 5. Summary of the software

The prototype covers the required flows: create/advance orders, board view, resource tracking, and overview. Demo data is seeded so a reviewer can try the main paths right away.

I did not include authentication, moving orders backward, or real machine scheduling. Those felt like the next layer after the core workflow was solid. If this continued, I would add auth/roles, capture planned vs actual time on the floor, and move to PostgreSQL for multi-user use.

### AI tool usage

I used Cursor AI to help with initial scaffolding, boilerplate code, UI implementation, and documentation. I reviewed and adjusted the business logic, workflow rules, and system behavior myself. I also wrote unit tests for the core business rules to verify that the manufacturing process works as expected.
