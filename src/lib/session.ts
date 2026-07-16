import { cookies } from "next/headers";
import { verifySessionToken } from "@/lib/auth";
import { hasDatabaseConfig } from "@/lib/env";
import { USER_ROLES } from "@/domain/arua";

export type AppRole = (typeof USER_ROLES)[number];
export type AppSession = { userId: string; role: AppRole; divisionId?: string };

export function isMongoObjectId(value: string) {
  return /^[a-f\d]{24}$/i.test(value);
}

export async function getSession(): Promise<AppSession | null> {
  const token = (await cookies()).get("arua_session")?.value;
  if (!token) return null;
  try {
    const payload = await verifySessionToken(token);
    if (typeof payload.userId !== "string" || typeof payload.role !== "string") return null;
    if (!USER_ROLES.includes(payload.role as AppRole)) return null;
    // Local fallback sessions use UUIDs or the literal "local-super-admin".
    // They must not reach MongoDB ObjectId fields after database mode is enabled.
    if (hasDatabaseConfig() && !isMongoObjectId(payload.userId)) return null;
    return { userId: payload.userId, role: payload.role as AppRole, divisionId: typeof payload.divisionId === "string" ? payload.divisionId : undefined };
  } catch {
    return null;
  }
}

export async function requireSession(roles?: AppRole[]) {
  const session = await getSession();
  if (!session) return { session: null, error: "Authentication required", status: 401 as const };
  if (roles && !roles.includes(session.role)) return { session: null, error: "You do not have permission for this action", status: 403 as const };
  return { session, error: null, status: 200 as const };
}

export const OPERATIONS_ROLES: AppRole[] = ["field_officer", "division_admin", "city_admin", "super_admin"];
export const MANAGEMENT_ROLES: AppRole[] = ["division_admin", "city_admin", "super_admin"];
export const SYSTEM_ROLES: AppRole[] = ["city_admin", "super_admin"];
