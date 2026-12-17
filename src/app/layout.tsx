import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { ThemeProvider } from "@/components/providers/theme-provider";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: {
    default: "PulseDesk AI — AI-Powered Customer Support & Triage SaaS",
    template: "%s | PulseDesk AI",
  },
  description:
    "Manage customer support tickets, track real-time sentiment analytics, and stream AI-assisted triage & reply drafts in one modern SaaS workspace.",
  keywords: ["AI SaaS Dashboard", "Customer Support Triage", "Next.js", "AI Copilot", "Analytics"],
  openGraph: {
    title: "PulseDesk AI — AI-Powered Support & Triage SaaS",
    description:
      "Streamline support queues with Generative AI triage, sentiment tracking, and live copilot workflows.",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-background text-foreground">
        <ThemeProvider>{children}</ThemeProvider>
      </body>
    </html>
  );
}
