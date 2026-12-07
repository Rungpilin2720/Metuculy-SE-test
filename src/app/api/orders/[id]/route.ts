import { getOrder } from "@/lib/domain/orders";
import { handleError, jsonOk } from "@/lib/api";
import { NextResponse } from "next/server";

type Params = { params: Promise<{ id: string }> };

export async function GET(_request: Request, { params }: Params) {
  try {
    const { id } = await params;
    const order = await getOrder(id);
    if (!order) {
      return NextResponse.json({ error: "Order not found" }, { status: 404 });
    }
    return jsonOk(order);
  } catch (error) {
    return handleError(error);
  }
}
