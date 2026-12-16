export type UserRole = "PASSENGER" | "DRIVER" | "AMBASSADOR" | "ADMIN" | "SUPER_ADMIN";
export type RideStatus =
  | "REQUESTED"
  | "SEARCHING"
  | "ACCEPTED"
  | "DRIVER_ARRIVING"
  | "DRIVER_ARRIVED"
  | "IN_PROGRESS"
  | "COMPLETED"
  | "CANCELLED_BY_PASSENGER"
  | "CANCELLED_BY_DRIVER"
  | "CANCELLED_BY_SYSTEM"
  | "EXPIRED";

export interface RideTransition {
  from: RideStatus;
  to: RideStatus;
}
