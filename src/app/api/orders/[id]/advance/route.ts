import { advanceOrder } from "@/lib/domain/orders";
import { handleError, jsonOk } from "@/lib/api";

type Params = { params: Promise<{ id: string }> };

export async function POST(_request: Request, { params }: Params) {
  try {
    const { id } = await params;
    const order = await advanceOrder(id);
    return jsonOk(order);
  } catch (error) {
    return handleError(error);
  }
}
