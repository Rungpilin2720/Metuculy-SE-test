import { getBoard } from "@/lib/domain/queries";
import { handleError, jsonOk } from "@/lib/api";

export async function GET() {
  try {
    return jsonOk(await getBoard());
  } catch (error) {
    return handleError(error);
  }
}
