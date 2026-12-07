import { DomainError } from "@/lib/domain/rules";
import { NextResponse } from "next/server";

export function jsonOk<T>(data: T, status = 200) {
  return NextResponse.json(data, { status });
}

export function handleError(error: unknown) {
  if (error instanceof DomainError) {
    const status =
      error.code === "VALIDATION" || error.code === "NO_CURRENT_STEP"
        ? 400
        : error.code === "CAPACITY_FULL" ||
            error.code === "INSUFFICIENT_STOCK" ||
            error.code === "INVALID_STATUS" ||
            error.code === "SKIP_STEP" ||
            error.code === "ALREADY_AT_LAST"
          ? 409
          : 400;
    return NextResponse.json({ error: error.message, code: error.code }, { status });
  }

  console.error(error);
  return NextResponse.json({ error: "Internal server error" }, { status: 500 });
}
