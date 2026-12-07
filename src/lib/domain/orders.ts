import { prisma } from "@/lib/prisma";
import {
  DomainError,
  assertCanAdvance,
  assertCapacityAvailable,
  assertMaterialStock,
  assertSequentialAdvance,
  isLastStep,
  scaleRequirements,
} from "@/lib/domain/rules";
import type { Priority } from "@prisma/client";

export type CreateOrderInput = {
  code: string;
  product: string;
  quantity: number;
  priority?: Priority;
  dueDate?: string | null;
};

export async function listOrders() {
  return prisma.order.findMany({
    include: { currentStep: true },
    orderBy: [{ status: "asc" }, { createdAt: "desc" }],
  });
}

export async function getOrder(id: string) {
  return prisma.order.findUnique({
    where: { id },
    include: {
      currentStep: true,
      stepRecords: {
        include: { step: true },
        orderBy: { startedAt: "asc" },
      },
      usages: {
        include: { resource: true, step: true },
        orderBy: { recordedAt: "asc" },
      },
      auditEvents: { orderBy: { createdAt: "asc" } },
    },
  });
}

export async function createOrder(input: CreateOrderInput) {
  const code = input.code.trim().toUpperCase();
  const product = input.product.trim();
  const quantity = input.quantity;

  if (!code || !product) {
    throw new DomainError("Code and product are required", "VALIDATION");
  }
  if (!Number.isInteger(quantity) || quantity < 1) {
    throw new DomainError("Quantity must be a positive integer", "VALIDATION");
  }

  const existing = await prisma.order.findUnique({ where: { code } });
  if (existing) {
    throw new DomainError(`Order code ${code} already exists`, "VALIDATION");
  }

  const firstStep = await prisma.step.findFirst({ orderBy: { sequenceNo: "asc" } });
  if (!firstStep) {
    throw new DomainError("No manufacturing steps are configured", "VALIDATION");
  }

  const wip = await prisma.order.count({
    where: { currentStepId: firstStep.id, status: "IN_PROGRESS" },
  });
  assertCapacityAvailable(firstStep.capacity, wip);

  const requirements = await prisma.stepResourceRequirement.findMany({
    where: { stepId: firstStep.id },
    include: { resource: true },
  });
  const scaled = scaleRequirements(requirements, quantity);
  assertMaterialStock(
    scaled.map((s) => {
      const req = requirements.find((r) => r.resourceId === s.resourceId)!;
      return {
        resourceId: s.resourceId,
        resourceName: req.resource.name,
        category: req.resource.category,
        required: s.quantity,
        available: req.resource.stock,
      };
    }),
  );

  return prisma.$transaction(async (tx) => {
    const order = await tx.order.create({
      data: {
        code,
        product,
        quantity,
        priority: input.priority ?? "NORMAL",
        dueDate: input.dueDate ? new Date(input.dueDate) : null,
        status: "IN_PROGRESS",
        currentStepId: firstStep.id,
      },
      include: { currentStep: true },
    });

    await tx.orderStepRecord.create({
      data: { orderId: order.id, stepId: firstStep.id },
    });

    await tx.auditEvent.create({
      data: {
        orderId: order.id,
        entity: "Order",
        action: "CREATED",
        details: `Order ${code} created and entered ${firstStep.name}`,
      },
    });

    return order;
  });
}

/**
 * Completes the current step: records resource usage, decrements material stock,
 * then either moves the order to the next step or marks it COMPLETED.
 */
