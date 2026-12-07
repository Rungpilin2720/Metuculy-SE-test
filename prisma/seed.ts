import { PrismaClient, Priority, OrderStatus } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  await prisma.auditEvent.deleteMany();
  await prisma.resourceUsage.deleteMany();
  await prisma.orderStepRecord.deleteMany();
  await prisma.order.deleteMany();
  await prisma.stepResourceRequirement.deleteMany();
  await prisma.resource.deleteMany();
  await prisma.step.deleteMany();

  const steps = await Promise.all([
    prisma.step.create({
      data: {
        name: "Design Review",
        description: "Review patient-specific implant design and approve CAD for production",
        sequenceNo: 1,
        capacity: 4,
      },
    }),
    prisma.step.create({
      data: {
        name: "CNC Machining",
        description: "Machine implant from titanium blank on CNC",
        sequenceNo: 2,
        capacity: 3,
      },
    }),
    prisma.step.create({
      data: {
        name: "Surface Finishing",
        description: "Polish, anodize, and prepare implant surface",
        sequenceNo: 3,
        capacity: 3,
      },
    }),
    prisma.step.create({
      data: {
        name: "Quality Inspection",
        description: "Dimensional checks, visual inspection, and documentation",
        sequenceNo: 4,
        capacity: 2,
      },
    }),
    prisma.step.create({
      data: {
        name: "Packaging & Sterilization",
        description: "Package implant and complete sterilization cycle",
        sequenceNo: 5,
        capacity: 4,
      },
    }),
  ]);

  const [design, machining, finishing, inspection, packaging] = steps;

  const resources = await Promise.all([
    prisma.resource.create({
      data: {
        name: "Titanium Grade 5",
        category: "MATERIAL",
        unit: "kg",
        stock: 120,
      },
    }),
    prisma.resource.create({
      data: {
        name: "CNC Machine Time",
        category: "MACHINE_TIME",
        unit: "hr",
        stock: 9999,
      },
    }),
    prisma.resource.create({
      data: {
        name: "Technician Labour",
        category: "LABOUR",
        unit: "hr",
        stock: 9999,
      },
    }),
    prisma.resource.create({
      data: {
        name: "Sterile Packaging Kit",
        category: "MATERIAL",
        unit: "unit",
        stock: 80,
      },
    }),
  ]);

  const [titanium, cncTime, labour, packKit] = resources;

  const requirements: Array<{ stepId: string; resourceId: string; quantity: number }> = [
    { stepId: design.id, resourceId: labour.id, quantity: 1.5 },
    { stepId: machining.id, resourceId: titanium.id, quantity: 0.8 },
    { stepId: machining.id, resourceId: cncTime.id, quantity: 4 },
    { stepId: machining.id, resourceId: labour.id, quantity: 2 },
    { stepId: finishing.id, resourceId: labour.id, quantity: 1.5 },
    { stepId: finishing.id, resourceId: cncTime.id, quantity: 1 },
    { stepId: inspection.id, resourceId: labour.id, quantity: 1 },
    { stepId: packaging.id, resourceId: packKit.id, quantity: 1 },
    { stepId: packaging.id, resourceId: labour.id, quantity: 0.5 },
  ];

  for (const req of requirements) {
    await prisma.stepResourceRequirement.create({ data: req });
  }

  const now = new Date();
  const daysFromNow = (d: number) => new Date(now.getTime() + d * 24 * 60 * 60 * 1000);

  type SeedOrder = {
    code: string;
    product: string;
    quantity: number;
    priority: Priority;
    dueDate: Date;
    status: OrderStatus;
    step: (typeof steps)[number] | null;
  };

  const seedOrders: SeedOrder[] = [
    {
      code: "ORD-1001",
      product: "Custom Cranial Plate — Patient A",
      quantity: 1,
      priority: "URGENT",
      dueDate: daysFromNow(5),
      status: "IN_PROGRESS",
      step: design,
    },
    {
      code: "ORD-1002",
      product: "Orbital Mesh — Patient B",
      quantity: 1,
      priority: "HIGH",
      dueDate: daysFromNow(8),
      status: "IN_PROGRESS",
      step: design,
    },
    {
      code: "ORD-1003",
      product: "Maxillofacial Plate — Patient C",
      quantity: 2,
      priority: "NORMAL",
      dueDate: daysFromNow(12),
      status: "IN_PROGRESS",
      step: machining,
    },
    {
      code: "ORD-1004",
      product: "Mandible Reconstruction — Patient D",
      quantity: 1,
      priority: "HIGH",
      dueDate: daysFromNow(7),
      status: "IN_PROGRESS",
      step: machining,
    },
    {
      code: "ORD-1005",
      product: "Zygomatic Implant — Patient E",
      quantity: 1,
      priority: "NORMAL",
      dueDate: daysFromNow(14),
      status: "IN_PROGRESS",
      step: finishing,
    },
    {
      code: "ORD-1006",
      product: "Temporal Mesh — Patient F",
      quantity: 1,
      priority: "LOW",
      dueDate: daysFromNow(20),
      status: "IN_PROGRESS",
      step: inspection,
    },
    {
      code: "ORD-1007",
      product: "Custom Jaw Plate — Patient G",
      quantity: 1,
      priority: "NORMAL",
      dueDate: daysFromNow(-2),
      status: "COMPLETED",
      step: null,
    },
  ];

  for (const so of seedOrders) {
    const order = await prisma.order.create({
      data: {
        code: so.code,
        product: so.product,
        quantity: so.quantity,
        priority: so.priority,
        dueDate: so.dueDate,
        status: so.status,
        currentStepId: so.step?.id ?? null,
      },
    });

    await prisma.auditEvent.create({
      data: {
        orderId: order.id,
        entity: "Order",
        action: "CREATED",
        details: `Order ${so.code} created for ${so.product}`,
      },
    });

    if (so.status === "COMPLETED") {
      for (const step of steps) {
        const started = new Date(now.getTime() - (6 - step.sequenceNo) * 24 * 60 * 60 * 1000);
        const completed = new Date(started.getTime() + 8 * 60 * 60 * 1000);
        await prisma.orderStepRecord.create({
          data: {
            orderId: order.id,
            stepId: step.id,
            startedAt: started,
            completedAt: completed,
          },
        });

        const reqs = await prisma.stepResourceRequirement.findMany({
          where: { stepId: step.id },
        });
        for (const req of reqs) {
          const qty = req.quantity * so.quantity;
          await prisma.resourceUsage.create({
            data: {
              orderId: order.id,
              stepId: step.id,
              resourceId: req.resourceId,
              plannedQty: qty,
              actualQty: qty,
              recordedAt: completed,
            },
          });
          if (req.resourceId === titanium.id || req.resourceId === packKit.id) {
            await prisma.resource.update({
              where: { id: req.resourceId },
              data: { stock: { decrement: qty } },
            });
          }
        }
      }
      await prisma.auditEvent.create({
        data: {
          orderId: order.id,
          entity: "Order",
          action: "COMPLETED",
          details: `Order ${so.code} completed all manufacturing steps`,
        },
      });
    } else if (so.step) {
      // Create records for completed prior steps + open record for current
      for (const step of steps) {
        if (step.sequenceNo > so.step.sequenceNo) break;
        const isCurrent = step.id === so.step.id;
        const started = new Date(now.getTime() - (so.step.sequenceNo - step.sequenceNo + 1) * 12 * 60 * 60 * 1000);
        await prisma.orderStepRecord.create({
          data: {
            orderId: order.id,
            stepId: step.id,
            startedAt: started,
            completedAt: isCurrent ? null : new Date(started.getTime() + 6 * 60 * 60 * 1000),
          },
        });

        if (!isCurrent) {
          const reqs = await prisma.stepResourceRequirement.findMany({
            where: { stepId: step.id },
          });
          for (const req of reqs) {
            const qty = req.quantity * so.quantity;
            await prisma.resourceUsage.create({
              data: {
                orderId: order.id,
                stepId: step.id,
                resourceId: req.resourceId,
                plannedQty: qty,
                actualQty: qty,
                recordedAt: new Date(started.getTime() + 6 * 60 * 60 * 1000),
              },
            });
            if (req.resourceId === titanium.id || req.resourceId === packKit.id) {
              await prisma.resource.update({
                where: { id: req.resourceId },
                data: { stock: { decrement: qty } },
              });
            }
          }
        }

        await prisma.auditEvent.create({
          data: {
            orderId: order.id,
            entity: "Order",
            action: isCurrent ? "ENTERED_STEP" : "ADVANCED",
            details: isCurrent
              ? `Order ${so.code} entered step ${step.name}`
              : `Order ${so.code} completed step ${step.name}`,
          },
        });
      }
    }
  }

  console.log("Seed complete:");
  console.log(`  Steps: ${steps.length}`);
  console.log(`  Resources: ${resources.length}`);
  console.log(`  Orders: ${seedOrders.length}`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
