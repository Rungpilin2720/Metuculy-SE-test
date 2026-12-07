"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export function AdvanceButton({
  orderId,
  label = "Advance",
  compact = false,
}: {
  orderId: string;
  label?: string;
  compact?: boolean;
}) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function onAdvance() {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/orders/${orderId}/advance`, { method: "POST" });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Could not advance order");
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
    <div className={compact ? "action-stack compact" : "action-stack"}>
      <button
        type="button"
        className={compact ? "btn btn-primary btn-sm" : "btn btn-primary"}
        onClick={onAdvance}
        disabled={loading}
      >
        {loading ? "Working…" : label}
      </button>
      {error ? <p className="inline-error">{error}</p> : null}
    </div>
  );
}
