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
    default: "The AI Insult Dossier — Every Time an AI Model Got Cooked",
    template: "%s · The AI Insult Dossier",
  },
  description:
    "Public social archive of verified developer outbursts at AI coding models (GPT, Gemini, Claude, Codex). Copy one prompt, let your agent audit your history into scrubbed JSON, claim your @username dossier, and export PNG receipts.",
  keywords: [
    "AI insults",
    "AI roasts",
    "insulting AI models",
    "AI coding rage",
    "GPT roast archive",
    "Gemini roast archive",
    "AI slop",
    "LLM fails",
    "developer AI frustration",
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
    title: "The AI Insult Dossier — Every Time an AI Model Got Cooked",
    description:
      "Public social feed of verified AI coding meltdowns. Copy one prompt, let your agent export your scrubbed roast dossier, vote verdicts, and share PNG receipts.",
    url: SITE_URL,
    type: "website",
    locale: "en_US",
    siteName: "The AI Insult Dossier",
  },
  twitter: {
    card: "summary_large_image",
    title: "The AI Insult Dossier · insult.jstarstudios.com",
    description:
      "536 verified times an AI model got cooked in 2026. Vote verdicts, comment anonymously, and export PNG receipts.",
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
