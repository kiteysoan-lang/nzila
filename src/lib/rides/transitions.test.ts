import { describe, expect, it } from "vitest";
import { canTransitionRide } from "./transitions";

describe("ride transitions", () => {
  it("allows the normal ride lifecycle", () => {
    expect(canTransitionRide("REQUESTED", "SEARCHING")).toBe(true);
    expect(canTransitionRide("SEARCHING", "ACCEPTED")).toBe(true);
    expect(canTransitionRide("ACCEPTED", "DRIVER_ARRIVING")).toBe(true);
    expect(canTransitionRide("DRIVER_ARRIVING", "DRIVER_ARRIVED")).toBe(true);
    expect(canTransitionRide("DRIVER_ARRIVED", "IN_PROGRESS")).toBe(true);
    expect(canTransitionRide("IN_PROGRESS", "COMPLETED")).toBe(true);
  });

  it("rejects invalid transitions", () => {
    expect(canTransitionRide("REQUESTED", "COMPLETED")).toBe(false);
    expect(canTransitionRide("COMPLETED", "IN_PROGRESS")).toBe(false);
  });
});
