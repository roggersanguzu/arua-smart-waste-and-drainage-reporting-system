import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import type { CreateReportInput } from "@/schemas/report";
import type { IReport } from "@/models/Report";
import { calculatePriority, makeTrackingCode } from "@/services/priority";

export type LocalReport = Omit<CreateReportInput, "media"> & {
  _id: string;
  reporter?: string;
  trackingCode: string;
  status: IReport["status"];
  media: CreateReportInput["media"];
  location: { type: "Point"; coordinates: [number, number] };
  priority: { score: number; band: string };
  statusHistory: { status: string; at: string; note?: string; actor?: string }[];
  slaDueAt: string;
  createdAt: string;
  updatedAt: string;
  assignedTeam?: { name: string; code: string };
};

const runtimeDir = path.join(process.cwd(), "data", "runtime");
const reportsFile = path.join(runtimeDir, "reports.json");
let writeQueue = Promise.resolve();

async function readReportsUnsafe(): Promise<LocalReport[]> {
  try { return JSON.parse(await readFile(reportsFile, "utf8")) as LocalReport[]; } catch (error) { if ((error as NodeJS.ErrnoException).code === "ENOENT") return []; throw error; }
}

async function writeReportsUnsafe(reports: LocalReport[]) {
  await mkdir(runtimeDir, { recursive: true });
  await writeFile(reportsFile, JSON.stringify(reports, null, 2), "utf8");
}

export async function listLocalReports() { await writeQueue; return readReportsUnsafe(); }

export async function createLocalReport(input: CreateReportInput, reporter?: string) {
  let created!: LocalReport;
  writeQueue = writeQueue.catch(() => undefined).then(async () => {
    const reports = await readReportsUnsafe(); const priority = calculatePriority(input); const now = new Date(); const hours = priority.band === "emergency" ? 4 : priority.band === "high" ? 12 : priority.band === "standard" ? 48 : 72;
    created = { ...input, reporter, _id: crypto.randomUUID(), trackingCode: makeTrackingCode(), status: "reported", location: { type: "Point", coordinates: [input.longitude, input.latitude] }, priority, statusHistory: [{ status: "reported", at: now.toISOString(), note: reporter ? "Report received from an authenticated community member" : "Anonymous report received from the public portal" }], slaDueAt: new Date(now.getTime() + hours * 3600000).toISOString(), createdAt: now.toISOString(), updatedAt: now.toISOString() };
    reports.unshift(created); await writeReportsUnsafe(reports);
  });
  await writeQueue; return created;
}

export async function findLocalReport(value: string) { const reports = await listLocalReports(); const needle = value.toUpperCase(); return reports.find((item) => item._id === value || item.trackingCode === needle) ?? null; }

const transitions: Record<IReport["status"], IReport["status"][]> = { reported: ["verified", "rejected"], verified: ["reported", "assigned", "rejected"], assigned: ["in_progress", "verified"], in_progress: ["resolved", "assigned"], resolved: ["closed", "in_progress"], closed: ["resolved"], rejected: ["reported"] };
export async function updateLocalReport(id: string, status: IReport["status"], note?: string, actor = "local-super-admin") {
  let updated: LocalReport | null = null;
  writeQueue = writeQueue.catch(() => undefined).then(async () => { const reports = await readReportsUnsafe(); const index = reports.findIndex((item) => item._id === id); if (index < 0) return; const report = reports[index]; if (!transitions[report.status].includes(status)) throw new Error(`A report cannot move from ${report.status} to ${status}`); const stages = ["reported","verified","assigned","in_progress","resolved","closed"]; const rollback = report.status === "rejected" || (status !== "rejected" && stages.indexOf(status) < stages.indexOf(report.status)); report.status = status; report.updatedAt = new Date().toISOString(); report.statusHistory.push({ status, at: report.updatedAt, note: note || (rollback ? "Stage reverted by an administrator" : undefined), actor }); if (status === "assigned" && !report.assignedTeam) report.assignedTeam = { name: report.divisionId === "ayivu" ? "Ayivu Clean Team 06" : "Clean Team 04", code: report.divisionId === "ayivu" ? "CT-06" : "CT-04" }; if (rollback && status === "verified") report.assignedTeam = undefined; updated = report; reports[index] = report; await writeReportsUnsafe(reports); });
  await writeQueue; return updated;
}
