import { Suspense } from "react";
import { TrackingPage } from "@/components/tracking-page";
export const metadata = { title: "Track a report" };
export default function TrackPage() { return <Suspense><TrackingPage /></Suspense>; }
