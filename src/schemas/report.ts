import { z } from "zod";
import { REPORT_STATUSES, REPORT_TYPES } from "@/domain/arua";

export const createReportSchema = z.object({
  reporterName: z.string().trim().min(2).max(100),
  reporterPhone: z.string().trim().min(9).max(20),
  reporterEmail: z.string().email().optional().or(z.literal("")),
  type: z.enum(REPORT_TYPES.map((type) => type.value) as [typeof REPORT_TYPES[number]["value"], ...typeof REPORT_TYPES[number]["value"][]]),
  severity: z.enum(["low", "medium", "high", "critical"]),
  description: z.string().trim().min(10).max(1200),
  divisionId: z.enum(["arua-central", "ayivu"]),
  ward: z.string().trim().min(2).max(80),
  address: z.string().trim().min(3).max(200),
  latitude: z.number().min(-90).max(90),
  longitude: z.number().min(-180).max(180),
  media: z.array(z.object({ url: z.string().url(), publicId: z.string(), resourceType: z.enum(["image", "video"]).default("image") })).max(5).default([]),
  nearbyLandmark: z.enum(["school", "hospital", "market", "major_road", "water_source", "none"]).default("none"),
  consentToContact: z.boolean().default(true),
});

export const reportStatusSchema = z.enum(REPORT_STATUSES);
export type CreateReportInput = z.infer<typeof createReportSchema>;
