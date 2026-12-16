import { z } from "zod";

export const phoneSchema = z
  .string()
  .trim()
  .regex(/^(\+?243|0)\d{9}$/i, "Numéro de téléphone invalide");

export const rideRequestSchema = z.object({
  pickupAddress: z.string().trim().min(3),
  destinationAddress: z.string().trim().min(3),
  pickupLatitude: z.number().min(-90).max(90),
  pickupLongitude: z.number().min(-180).max(180),
  destinationLatitude: z.number().min(-90).max(90),
  destinationLongitude: z.number().min(-180).max(180),
});
