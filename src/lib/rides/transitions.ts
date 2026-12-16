import type { RideStatus } from "@/types";

const allowedTransitions: Partial<Record<RideStatus, RideStatus[]>> = {
  REQUESTED: ["SEARCHING", "CANCELLED_BY_PASSENGER", "CANCELLED_BY_SYSTEM", "EXPIRED"],
  SEARCHING: ["ACCEPTED", "CANCELLED_BY_PASSENGER", "CANCELLED_BY_SYSTEM", "EXPIRED"],
  ACCEPTED: ["DRIVER_ARRIVING", "CANCELLED_BY_PASSENGER", "CANCELLED_BY_DRIVER"],
  DRIVER_ARRIVING: ["DRIVER_ARRIVED", "CANCELLED_BY_PASSENGER", "CANCELLED_BY_DRIVER"],
  DRIVER_ARRIVED: ["IN_PROGRESS", "CANCELLED_BY_PASSENGER", "CANCELLED_BY_DRIVER"],
  IN_PROGRESS: ["COMPLETED", "CANCELLED_BY_SYSTEM"],
};

export function canTransitionRide(from: RideStatus, to: RideStatus) {
  return allowedTransitions[from]?.includes(to) ?? false;
}
