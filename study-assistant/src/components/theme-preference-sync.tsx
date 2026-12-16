import { useEffect } from "react";
import { useAuth } from "@clerk/react";
import {
  applyTheme,
  getThemeRevision,
  loadThemePreference,
} from "@/lib/themes";

export function ThemePreferenceSync() {
  const { isLoaded, isSignedIn, userId } = useAuth();

  useEffect(() => {
    let active = true;

    if (!isLoaded) return;
    if (!isSignedIn || !userId) {
      applyTheme("oserria");
      return;
    }

    const startingRevision = getThemeRevision();
    void loadThemePreference()
      .then((theme) => {
        if (active && getThemeRevision() === startingRevision) {
          applyTheme(theme);
        }
      })
      .catch(() => {
        if (active && getThemeRevision() === startingRevision) {
          applyTheme("oserria");
        }
      });

    return () => {
      active = false;
    };
  }, [isLoaded, isSignedIn, userId]);

  return null;
}
