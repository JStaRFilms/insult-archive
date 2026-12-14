import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "The AI Insult Dossier",
    short_name: "Insult Dossier",
    description:
      "Public archive of verified angry outbursts directed at AI models in 2026 — with stats, anonymous device-tagged comments, and shareable PNG receipts.",
    start_url: "/",
    display: "standalone",
    background_color: "#E8E4DC",
    theme_color: "#C22B24",
    icons: [
      {
        src: "/icon.svg",
        sizes: "any",
        type: "image/svg+xml",
      },
      {
        src: "/apple-icon",
        sizes: "180x180",
        type: "image/png",
      },
    ],
  };
}
