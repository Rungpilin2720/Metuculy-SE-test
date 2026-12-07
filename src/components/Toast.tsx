"use client";

import { useEffect } from "react";

export function Toast({
  message,
  tone = "error",
  onClose,
}: {
  message: string | null;
  tone?: "error" | "success";
  onClose: () => void;
}) {
  useEffect(() => {
    if (!message) return;
    const t = setTimeout(onClose, 4500);
    return () => clearTimeout(t);
  }, [message, onClose]);

  if (!message) return null;

  return (
    <div className={`toast toast-${tone}`} role="status">
      <p>{message}</p>
      <button type="button" onClick={onClose} aria-label="Dismiss">
        ×
      </button>
    </div>
  );
}
