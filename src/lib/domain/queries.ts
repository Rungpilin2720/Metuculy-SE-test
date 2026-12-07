import { prisma } from "@/lib/prisma";

export async function getBoard() {
  const steps = await prisma.step.findMany({
    orderBy: { sequenceNo: "asc" },
    include: {
      orders: {
        where: { status: "IN_PROGRESS" },
        orderBy: [{ priority: "desc" }, { dueDate: "asc" }],
      },
      requirements: { include: { resource: true } },
    },
  });

  return steps.map((step) => ({
    ...step,
    wip: step.orders.length,
    capacityRemaining: Math.max(0, step.capacity - step.orders.length),
    isFull: step.orders.length >= step.capacity,
  }));
}

export async function getOverview() {
  const [orders, steps, resources, recentEvents] = await Promise.all([
    prisma.order.findMany({
      include: { currentStep: true },
      orderBy: { updatedAt: "desc" },
    }),
    prisma.step.findMany({
      orderBy: { sequenceNo: "asc" },
      include: {
        _count: { select: { orders: { where: { status: "IN_PROGRESS" } } } },
      },
    }),
    prisma.resource.findMany({ orderBy: { name: "asc" } }),
    prisma.auditEvent.findMany({
      orderBy: { createdAt: "desc" },
      take: 12,
      include: { order: true },
    }),
  ]);

  const byStatus = {
    PENDING: orders.filter((o) => o.status === "PENDING").length,
    IN_PROGRESS: orders.filter((o) => o.status === "IN_PROGRESS").length,
    COMPLETED: orders.filter((o) => o.status === "COMPLETED").length,
    CANCELLED: orders.filter((o) => o.status === "CANCELLED").length,
  };

  const now = new Date();
  const overdue = orders.filter(
    (o) =>
      o.status === "IN_PROGRESS" &&
      o.dueDate !== null &&
      o.dueDate.getTime() < now.getTime(),
  );

  const bottlenecks = steps
    .map((s) => ({
      id: s.id,
      name: s.name,
      sequenceNo: s.sequenceNo,
      capacity: s.capacity,
      wip: s._count.orders,
      utilization: s.capacity === 0 ? 0 : s._count.orders / s.capacity,
    }))
    .filter((s) => s.utilization >= 0.8);

  const lowStock = resources.filter(
    (r) => r.category === "MATERIAL" && r.stock <= 10,
  );

  return {
    byStatus,
    totalOrders: orders.length,
    orders,
    steps: steps.map((s) => ({
      id: s.id,
      name: s.name,
      sequenceNo: s.sequenceNo,
      capacity: s.capacity,
      wip: s._count.orders,
    })),
    overdue,
    bottlenecks,
    lowStock,
    recentEvents,
  };
}

export async function getResourceSummary() {
  const [resources, usages, requirements] = await Promise.all([
    prisma.resource.findMany({ orderBy: [{ category: "asc" }, { name: "asc" }] }),
    prisma.resourceUsage.findMany({
      include: {
        resource: true,
        step: true,
        order: true,
      },
      orderBy: { recordedAt: "desc" },
    }),
    prisma.stepResourceRequirement.findMany({
      include: { step: true, resource: true },
    }),
  ]);

  const consumedByResource = new Map<string, { planned: number; actual: number }>();
  for (const u of usages) {
    const cur = consumedByResource.get(u.resourceId) ?? { planned: 0, actual: 0 };
    cur.planned += u.plannedQty;
    cur.actual += u.actualQty;
    consumedByResource.set(u.resourceId, cur);
  }

  const byStep = new Map<
    string,
    { stepName: string; sequenceNo: number; items: Array<{ resourceName: string; actual: number; unit: string }> }
  >();

  for (const u of usages) {
    const key = u.stepId;
    const entry = byStep.get(key) ?? {
      stepName: u.step.name,
      sequenceNo: u.step.sequenceNo,
      items: [],
    };
    const existing = entry.items.find((i) => i.resourceName === u.resource.name);
    if (existing) {
      existing.actual += u.actualQty;
    } else {
      entry.items.push({
        resourceName: u.resource.name,
        actual: u.actualQty,
        unit: u.resource.unit,
      });
    }
    byStep.set(key, entry);
  }

  return {
    resources: resources.map((r) => {
      const consumed = consumedByResource.get(r.id) ?? { planned: 0, actual: 0 };
      return {
        ...r,
        plannedConsumed: consumed.planned,
        actualConsumed: consumed.actual,
      };
    }),
    recentUsages: usages.slice(0, 30),
    byStep: Array.from(byStep.values()).sort((a, b) => a.sequenceNo - b.sequenceNo),
    requirements: requirements
      .map((r) => ({
        stepName: r.step.name,
        sequenceNo: r.step.sequenceNo,
        resourceName: r.resource.name,
        quantity: r.quantity,
        unit: r.resource.unit,
        category: r.resource.category,
      }))
      .sort((a, b) => a.sequenceNo - b.sequenceNo || a.resourceName.localeCompare(b.resourceName)),
  };
}

export async function listSteps() {
  return prisma.step.findMany({
    orderBy: { sequenceNo: "asc" },
    include: { requirements: { include: { resource: true } } },
  });
}
