"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";
import { Toast } from "@/components/Toast";

export default function NewOrderPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const form = new FormData(e.currentTarget);
    const payload = {
      code: String(form.get("code") ?? ""),
      product: String(form.get("product") ?? ""),
      quantity: Number(form.get("quantity") ?? 1),
      priority: String(form.get("priority") ?? "NORMAL"),
      dueDate: String(form.get("dueDate") || "") || null,
    };

    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Could not create order");
        return;
      }
      router.push(`/orders/${data.id}`);
      router.refresh();
    } catch {
      setError("Network error while creating order");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1>Create order</h1>
          <p>
            New orders enter the first step (Design Review) if capacity and materials allow. Codes
            must be unique.
          </p>
        </div>
        <Link href="/board" className="btn btn-secondary">
          Back to board
        </Link>
      </div>

      <section className="panel panel-pad">
        <form className="form" onSubmit={onSubmit}>
          <div className="field">
            <label htmlFor="code">Order code</label>
            <input
              id="code"
              name="code"
              required
              placeholder="ORD-1010"
              className="mono"
              autoComplete="off"
            />
          </div>

          <div className="field">
            <label htmlFor="product">Product / implant</label>
            <input
              id="product"
              name="product"
              required
              placeholder="Custom Cranial Plate — Patient H"
            />
          </div>

          <div className="field">
            <label htmlFor="quantity">Quantity</label>
            <input id="quantity" name="quantity" type="number" min={1} step={1} defaultValue={1} required />
          </div>

          <div className="field">
            <label htmlFor="priority">Priority</label>
            <select id="priority" name="priority" defaultValue="NORMAL">
              <option value="LOW">Low</option>
              <option value="NORMAL">Normal</option>
              <option value="HIGH">High</option>
              <option value="URGENT">Urgent</option>
            </select>
          </div>

          <div className="field">
            <label htmlFor="dueDate">Due date</label>
            <input id="dueDate" name="dueDate" type="date" />
          </div>

          <div style={{ display: "flex", gap: "0.6rem", flexWrap: "wrap" }}>
            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? "Creating…" : "Create & start"}
            </button>
            <Link href="/" className="btn btn-secondary">
              Cancel
            </Link>
          </div>
        </form>
      </section>

      <Toast message={error} onClose={() => setError(null)} />
    </div>
  );
}
