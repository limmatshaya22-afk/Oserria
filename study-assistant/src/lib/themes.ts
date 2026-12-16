export const themeOptions = [
  {
    id: "oserria",
    name: "Oserria",
    description: "Warm ivory, navy, and gold",
    swatches: ["hsl(40 20% 97%)", "hsl(222 28% 14%)", "hsl(39 58% 63%)"],
  },
  {
    id: "sage",
    name: "Sage",
    description: "Soft green with forest accents",
    swatches: ["hsl(145 25% 96%)", "hsl(153 32% 19%)", "hsl(145 42% 35%)"],
  },
  {
    id: "ocean",
    name: "Ocean",
    description: "Cool blue with deep navy",
    swatches: ["hsl(210 40% 97%)", "hsl(214 45% 20%)", "hsl(188 58% 35%)"],
  },
  {
    id: "lavender",
    name: "Lavender",
    description: "Light lilac with plum accents",
    swatches: ["hsl(265 30% 97%)", "hsl(266 36% 23%)", "hsl(273 45% 43%)"],
  },
] as const;

export type ThemeId = (typeof themeOptions)[number]["id"];
let themeRevision = 0;

export function isThemeId(value: unknown): value is ThemeId {
  return (
    typeof value === "string" &&
    themeOptions.some((theme) => theme.id === value)
  );
}

export function applyTheme(theme: ThemeId) {
  themeRevision += 1;
  document.documentElement.dataset.theme = theme;
}

export function getThemeRevision() {
  return themeRevision;
}

export async function loadThemePreference(): Promise<ThemeId> {
  const response = await fetch("/api/profile/theme", {
    credentials: "include",
  });
  if (!response.ok) throw new Error("Could not load your colour theme.");

  const result: unknown = await response.json();
  if (
    typeof result !== "object" ||
    result === null ||
    !("theme" in result) ||
    !isThemeId(result.theme)
  ) {
    throw new Error("The saved colour theme is invalid.");
  }

  return result.theme;
}

export async function saveThemePreference(theme: ThemeId): Promise<ThemeId> {
  const response = await fetch("/api/profile/theme", {
    method: "PUT",
    credentials: "include",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ theme }),
  });
  if (!response.ok) throw new Error("Could not save your colour theme.");

  const result: unknown = await response.json();
  if (
    typeof result !== "object" ||
    result === null ||
    !("theme" in result) ||
    !isThemeId(result.theme)
  ) {
    throw new Error("The saved colour theme is invalid.");
  }

  return result.theme;
}
