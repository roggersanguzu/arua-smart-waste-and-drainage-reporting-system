import type { Metadata } from "next";
import "./globals.css";
import { ThemeProvider } from "@/components/theme-provider";
import { WhatsAppSupport } from "@/components/whatsapp-support";

export const metadata: Metadata = {
  title: {
    default: "Arua Smart City | Waste & Drainage",
    template: "%s | Arua Smart City",
  },
  description:
    "Report waste and drainage issues, follow clean-up progress, and help build a cleaner, healthier Arua City.",
  keywords: ["Arua City", "waste reporting", "drainage", "recycling", "Uganda", "smart city"],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en-UG"
      suppressHydrationWarning
      className="h-full antialiased"
      data-scroll-behavior="smooth"
    >
      <body className="min-h-full"><ThemeProvider><a href="#main-content" className="skip-link">Skip to main content</a><div id="main-content" tabIndex={-1}>{children}</div><WhatsAppSupport /></ThemeProvider></body>
    </html>
  );
}
