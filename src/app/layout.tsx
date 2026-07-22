import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { headers } from "next/headers";

import { TenantThemeStyle } from "@/components/layout/tenant-theme-style";
import { getTenantThemeServer } from "@/lib/tenant-theme.server";
import { AppProviders } from "@/providers/app-providers";
import { TenantProvider } from "@/providers/tenant-provider";

import "./globals.css";

const geistSans = Geist({
  variable: "--font-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

async function resolveOrigin(): Promise<string | undefined> {
  const headersList = await headers();
  const host = headersList.get("host");
  if (!host) return undefined;
  const proto = headersList.get("x-forwarded-proto") ?? "https";
  return `${proto}://${host}`;
}

export async function generateMetadata(): Promise<Metadata> {
  const origin = await resolveOrigin();
  const theme = await getTenantThemeServer(origin);
  const brand = theme?.name || "DocForge";

  return {
    title: {
      default: theme
        ? `${brand} — AI Resume, Cover Letter & SOP Builder`
        : "DocForge — AI Resume, Cover Letter & SOP Builder",
      template: `%s · ${brand}`,
    },
    description: `${brand} is an AI career platform for building ATS-optimized resumes, tailored cover letters, and statements of purpose.`,
    icons: theme?.logoUrl ? { icon: theme.logoUrl } : undefined,
  };
}

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const origin = await resolveOrigin();
  const theme = await getTenantThemeServer(origin);

  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-background text-foreground">
        <TenantThemeStyle theme={theme} />
        <TenantProvider initialTheme={theme}>
          <AppProviders>{children}</AppProviders>
        </TenantProvider>
      </body>
    </html>
  );
}
