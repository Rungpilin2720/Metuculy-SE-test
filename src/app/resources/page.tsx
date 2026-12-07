import { getResourceSummary } from "@/lib/domain/queries";
import { formatDateTime, formatNumber } from "@/lib/format";

export const dynamic = "force-dynamic";

export default async function ResourcesPage() {
  const data = await getResourceSummary();

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1>Resource consumption</h1>
          <p>
            Materials are stock-limited and deducted when a step completes. Machine time and labour
            are tracked for visibility without blocking advancement.
          </p>
        </div>
      </div>

      <section className="panel panel-pad" style={{ marginBottom: "1rem" }}>
        <h2 className="section-title">Current stock & consumption</h2>
        <div className="table-wrap">
          <table className="data">
            <thead>
              <tr>
                <th>Resource</th>
                <th>Category</th>
                <th>Stock</th>
                <th>Planned used</th>
                <th>Actual used</th>
              </tr>
            </thead>
            <tbody>
              {data.resources.map((r) => (
                <tr key={r.id}>
                  <td>
                    <strong>{r.name}</strong>
                  </td>
                  <td className="muted">{r.category.replace(/_/g, " ")}</td>
                  <td className="mono">
                    {formatNumber(r.stock)} {r.unit}
                  </td>
                  <td className="mono">
                    {formatNumber(r.plannedConsumed)} {r.unit}
                  </td>
                  <td className="mono">
                    {formatNumber(r.actualConsumed)} {r.unit}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <div className="layout-split">
        <section className="panel panel-pad">
          <h2 className="section-title">Usage by step</h2>
          {data.byStep.length === 0 ? (
            <p className="empty">No consumption recorded yet.</p>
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
                  {data.byStep.flatMap((step) =>
                    step.items.map((item) => (
                      <tr key={`${step.stepName}-${item.resourceName}`}>
                        <td>
                          {step.sequenceNo}. {step.stepName}
                        </td>
                        <td>{item.resourceName}</td>
                        <td className="mono">
                          {formatNumber(item.actual)} {item.unit}
                        </td>
                      </tr>
                    )),
                  )}
                </tbody>
              </table>
            </div>
          )}
        </section>

        <section className="panel panel-pad">
          <h2 className="section-title">Bill of resources / step</h2>
          <div className="table-wrap">
            <table className="data">
              <thead>
                <tr>
                  <th>Step</th>
                  <th>Resource</th>
                  <th>Per unit</th>
                </tr>
              </thead>
              <tbody>
                {data.requirements.map((req) => (
                  <tr key={`${req.stepName}-${req.resourceName}`}>
                    <td>
                      {req.sequenceNo}. {req.stepName}
                    </td>
                    <td>{req.resourceName}</td>
                    <td className="mono">
                      {formatNumber(req.quantity)} {req.unit}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>

      <section className="panel panel-pad" style={{ marginTop: "1rem" }}>
        <h2 className="section-title">Recent usage events</h2>
        <div className="table-wrap">
          <table className="data">
            <thead>
              <tr>
                <th>When</th>
                <th>Order</th>
                <th>Step</th>
                <th>Resource</th>
                <th>Qty</th>
              </tr>
            </thead>
            <tbody>
              {data.recentUsages.map((u) => (
                <tr key={u.id}>
                  <td className="mono muted">{formatDateTime(u.recordedAt)}</td>
                  <td className="mono">{u.order.code}</td>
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
      </section>
    </div>
  );
}
