"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export function CancelOrderButton({ orderId }: { orderId: string }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function onCancel() {
    if (!window.confirm("Cancel this order? This cannot be undone in the prototype.")) return;
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/orders/${orderId}/cancel`, { method: "POST" });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Could not cancel order");
        return;
      }
      router.refresh();
    } catch {
      setError("Network error");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="action-stack">
      <button
        type="button"
        className="btn btn-danger"
        onClick={onCancel}
        disabled={loading}
      >
        {loading ? "Cancelling…" : "Cancel order"}
      </button>
      {error ? <p className="inline-error">{error}</p> : null}
    </div>
  );
}
