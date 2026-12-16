import { useEffect, useState, type FormEvent } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useUser } from "@clerk/react";
import {
  getGetProfileQueryKey,
  useGetProfile,
  useUpdateProfile,
} from "@workspace/api-client-react";
import {
  applyTheme,
  loadThemePreference,
  saveThemePreference,
  themeOptions,
  type ThemeId,
} from "@/lib/themes";

export function ProfilePage() {
  const { isLoaded, user } = useUser();
  const queryClient = useQueryClient();
  const [displayName, setDisplayName] = useState("");
  const [saved, setSaved] = useState(false);
  const [selectedTheme, setSelectedTheme] = useState<ThemeId>("oserria");
  const [themeLoading, setThemeLoading] = useState(true);
  const [themeSaving, setThemeSaving] = useState(false);
  const [themeSaved, setThemeSaved] = useState(false);
  const [themeError, setThemeError] = useState("");
  const profileQuery = useGetProfile({
    query: { enabled: isLoaded && Boolean(user?.id) },
  });
  const saveProfile = useUpdateProfile({
    mutation: {
      onSuccess: async () => {
        setSaved(true);
        await queryClient.invalidateQueries({
          queryKey: getGetProfileQueryKey(),
        });
      },
    },
  });

  useEffect(() => {
    if (profileQuery.data) {
      setDisplayName(
        profileQuery.data.displayName ?? user?.fullName ?? "",
      );
    }
  }, [
    profileQuery.data?.userId,
    profileQuery.data?.displayName,
    user?.id,
    user?.fullName,
  ]);

  useEffect(() => {
    if (!isLoaded || !user?.id) return;
    let active = true;
    setThemeLoading(true);

    void loadThemePreference()
      .then((theme) => {
        if (!active) return;
        setSelectedTheme(theme);
        applyTheme(theme);
        setThemeError("");
      })
      .catch(() => {
        if (!active) return;
        setThemeError("We couldn’t load your saved colour theme.");
        setSelectedTheme("oserria");
        applyTheme("oserria");
      })
      .finally(() => {
        if (active) setThemeLoading(false);
      });

    return () => {
      active = false;
    };
  }, [isLoaded, user?.id]);

  function submitProfile(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaved(false);
    saveProfile.mutate({
      data: { displayName: displayName.trim() || null },
    });
  }

  async function chooseTheme(theme: ThemeId) {
    const previousTheme = selectedTheme;
    setSelectedTheme(theme);
    setThemeSaved(false);
    setThemeError("");
    setThemeSaving(true);
    applyTheme(theme);

    try {
      const savedTheme = await saveThemePreference(theme);
      setSelectedTheme(savedTheme);
      applyTheme(savedTheme);
      setThemeSaved(true);
    } catch {
      setSelectedTheme(previousTheme);
      applyTheme(previousTheme);
      setThemeError("We couldn’t save that colour theme. Please try again.");
    } finally {
      setThemeSaving(false);
    }
  }

  async function retryThemeLoad() {
    setThemeLoading(true);
    setThemeError("");
    try {
      const theme = await loadThemePreference();
      setSelectedTheme(theme);
      applyTheme(theme);
    } catch {
      setThemeError("We couldn’t load your saved colour theme.");
    } finally {
      setThemeLoading(false);
    }
  }

  return (
    <main className="study-page">
      <section className="study-card study-home-card profile-card">
        <span className="dashboard-eyebrow">Your account</span>
        <h1 className="study-title study-title-small">Profile.</h1>
        <p className="study-description">
          Manage the name shown in your personal Oserria study space.
        </p>

        <div className="profile-email-block">
          <span className="profile-field-label">Signed-in email</span>
          <strong>
            {user?.primaryEmailAddress?.emailAddress ?? "Email not available"}
          </strong>
        </div>

        {profileQuery.isPending ? (
          <p className="profile-status" role="status">
            Loading your profile…
          </p>
        ) : profileQuery.isError ? (
          <div className="profile-error" role="alert">
            <p>We couldn’t load your profile.</p>
            <button
              className="dashboard-outline-link"
              type="button"
              onClick={() => void profileQuery.refetch()}
            >
              Try again
            </button>
          </div>
        ) : (
          <form className="auth-form profile-form" onSubmit={submitProfile}>
            <label htmlFor="profile-display-name">
              Display name
              <input
                id="profile-display-name"
                type="text"
                value={displayName}
                maxLength={120}
                onChange={(event) => {
                  setDisplayName(event.target.value);
                  setSaved(false);
                }}
                placeholder="Your name"
                autoComplete="name"
              />
            </label>

            <button
              className="auth-primary-button"
              type="submit"
              disabled={saveProfile.isPending}
            >
              {saveProfile.isPending ? "Saving…" : "Save profile"}
            </button>

            {saved && (
              <p className="profile-status" role="status">
                Profile saved.
              </p>
            )}

            {saveProfile.isError && (
              <p className="profile-error" role="alert">
                We couldn’t save your profile. Please try again.
              </p>
            )}
          </form>
        )}

        <section
          className="profile-theme-section"
          aria-labelledby="profile-theme-heading"
        >
          <h2 className="profile-theme-heading" id="profile-theme-heading">
            Colour theme
          </h2>
          <p className="profile-theme-description">
            Choose a look for your study space. Your choice is saved to your
            account.
          </p>

          {themeLoading && (
            <p className="profile-theme-status" role="status">
              Loading your saved theme…
            </p>
          )}

          <div className="profile-theme-grid" aria-label="Colour theme choices">
            {themeOptions.map((theme) => (
              <button
                className="profile-theme-option"
                key={theme.id}
                type="button"
                aria-pressed={selectedTheme === theme.id}
                aria-label={`${theme.name} colour theme`}
                disabled={themeLoading || themeSaving}
                onClick={() => void chooseTheme(theme.id)}
              >
                <span className="profile-theme-swatches" aria-hidden="true">
                  {theme.swatches.map((swatch) => (
                    <span key={swatch} style={{ backgroundColor: swatch }} />
                  ))}
                </span>
                <span className="profile-theme-option-copy">
                  <strong>{theme.name}</strong>
                  <small>{theme.description}</small>
                </span>
                {selectedTheme === theme.id && (
                  <span className="profile-theme-selected">Selected</span>
                )}
              </button>
            ))}
          </div>

          {themeSaved && (
            <p className="profile-theme-status" role="status">
              Theme saved to your account.
            </p>
          )}

          {themeError && (
            <div className="profile-theme-status profile-theme-error" role="alert">
              <p>{themeError}</p>
              {!themeSaving && !themeLoading && (
                <button
                  className="dashboard-outline-link"
                  type="button"
                  onClick={() => void retryThemeLoad()}
                >
                  Try again
                </button>
              )}
            </div>
          )}
        </section>
      </section>
    </main>
  );
}
