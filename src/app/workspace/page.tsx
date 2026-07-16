import { redirect } from "next/navigation";
import { getSession } from "@/lib/session";
import { MemberWorkspace } from "@/components/member-workspace";

export const metadata={title:"My Workspace"};
export default async function WorkspacePage(){const session=await getSession();if(!session)redirect("/auth/sign-in");if(["field_officer","division_admin","city_admin","super_admin"].includes(session.role))redirect("/operations");return <MemberWorkspace/>;}
