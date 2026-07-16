import { REPORT_TYPES } from "@/domain/arua";
import type { CreateReportInput } from "@/schemas/report";

const severityWeight = { low: 0, medium: 8, high: 17, critical: 25 } as const;
const landmarkWeight = { none: 0, major_road: 6, school: 10, market: 12, water_source: 15, hospital: 18 } as const;

export function calculatePriority(input: Pick<CreateReportInput, "type" | "severity" | "nearbyLandmark">) {
  const type = REPORT_TYPES.find((item) => item.value === input.type);
  const score = Math.min(100, (type?.defaultPriority ?? 30) + severityWeight[input.severity] + landmarkWeight[input.nearbyLandmark]);
  const band = score >= 85 ? "emergency" : score >= 65 ? "high" : score >= 40 ? "standard" : "low";
  return { score, band } as const;
}

export function makeTrackingCode() {
  const date = new Date();
  const year = date.getFullYear();
  const fragment = crypto.randomUUID().replaceAll("-", "").slice(0, 6).toUpperCase();
  return `ARU-${year}-${fragment}`;
}
