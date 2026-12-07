import { getResourceSummary } from "@/lib/domain/queries";
import { handleError, jsonOk } from "@/lib/api";

export async function GET() {
  try {
    return jsonOk(await getResourceSummary());
  } catch (error) {
    return handleError(error);
  }
}
