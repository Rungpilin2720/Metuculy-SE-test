import { statusLabel, priorityLabel } from "@/lib/format";

const statusClass: Record<string, string> = {
  PENDING: "badge badge-pending",
  IN_PROGRESS: "badge badge-progress",
  COMPLETED: "badge badge-done",
  CANCELLED: "badge badge-cancelled",
};

const priorityClass: Record<string, string> = {
  LOW: "badge badge-priority-low",
  NORMAL: "badge badge-priority-normal",
  HIGH: "badge badge-priority-high",
  URGENT: "badge badge-priority-urgent",
};

export function StatusBadge({ status }: { status: string }) {
  return <span className={statusClass[status] ?? "badge"}>{statusLabel[status] ?? status}</span>;
}

export function PriorityBadge({ priority }: { priority: string }) {
  return (
    <span className={priorityClass[priority] ?? "badge"}>
      {priorityLabel[priority] ?? priority}
    </span>
  );
}
