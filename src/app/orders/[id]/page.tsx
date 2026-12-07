import Link from "next/link";
import { notFound } from "next/navigation";
import { getOrder } from "@/lib/domain/orders";
import { formatDate, formatDateTime, formatNumber } from "@/lib/format";
import { PriorityBadge, StatusBadge } from "@/components/StatusBadge";
import { AdvanceButton } from "@/components/AdvanceButton";
import { CancelOrderButton } from "./CancelOrderButton";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ id: string }> };

export default async function OrderDetailPage({ params }: Props) {
  const { id } = await params;
  const order = await getOrder(id);
  if (!order) notFound();

  const canAdvance = order.status === "IN_PROGRESS" && order.currentStepId;
  const canCancel = order.status === "IN_PROGRESS" || order.status === "PENDING";

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <p className="muted mono" style={{ margin: 0 }}>
            <Link href="/" className="linkish">
              Overview
            </Link>{" "}
            / Order
          </p>
          <h1>{order.code}</h1>
          <p>{order.product}</p>
        </div>
        <div style={{ display: "flex", gap: "0.55rem", flexWrap: "wrap", alignItems: "flex-start" }}>
          {canAdvance ? <AdvanceButton orderId={order.id} label="Advance to next step" /> : null}
          {canCancel ? <CancelOrderButton orderId={order.id} /> : null}
        </div>
      </div>

      <section className="grid-stats">
        <div className="stat">
          <span className="stat-label">Status</span>
          <span className="stat-value" style={{ fontSize: "1.2rem", marginTop: "0.55rem" }}>
            <StatusBadge status={order.status} />
          </span>
        </div>
        <div className="stat">
          <span className="stat-label">Current step</span>
          <span className="stat-value" style={{ fontSize: "1.25rem" }}>
            {order.currentStep?.name ?? "—"}
          </span>
        </div>
        <div className="stat">
          <span className="stat-label">Priority</span>
          <span className="stat-value" style={{ fontSize: "1.2rem", marginTop: "0.55rem" }}>
            <PriorityBadge priority={order.priority} />
          </span>
        </div>
        <div className="stat">
          <span className="stat-label">Due date</span>
          <span className="stat-value" style={{ fontSize: "1.25rem" }}>
            {formatDate(order.dueDate)}
          </span>
        </div>
      </section>

      <div className="layout-split">
        <section className="panel panel-pad">
          <h2 className="section-title">Step timeline</h2>
          {order.stepRecords.length === 0 ? (
            <p className="empty">No step history yet.</p>
          ) : (
            <ul className="timeline">
              {order.stepRecords.map((record) => (
                <li key={record.id} className={record.completedAt ? undefined : "open"}>
                  <strong>
                    {record.step.sequenceNo}. {record.step.name}
                  </strong>
                  <div className="muted" style={{ fontSize: "0.88rem", marginTop: "0.2rem" }}>
                    Started {formatDateTime(record.startedAt)}
                    {record.completedAt
                      ? ` · Completed ${formatDateTime(record.completedAt)}`
                      : " · In progress"}
                  </div>
                  {record.notes ? <div style={{ marginTop: "0.25rem" }}>{record.notes}</div> : null}
                </li>
              ))}
            </ul>
          )}
        </section>

        <div style={{ display: "grid", gap: "1rem" }}>
          <section className="panel panel-pad">
            <h2 className="section-title">Resources consumed</h2>
            {order.usages.length === 0 ? (
              <p className="empty">No resources recorded yet (usage is logged when a step completes).</p>
            ) : (
              <div className="table-wrap">
                <table className="data">
                  <thead>
                    <tr>
                      <th>Step</th>
                      <th>Resource</th>
                      <th>Actual</th>
                    </tr>
                  </thead>
                  <tbody>
                    {order.usages.map((u) => (
                      <tr key={u.id}>
                        <td>{u.step.name}</td>
                        <td>{u.resource.name}</td>
                        <td className="mono">
                          {formatNumber(u.actualQty)} {u.resource.unit}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>

          <section className="panel panel-pad">
            <h2 className="section-title">Audit trail</h2>
            <ul className="event-list">
              {order.auditEvents.map((event) => (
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
