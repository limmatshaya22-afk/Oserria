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

export function isThemeId(value: unknown): value is ThemeId {
  return (
    typeof value === "string" &&
    themeOptions.some((theme) => theme.id === value)
  );
}

export function applyTheme(theme: ThemeId) {
  document.documentElement.dataset.theme = theme;
}

const THEME_KEY = "oserria-theme";

export async function loadThemePreference(): Promise<ThemeId> {
  const stored = window.localStorage.getItem(THEME_KEY);
  if (isThemeId(stored)) return stored;
  return "oserria";
}

export async function saveThemePreference(theme: ThemeId): Promise<ThemeId> {
  window.localStorage.setItem(THEME_KEY, theme);
  return theme;
}
