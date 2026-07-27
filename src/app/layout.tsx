import type { Metadata, Viewport } from "next";
import { Geist_Mono, Inter, Source_Serif_4 } from "next/font/google";
import { headers } from "next/headers";

import { TenantThemeStyle } from "@/components/layout/tenant-theme-style";
import { WorkspaceUnavailable } from "@/components/layout/workspace-unavailable";
import {
  getTenantThemeServer,
  resolveTenantContext,
} from "@/lib/tenant-theme.server";
import { AppProviders } from "@/providers/app-providers";
import { TenantProvider } from "@/providers/tenant-provider";

import "./globals.css";

/* Inter carries the entire UI. Variable axis so weight steps are optical
   rather than jumps between four static cuts. */
const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

/* Source Serif 4 is used sparingly and only at display sizes — hero and
   section headlines on marketing, and the auth panel. It is what makes the
   product read as institutional rather than as another sans-serif SaaS. */
const sourceSerif = Source_Serif_4({
  variable: "--font-source-serif",
  subsets: ["latin"],
  display: "swap",
  axes: ["opsz"],
});

/* Mono is reserved for micro-labels, keyboard hints and identifiers. */
const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
  display: "swap",
});

/**
 * The middleware forwards the resolved host on `x-docforge-host` so tenant
 * lookup keeps working behind proxies that rewrite `host`.
 */
async function resolveHost(): Promise<string | undefined> {
  const headersList = await headers();
  return (
    headersList.get("x-docforge-host") ??
    headersList.get("host") ??
    undefined
  );
}

async function resolveOrigin(): Promise<string | undefined> {
  const headersList = await headers();
  const host = await resolveHost();
  if (!host) return undefined;
  const proto = headersList.get("x-forwarded-proto") ?? "https";
  return `${proto}://${host}`;
}

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f9f9fb" },
    { media: "(prefers-color-scheme: dark)", color: "#0e0e11" },
  ],
};

export async function generateMetadata(): Promise<Metadata> {
  const origin = await resolveOrigin();
  const theme = await getTenantThemeServer(origin);
  const brand = theme?.name || "DocForge";

  return {
    title: {
      default: `${brand} — Get hired faster`,
      template: `%s · ${brand}`,
    },
    description:
      `Create professional resumes, cover letters and statements of purpose in minutes. ` +
      `${brand} is trusted by universities, career centers and graduate programs.`,
    icons: theme?.logoUrl ? { icon: theme.logoUrl } : undefined,
  };
}

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const origin = await resolveOrigin();
  const host = await resolveHost();
  const context = await resolveTenantContext(origin, host);
  const theme = context.theme;

  /* A custom domain that no workspace claims never reaches the product — it
     would otherwise render generic DocForge branding on an institution's own
     address, which looks like a security problem to anyone who lands on it.
     Gating happens here rather than in middleware because the decision needs
     the tenant API, and middleware runs on every request at the edge. */
  if (context.state === "unknown") {
    return (
      <html
        lang="en"
        suppressHydrationWarning
        className={`${inter.variable} ${sourceSerif.variable} ${geistMono.variable} h-full antialiased`}
      >
        <body className="flex min-h-full flex-col bg-background text-foreground">
          <WorkspaceUnavailable reason="unknown" host={host} />
        </body>
      </html>
    );
  }

  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${inter.variable} ${sourceSerif.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col bg-background text-foreground">
        <TenantThemeStyle theme={theme} />
        <TenantProvider initialTheme={theme}>
          <AppProviders>{children}</AppProviders>
        </TenantProvider>
      </body>
    </html>
  );
}
