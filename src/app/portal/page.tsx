import { PublicCommunityPortal } from "@/components/public-community-portal";
export const metadata = { title: "Community Portal" };
export default async function PortalPage({searchParams}:{searchParams:Promise<{view?:string}>}){const {view}=await searchParams;const initialTab=view==="map"||view==="recycling"||view==="impact"?view:"pulse";return <PublicCommunityPortal initialTab={initialTab}/>}
