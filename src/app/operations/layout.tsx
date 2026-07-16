import type { ReactNode } from "react";
import { redirect } from "next/navigation";
import { getSession, OPERATIONS_ROLES } from "@/lib/session";

export default async function OperationsLayout({ children, alerts }: { children: ReactNode; alerts: ReactNode }) {
  const session = await getSession();
  if (!session || !OPERATIONS_ROLES.includes(session.role)) redirect("/auth/sign-in?next=/operations");
  return <>{alerts}{children}</>;
}
