/**
 * Pure business rules for the manufacturing process.
 * Kept free of I/O so they can be unit-tested in isolation.
 */

export type OrderStatus = "PENDING" | "IN_PROGRESS" | "COMPLETED" | "CANCELLED";

export class DomainError extends Error {
  constructor(
    message: string,
    public readonly code:
      | "INVALID_STATUS"
      | "SKIP_STEP"
      | "CAPACITY_FULL"
      | "INSUFFICIENT_STOCK"
      | "NO_CURRENT_STEP"
      | "ALREADY_AT_LAST"
      | "VALIDATION",
  ) {
    super(message);
    this.name = "DomainError";
  }
}

export function assertCanAdvance(status: OrderStatus): void {
  if (status === "COMPLETED" || status === "CANCELLED") {
    throw new DomainError(
      `Cannot advance an order with status ${status}`,
      "INVALID_STATUS",
    );
  }
}

export function assertSequentialAdvance(
  currentSequenceNo: number,
  nextSequenceNo: number,
): void {
  if (nextSequenceNo !== currentSequenceNo + 1) {
    throw new DomainError(
      `Steps must be completed in sequence (expected ${currentSequenceNo + 1}, got ${nextSequenceNo})`,
      "SKIP_STEP",
    );
  }
}

export function assertCapacityAvailable(
  capacity: number,
  currentWip: number,
): void {
  if (currentWip >= capacity) {
    throw new DomainError(
      `Step is at capacity (${currentWip}/${capacity}). Wait for WIP to clear.`,
      "CAPACITY_FULL",
    );
  }
}

export type StockNeed = {
  resourceId: string;
  resourceName: string;
  category: string;
  required: number;
  available: number;
};

/** Materials with limited stock must be available; machine/labour are tracked but not blocked. */
export function assertMaterialStock(needs: StockNeed[]): void {
  const shortages = needs.filter(
    (n) => n.category === "MATERIAL" && n.available < n.required,
  );
  if (shortages.length > 0) {
    const detail = shortages
      .map((s) => `${s.resourceName}: need ${s.required}, have ${s.available}`)
      .join("; ");
    throw new DomainError(`Insufficient material stock — ${detail}`, "INSUFFICIENT_STOCK");
  }
}

export function scaleRequirements(
  requirements: Array<{ resourceId: string; quantity: number }>,
  orderQuantity: number,
): Array<{ resourceId: string; quantity: number }> {
  return requirements.map((r) => ({
    resourceId: r.resourceId,
    quantity: r.quantity * orderQuantity,
  }));
}

export function isLastStep(sequenceNo: number, totalSteps: number): boolean {
  return sequenceNo >= totalSteps;
}
