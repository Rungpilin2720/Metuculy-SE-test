import { createOrder, listOrders } from "@/lib/domain/orders";
import { handleError, jsonOk } from "@/lib/api";
import { NextResponse } from "next/server";
import { z } from "zod";

const createSchema = z.object({
  code: z.string().min(1),
  product: z.string().min(1),
  quantity: z.number().int().positive(),
  priority: z.enum(["LOW", "NORMAL", "HIGH", "URGENT"]).optional(),
  dueDate: z.string().nullable().optional(),
});

export async function GET() {
  try {
    const orders = await listOrders();
    return jsonOk(orders);
  } catch (error) {
    return handleError(error);
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = createSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid payload", details: parsed.error.flatten() },
        { status: 400 },
      );
    }
    const order = await createOrder(parsed.data);
    return jsonOk(order, 201);
  } catch (error) {
    return handleError(error);
  }
}