export async function advanceOrder(orderId: string) {
  const order = await prisma.order.findUnique({
    where: { id: orderId },
    include: { currentStep: true },
  });

  if (!order) {
    throw new DomainError("Order not found", "VALIDATION");
  }
  assertCanAdvance(order.status);

  if (!order.currentStep) {
    throw new DomainError("Order has no current step", "NO_CURRENT_STEP");
  }

  const currentStep = order.currentStep;
  const allSteps = await prisma.step.findMany({ orderBy: { sequenceNo: "asc" } });
  const lastSequence = allSteps[allSteps.length - 1]?.sequenceNo ?? 0;
  const finishingLast = isLastStep(currentStep.sequenceNo, lastSequence);

  const nextStep = finishingLast
    ? null
    : allSteps.find((s) => s.sequenceNo === currentStep.sequenceNo + 1) ?? null;

  if (!finishingLast && nextStep) {
    assertSequentialAdvance(currentStep.sequenceNo, nextStep.sequenceNo);
    const nextWip = await prisma.order.count({
      where: { currentStepId: nextStep.id, status: "IN_PROGRESS" },
    });
    assertCapacityAvailable(nextStep.capacity, nextWip);
  }

  const requirements = await prisma.stepResourceRequirement.findMany({
    where: { stepId: currentStep.id },
    include: { resource: true },
  });
  const scaled = scaleRequirements(requirements, order.quantity);
  assertMaterialStock(
    scaled.map((s) => {
      const req = requirements.find((r) => r.resourceId === s.resourceId)!;
      return {
        resourceId: s.resourceId,
        resourceName: req.resource.name,
        category: req.resource.category,
        required: s.quantity,
        available: req.resource.stock,
      };
    }),
  );

  return prisma.$transaction(async (tx) => {
    const openRecord = await tx.orderStepRecord.findFirst({
      where: { orderId: order.id, stepId: currentStep.id, completedAt: null },
      orderBy: { startedAt: "desc" },
    });
    const completedAt = new Date();
    if (openRecord) {
      await tx.orderStepRecord.update({
        where: { id: openRecord.id },
        data: { completedAt },
      });
    } else {
      await tx.orderStepRecord.create({
        data: {
          orderId: order.id,
          stepId: currentStep.id,
          startedAt: order.updatedAt,
          completedAt,
        },
      });
    }

    for (const s of scaled) {
      const req = requirements.find((r) => r.resourceId === s.resourceId)!;
      await tx.resourceUsage.create({
        data: {
          orderId: order.id,
          stepId: currentStep.id,
          resourceId: s.resourceId,
          plannedQty: s.quantity,
          actualQty: s.quantity,
          recordedAt: completedAt,
        },
      });
      if (req.resource.category === "MATERIAL") {
        await tx.resource.update({
          where: { id: s.resourceId },
          data: { stock: { decrement: s.quantity } },
        });
      }
    }

    if (finishingLast || !nextStep) {
      const updated = await tx.order.update({
        where: { id: order.id },
        data: { status: "COMPLETED", currentStepId: null },
        include: { currentStep: true },
      });
      await tx.auditEvent.create({
        data: {
          orderId: order.id,
          entity: "Order",
          action: "COMPLETED",
          details: `Order ${order.code} completed step ${currentStep.name} and finished manufacturing`,
        },
      });
      return updated;
    }

    await tx.orderStepRecord.create({
      data: { orderId: order.id, stepId: nextStep.id },
    });

    const updated = await tx.order.update({
      where: { id: order.id },
      data: { status: "IN_PROGRESS", currentStepId: nextStep.id },
      include: { currentStep: true },
    });

    await tx.auditEvent.create({
      data: {
        orderId: order.id,
        entity: "Order",
        action: "ADVANCED",
        details: `Order ${order.code} completed ${currentStep.name} → entered ${nextStep.name}`,
      },
    });

    return updated;
  });
}

export async function cancelOrder(orderId: string) {
  const order = await prisma.order.findUnique({ where: { id: orderId } });
  if (!order) {
    throw new DomainError("Order not found", "VALIDATION");
  }
  if (order.status === "COMPLETED" || order.status === "CANCELLED") {
    throw new DomainError(`Cannot cancel an order with status ${order.status}`, "INVALID_STATUS");
  }

  return prisma.$transaction(async (tx) => {
    const open = await tx.orderStepRecord.findFirst({
      where: { orderId, completedAt: null },
      orderBy: { startedAt: "desc" },
    });
    if (open) {
      await tx.orderStepRecord.update({
        where: { id: open.id },
        data: { completedAt: new Date(), notes: "Cancelled while in progress" },
      });
    }

    const updated = await tx.order.update({
      where: { id: orderId },
      data: { status: "CANCELLED", currentStepId: null },
      include: { currentStep: true },
    });

    await tx.auditEvent.create({
      data: {
        orderId,
        entity: "Order",
        action: "CANCELLED",
        details: `Order ${order.code} was cancelled`,
      },
    });

    return updated;
  });
}
