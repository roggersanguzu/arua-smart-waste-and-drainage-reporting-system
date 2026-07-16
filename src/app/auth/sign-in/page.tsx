import { AuthScreen } from "@/components/auth-screen";
export const metadata = { title: "Sign in" };
export default async function SignInPage({searchParams}:{searchParams:Promise<{next?:string}>}) { const {next}=await searchParams; return <AuthScreen mode="login" nextPath={next} />; }
