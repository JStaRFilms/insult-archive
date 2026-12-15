import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "The AI Insult Dossier",
    short_name: "Insult Dossier",
    description:
      "Public social feed of developers roasting (Red Side) and abnormally begging (Blue Side) their AI models — with /username profiles, verdicts, and shareable PNG receipts.",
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
