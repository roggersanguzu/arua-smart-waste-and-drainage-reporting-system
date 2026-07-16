import { Report, type IReport } from "@/models/Report";
import { Team } from "@/models/Team";
import { User } from "@/models/User";
import { Notification } from "@/models/Notification";
import { AuditEvent } from "@/models/AuditEvent";
import { RewardLedger } from "@/models/RewardLedger";
import type { AppSession } from "@/lib/session";

const allowedTransitions: Record<IReport["status"], IReport["status"][]> = {
  reported: ["verified", "rejected"],
  verified: ["reported", "assigned", "rejected"],
  assigned: ["in_progress", "verified"],
  in_progress: ["resolved", "assigned"],
  resolved: ["closed", "in_progress"],
  closed: ["resolved"],
  rejected: ["reported"],
};

const stageOrder: Record<IReport["status"], number> = { rejected: -1, reported: 0, verified: 1, assigned: 2, in_progress: 3, resolved: 4, closed: 5 };

export async function transitionReport(input: { reportId: string; status: IReport["status"]; note?: string; teamId?: string }, session: AppSession) {
  const report = await Report.findById(input.reportId);
  if (!report) throw new Error("Report not found");
  if (["division_admin", "field_officer"].includes(session.role) && session.divisionId && report.divisionId !== session.divisionId) throw new Error("This report belongs to another division");
  if (!allowedTransitions[report.status].includes(input.status)) throw new Error(`A report cannot move from ${report.status} to ${input.status}`);
  const rollback = report.status === "rejected" || (input.status !== "rejected" && stageOrder[input.status] < stageOrder[report.status]);
  if (rollback && !["division_admin", "city_admin", "super_admin"].includes(session.role)) throw new Error("Only an administrator can revert a report stage");

  const before = { status: report.status, assignedTeam: report.assignedTeam };
  if (input.status === "assigned") {
    const team = await Team.findById(input.teamId || (rollback ? report.assignedTeam : undefined));
    if (!team || team.divisionId !== report.divisionId) throw new Error("Selected team is unavailable for this division");
    report.assignedTeam = team._id;
    team.status = "assigned";
    team.activeReport = report._id;
    await team.save();
  }
  if (rollback && report.status === "assigned" && input.status === "verified" && report.assignedTeam) {
    await Team.updateOne({ _id: report.assignedTeam }, { $set: { status: "available" }, $unset: { activeReport: 1 } });
    report.assignedTeam = undefined;
  }
  if (rollback && report.status === "resolved" && input.status === "in_progress" && report.assignedTeam) {
    await Team.updateOne({ _id: report.assignedTeam }, { $set: { status: "assigned", activeReport: report._id }, $inc: { completedThisMonth: -1 } });
  }
  if (input.status === "verified") report.verifiedAt = new Date();
  if (input.status === "resolved") report.resolvedAt = new Date();
  if (input.status === "closed") report.closedAt = new Date();
  if (rollback) {
    if (["reported"].includes(input.status)) report.verifiedAt = undefined;
    if (["reported", "verified", "assigned", "in_progress"].includes(input.status)) report.resolvedAt = undefined;
    if (input.status !== "closed") report.closedAt = undefined;
  }
  report.status = input.status;
  report.statusHistory.push({ status: input.status, at: new Date(), note: input.note || (rollback ? "Stage reverted by an administrator" : undefined), actor: session.userId as never });
  await report.save();
  if (!rollback && ["resolved", "closed"].includes(input.status) && report.assignedTeam) {
    await Team.updateOne({ _id: report.assignedTeam }, { $set: { status: "available" }, $unset: { activeReport: 1 }, $inc: { completedThisMonth: input.status === "resolved" ? 1 : 0 } });
  }

  if (report.reporter) {
    await Notification.create({ user: report.reporter, title: `Report ${report.trackingCode} updated`, message: `Your report is now ${input.status.replaceAll("_", " ")}.`, type: "report", link: `/track?code=${report.trackingCode}` });
    if (input.status === "verified" || input.status === "resolved") {
      const reason = input.status === "verified" ? "verified_report" : "resolved_report";
      const points = input.status === "verified" ? 20 : 50;
      const exists = await RewardLedger.exists({ user: report.reporter, referenceType: "Report", referenceId: String(report._id), reason });
      if (!exists) {
        await RewardLedger.create({ user: report.reporter, points, reason, referenceType: "Report", referenceId: String(report._id), awardedBy: session.userId });
        await User.updateOne({ _id: report.reporter }, { $inc: { points } });
      }
    }
  }
  await AuditEvent.create({ actor: session.userId, actorRole: session.role, action: rollback ? "report.status_reverted" : "report.status_changed", entityType: "Report", entityId: String(report._id), divisionId: report.divisionId, before, after: { status: report.status, assignedTeam: report.assignedTeam }, metadata: { note: input.note, direction: rollback ? "rollback" : "forward" } });
  return report;
}
