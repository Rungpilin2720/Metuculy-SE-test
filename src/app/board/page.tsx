import Link from "next/link";
import { getBoard } from "@/lib/domain/queries";
import { formatDate } from "@/lib/format";
import { PriorityBadge } from "@/components/StatusBadge";
import { AdvanceButton } from "@/components/AdvanceButton";

export const dynamic = "force-dynamic";

export default async function BoardPage() {
  const steps = await getBoard();

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1>Production board</h1>
          <p>
            Orders currently in progress at each manufacturing step. Capacity bars show WIP limits —
            advance is blocked when the next step is full or materials are short.
          </p>
        </div>
        <Link href="/orders/new" className="btn btn-primary">
          Create order
        </Link>
      </div>

      <div className="board" role="list">
        {steps.map((step) => {
          const utilization = step.capacity === 0 ? 0 : (step.wip / step.capacity) * 100;
          return (
            <section
              key={step.id}
              className={step.isFull ? "board-column full" : "board-column"}
              role="listitem"
              aria-label={step.name}
            >
              <div className="board-column-header">
                <h2>
                  {step.sequenceNo}. {step.name}
                </h2>
                <p className="muted" style={{ margin: "0.25rem 0 0", fontSize: "0.82rem" }}>
                  {step.wip}/{step.capacity} WIP
                  {step.isFull ? " · at capacity" : ""}
                </p>
                <div
                  className={utilization >= 80 ? "capacity-bar hot" : "capacity-bar"}
                  aria-hidden
                >
                  <span style={{ width: `${Math.min(100, utilization)}%` }} />
                </div>
                {step.description ? (
                  <p className="muted" style={{ margin: "0.55rem 0 0", fontSize: "0.8rem" }}>
                    {step.description}
                  </p>
                ) : null}
              </div>

              <div className="board-cards">
                {step.orders.length === 0 ? (
                  <p className="empty">No orders in this step</p>
                ) : (
                  step.orders.map((order) => (
                    <article key={order.id} className="order-card">
                      <div className="order-card-top">
                        <div>
                          <Link href={`/orders/${order.id}`} className="mono linkish">
                            {order.code}
                          </Link>
                          <h3>{order.product}</h3>
                        </div>
                        <PriorityBadge priority={order.priority} />
                      </div>
                      <div className="order-meta muted" style={{ fontSize: "0.82rem" }}>
                        <span>Qty {order.quantity}</span>
                        <span>·</span>
                        <span>Due {formatDate(order.dueDate)}</span>
                      </div>
                      <AdvanceButton orderId={order.id} compact label="Advance →" />
                    </article>
                  ))
                )}
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}
