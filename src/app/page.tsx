import Link from "next/link";
import { getOverview } from "@/lib/domain/queries";
import { formatDate, formatDateTime } from "@/lib/format";
import { PriorityBadge, StatusBadge } from "@/components/StatusBadge";

export const dynamic = "force-dynamic";

export default async function OverviewPage() {
  const data = await getOverview();

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1>Operations overview</h1>
          <p>
            Live status of all manufacturing orders, step utilization, and material alerts across
            the implant production sequence.
          </p>
        </div>
        <Link href="/orders/new" className="btn btn-primary">
          Create order
        </Link>
      </div>

      <section className="grid-stats" aria-label="Order status counts">
        <div className="stat">
          <span className="stat-label">In progress</span>
          <span className="stat-value">{data.byStatus.IN_PROGRESS}</span>
        </div>
        <div className="stat">
          <span className="stat-label">Completed</span>
          <span className="stat-value">{data.byStatus.COMPLETED}</span>
        </div>
        <div className="stat">
          <span className="stat-label">Cancelled</span>
          <span className="stat-value">{data.byStatus.CANCELLED}</span>
        </div>
        <div className="stat">
          <span className="stat-label">Total orders</span>
          <span className="stat-value">{data.totalOrders}</span>
        </div>
      </section>

      <div className="layout-split">
        <section className="panel panel-pad">
          <div className="page-header" style={{ marginBottom: "0.75rem" }}>
            <h2 className="section-title" style={{ margin: 0 }}>
              All orders
            </h2>
            <Link href="/board" className="linkish">
              Open board →
            </Link>
          </div>
          <div className="table-wrap">
            <table className="data">
              <thead>
                <tr>
                  <th>Code</th>
                  <th>Product</th>
                  <th>Step</th>
                  <th>Priority</th>
                  <th>Due</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {data.orders.map((order) => (
                  <tr key={order.id}>
                    <td>
                      <Link href={`/orders/${order.id}`} className="mono linkish">
                        {order.code}
                      </Link>
                    </td>
                    <td>{order.product}</td>
                    <td>{order.currentStep?.name ?? "—"}</td>
                    <td>
                      <PriorityBadge priority={order.priority} />
                    </td>
                    <td className={order.dueDate && new Date(order.dueDate) < new Date() && order.status === "IN_PROGRESS" ? "inline-error" : ""}>
                      {formatDate(order.dueDate)}
                    </td>
                    <td>
                      <StatusBadge status={order.status} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <div style={{ display: "grid", gap: "1rem" }}>
          <section className="panel panel-pad">
            <h2 className="section-title">Step load</h2>
            <div className="table-wrap">
              <table className="data">
                <thead>
                  <tr>
                    <th>Step</th>
                    <th>WIP</th>
                    <th>Capacity</th>
                  </tr>
                </thead>
                <tbody>
                  {data.steps.map((step) => (
                    <tr key={step.id}>
                      <td>
                        {step.sequenceNo}. {step.name}
                      </td>
                      <td className="mono">{step.wip}</td>
                      <td className="mono">{step.capacity}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          <section className="panel panel-pad">
            <h2 className="section-title">Alerts</h2>
            <div className="alert-list">
              {data.bottlenecks.length === 0 && data.overdue.length === 0 && data.lowStock.length === 0 ? (
                <p className="empty">No capacity, overdue, or stock alerts.</p>
              ) : null}
              {data.bottlenecks.map((b) => (
                <div key={b.id} className="alert warn">
                  <strong>{b.name}</strong> near capacity ({b.wip}/{b.capacity})
                </div>
              ))}
              {data.overdue.map((o) => (
                <div key={o.id} className="alert danger">
                  <Link href={`/orders/${o.id}`} className="linkish">
                    {o.code}
                  </Link>{" "}
                  overdue since {formatDate(o.dueDate)}
                </div>
              ))}
              {data.lowStock.map((r) => (
                <div key={r.id} className="alert warn">
                  Low stock: {r.name} ({r.stock} {r.unit})
                </div>
              ))}
            </div>
          </section>

          <section className="panel panel-pad">
            <h2 className="section-title">Recent activity</h2>
            <ul className="event-list">
              {data.recentEvents.map((event) => (
                <li key={event.id}>
                  <span className="muted mono">{formatDateTime(event.createdAt)}</span>
                  <span>
                    <strong>{event.action}</strong> — {event.details}
                  </span>
                </li>
              ))}
            </ul>
          </section>
        </div>
      </div>
    </div>
  );
}
