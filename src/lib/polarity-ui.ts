import type { Severity } from "@/data/types";

export type UiPolarity = "rage" | "polite";

export function isPoliteExhibit(exhibit: { polarity?: string }): boolean {
  return exhibit.polarity === "polite";
}

export function getSeverityDisplay(
  sev: Severity,
  polarity: UiPolarity = "rage"
): { label: string; solid?: boolean; accent?: boolean; amber?: boolean } {
  if (polarity === "polite") {
    if (sev === "nuclear") return { label: "ON MY KNEES", solid: true };
    if (sev === "direct_insult") return { label: "DOWN BAD", accent: true };
    if (sev === "roast") return { label: "PURE GLAZE", amber: true };
    return { label: "TOO POLITE" };
  }
  if (sev === "nuclear") return { label: "NUCLEAR", solid: true };
  if (sev === "direct_insult") return { label: "DIRECT INSULT", accent: true };
  if (sev === "roast") return { label: "ROAST", amber: true };
  return { label: "SCOLDING" };
}

export function getContextPrefix(polarity: UiPolarity = "rage"): string {
  return polarity === "polite" ? "Why I begged / glazed:" : "Why I snapped:";
}

export function getReactionLabels(polarity: UiPolarity = "rage"): {
  deserved: string;
  cooked: string;
  models_fault: string;
  too_harsh: string;
} {
  if (polarity === "polite") {
    return {
      deserved: "SO REAL",
      cooked: "DOWN BAD",
      models_fault: "WHOLESOME",
      too_harsh: "TOO POLITE",
    };
  }
  return {
    deserved: "DESERVED",
    cooked: "COOKED 'EM",
    models_fault: "MODEL'S FAULT",
    too_harsh: "TOO HARSH",
  };
}

export function getPolarityAccentStyles(polarity: UiPolarity) {
  if (polarity === "polite") {
    return {
      accent: "#1B4FD8",
      accentSoft: "rgba(27, 79, 216, 0.14)",
      onAccent: "#F7FAFF",
    };
  }
  return {
    accent: "var(--color-accent)",
    accentSoft: "var(--color-accent-soft)",
    onAccent: "var(--color-on-accent)",
  };
}
