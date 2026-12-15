import type { Metadata, Viewport } from "next";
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

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://insult.jstarstudios.com";

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#C22B24" },
    { media: "(prefers-color-scheme: dark)", color: "#141110" },
  ],
  width: "device-width",
  initialScale: 1,
};

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "The AI Insult Dossier — Red Side Roasts & Blue Side Begging at AI",
    template: "%s · The AI Insult Dossier",
  },
  description:
    "Public social feed of developers roasting — or abnormally begging — AI coding models (GPT-6, Gemini, Opus, Codex). Claim your /username, import via AI prompt or post manually, vote verdicts, and export PNG receipts.",
  keywords: [
    "AI insults",
    "AI roasts",
    "insulting AI models",
    "being polite to AI",
    "begging AI models",
    "AI coding rage",
    "GPT roast archive",
    "Gemini roast archive",
    "Claude roast archive",
    "AI slop",
    "LLM fails",
    "developer AI social feed",
    "JStar Studios",
  ],
  authors: [{ name: "JStar Studios", url: "https://jstarstudios.com" }],
  creator: "JStar Studios",
  publisher: "JStar Studios",
  alternates: {
    canonical: "/",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  openGraph: {
    title: "The AI Insult Dossier — Red Side Roasts & Blue Side Begging at AI",
    description:
      "Public social feed of developers cooking — or abnormally begging — their AI models. Claim your /username, drop yours via AI prompt or manual post, vote verdicts, and share PNG receipts.",
    url: SITE_URL,
    type: "website",
    locale: "en_US",
    siteName: "The AI Insult Dossier",
  },
  twitter: {
    card: "summary_large_image",
    title: "The AI Insult Dossier · Red Side Rage & Blue Side Begging",
    description:
      "Public social archive of developers roasting (Red Side) and begging (Blue Side) their AI models. Claim your /username and export PNG receipts.",
  },
  category: "technology",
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
