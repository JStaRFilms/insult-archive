import type { Metadata } from "next";
import { IBM_Plex_Mono, Space_Grotesk } from "next/font/google";
import "./globals.css";

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-space-grotesk",
});

const ibmPlexMono = IBM_Plex_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-ibm-plex-mono",
});

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://insult.chesterstudios.com";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: "The AI Insult Dossier · insult.chesterstudios.com",
  description:
    "Every verified time an AI model got cooked across Windows, Linux, and CLI sessions in 2026. Browse telemetry, vote verdicts, comment anonymously by device tag, and export PNG receipts.",
  openGraph: {
    title: "The AI Insult Dossier · Public Tribunal",
    description:
      "Cross-machine forensic audit of angry model roasts, peak rage hours, Hall of Shame leaderboards, and anonymous comments.",
    type: "website",
    siteName: "insult.chesterstudios.com",
  },
  twitter: {
    card: "summary_large_image",
    title: "The AI Insult Dossier",
    description: "Every verified time an AI model got cooked in 2026. Vote, comment anonymously, and export PNG receipts.",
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
      className={`${spaceGrotesk.variable} ${ibmPlexMono.variable}`}
      suppressHydrationWarning
    >
      <body className="dossier-grain min-h-screen antialiased">{children}</body>
    </html>
  );
}
