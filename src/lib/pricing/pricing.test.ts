import { describe, expect, it } from "vitest";
import { calculateRidePrice, formatCurrency } from "./pricing";

describe("pricing", () => {
  it("applies the minimum price", () => {
    expect(calculateRidePrice(0.5)).toBe(3000);
  });

  it("calculates daytime and night prices", () => {
    expect(calculateRidePrice(5)).toBe(5500);
    expect(calculateRidePrice(5, undefined, true)).toBe(6600);
  });

  it("formats CDF amounts", () => {
    expect(formatCurrency(8000)).toContain("8");
  });
});
