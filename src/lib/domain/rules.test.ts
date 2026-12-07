import { describe, expect, it } from "vitest";
import {
  DomainError,
  assertCanAdvance,
  assertCapacityAvailable,
  assertMaterialStock,
  assertSequentialAdvance,
  isLastStep,
  scaleRequirements,
} from "./rules";

describe("assertCanAdvance", () => {
  it("allows in-progress and pending", () => {
    expect(() => assertCanAdvance("IN_PROGRESS")).not.toThrow();
    expect(() => assertCanAdvance("PENDING")).not.toThrow();
  });

  it("blocks completed and cancelled", () => {
    expect(() => assertCanAdvance("COMPLETED")).toThrow(DomainError);
    expect(() => assertCanAdvance("CANCELLED")).toThrow(DomainError);
  });
});

describe("assertSequentialAdvance", () => {
  it("allows only the next sequence number", () => {
    expect(() => assertSequentialAdvance(2, 3)).not.toThrow();
    expect(() => assertSequentialAdvance(2, 4)).toThrow(DomainError);
    expect(() => assertSequentialAdvance(2, 2)).toThrow(DomainError);
  });
});

describe("assertCapacityAvailable", () => {
  it("blocks when WIP is at capacity", () => {
    expect(() => assertCapacityAvailable(3, 2)).not.toThrow();
    expect(() => assertCapacityAvailable(3, 3)).toThrow(DomainError);
  });
});

describe("assertMaterialStock", () => {
  it("only enforces MATERIAL category", () => {
    expect(() =>
      assertMaterialStock([
        {
          resourceId: "1",
          resourceName: "CNC",
          category: "MACHINE_TIME",
          required: 100,
          available: 0,
        },
      ]),
    ).not.toThrow();

    expect(() =>
      assertMaterialStock([
        {
          resourceId: "2",
          resourceName: "Titanium",
          category: "MATERIAL",
          required: 5,
          available: 2,
        },
      ]),
    ).toThrow(/Insufficient material stock/);
  });
});

describe("scaleRequirements", () => {
  it("multiplies by order quantity", () => {
    const scaled = scaleRequirements(
      [
        { resourceId: "a", quantity: 0.8 },
        { resourceId: "b", quantity: 2 },
      ],
      3,
    );
    expect(scaled[0].resourceId).toBe("a");
    expect(scaled[0].quantity).toBeCloseTo(2.4);
    expect(scaled[1]).toEqual({ resourceId: "b", quantity: 6 });
  });
});

describe("isLastStep", () => {
  it("detects the final sequence", () => {
    expect(isLastStep(5, 5)).toBe(true);
    expect(isLastStep(4, 5)).toBe(false);
  });
});
