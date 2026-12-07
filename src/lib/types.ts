export type StepSummary = {
  id: string;
  name: string;
  sequenceNo: number;
  capacity: number;
  wip: number;
};

export type OrderSummary = {
  id: string;
  code: string;
  product: string;
  quantity: number;
  priority: "LOW" | "NORMAL" | "HIGH" | "URGENT";
  dueDate: string | null;
  status: "PENDING" | "IN_PROGRESS" | "COMPLETED" | "CANCELLED";
  currentStepId: string | null;
  currentStep?: { id: string; name: string; sequenceNo: number } | null;
  createdAt: string;
  updatedAt: string;
};

export type BoardStep = {
  id: string;
  name: string;
  description: string | null;
  sequenceNo: number;
  capacity: number;
  wip: number;
  capacityRemaining: number;
  isFull: boolean;
  orders: OrderSummary[];
  requirements: Array<{
    quantity: number;
    resource: { name: string; unit: string; category: string };
  }>;
};

export type OverviewData = {
  byStatus: Record<string, number>;
  totalOrders: number;
  orders: OrderSummary[];
  steps: StepSummary[];
  overdue: OrderSummary[];
  bottlenecks: Array<{
    id: string;
    name: string;
    sequenceNo: number;
    capacity: number;
    wip: number;
    utilization: number;
  }>;
  lowStock: Array<{
    id: string;
    name: string;
    unit: string;
    stock: number;
    category: string;
  }>;
  recentEvents: Array<{
    id: string;
    action: string;
    details: string;
    createdAt: string;
    order: { code: string } | null;
  }>;
};

export type ResourceSummaryData = {
  resources: Array<{
    id: string;
    name: string;
    category: string;
    unit: string;
    stock: number;
    plannedConsumed: number;
    actualConsumed: number;
  }>;
  recentUsages: Array<{
    id: string;
    plannedQty: number;
    actualQty: number;
    recordedAt: string;
    resource: { name: string; unit: string };
    step: { name: string };
    order: { code: string };
  }>;
  byStep: Array<{
    stepName: string;
    sequenceNo: number;
    items: Array<{ resourceName: string; actual: number; unit: string }>;
  }>;
  requirements: Array<{
    stepName: string;
    sequenceNo: number;
    resourceName: string;
    quantity: number;
    unit: string;
    category: string;
  }>;
};

export type OrderDetail = OrderSummary & {
  stepRecords: Array<{
    id: string;
    startedAt: string;
    completedAt: string | null;
    notes: string | null;
    step: { id: string; name: string; sequenceNo: number };
  }>;
  usages: Array<{
    id: string;
    plannedQty: number;
    actualQty: number;
    recordedAt: string;
    resource: { name: string; unit: string; category: string };
    step: { name: string };
  }>;
  auditEvents: Array<{
    id: string;
    action: string;
    details: string;
    createdAt: string;
  }>;
};
