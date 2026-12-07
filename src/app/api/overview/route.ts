import { getOverview } from "@/lib/domain/queries";
import { handleError, jsonOk } from "@/lib/api";

export async function GET() {
  try {
    return jsonOk(await getOverview());
  } catch (error) {
    return handleError(error);
  }
}
