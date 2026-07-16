import { SystemStatusPage } from "@/components/system-status-page";

export const metadata = {
  title: "System status",
  description: "Live service availability for the Arua Smart Waste and Drainage Reporting System.",
};

export default function StatusPage() {
  return <SystemStatusPage />;
}
