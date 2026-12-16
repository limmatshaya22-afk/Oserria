import { useEffect, useState, type FormEvent } from "react";
import { useLocation } from "wouter";
import { supabase } from "@/lib/supabase";
import { signOutStudent } from "@/lib/auth";
import {
  applyTheme,
  loadThemePreference,
  saveThemePreference,
  themeOptions,
  type ThemeId,
} from "@/lib/themes";

export function ProfilePage() {
  const [, setLocation] = useLocation();
  const [email, setEmail] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState("");
  const [selectedTheme, setSelectedTheme] = useState<ThemeId>("oserria");
  const [themeSaved, setThemeSaved] = useState(false);

  useEffect(() => {
    void (async () => {
      const { data, error: userError } = await supabase.auth.getUser();
      if (userError || !data.user) {
        setLocation("/");
        return;
      }
      setEmail(data.user.email ?? "Email not available");
      setDisplayName(
        (data.user.user_metadata?.full_name as string | undefined)?.trim() ?? "",
      );
      const theme = await loadThemePreference();
      setSelectedTheme(theme);
      applyTheme(theme);
    })();
  }, [setLocation]);

  async function submitProfile(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setSaved(false);
    setError("");
    const { error: updateError } = await supabase.auth.updateUser({
      data: { full_name: displayName.trim() },
    });
    setSaving(false);
    if (updateError) {
      setError("We couldn't save your profile. Please try again.");
      return;
    }
    setSaved(true);
  }

  async function chooseTheme(theme: ThemeId) {
    const savedTheme = await saveThemePreference(theme);
    setSelectedTheme(savedTheme);
    applyTheme(savedTheme);
    setThemeSaved(true);
  }

  async function handleSignOut() {
    await signOutStudent();
    setLocation("/");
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
          <strong>{email || "Loading…"}</strong>
        </div>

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

          <button className="auth-primary-button" type="submit" disabled={saving}>
            {saving ? "Saving…" : "Save profile"}
          </button>

          {saved && (
            <p className="profile-status" role="status">
              Profile saved.
            </p>
          )}

          {error && (
            <p className="profile-error" role="alert">
              {error}
            </p>
          )}
        </form>

        <section
          className="profile-theme-section"
          aria-labelledby="profile-theme-heading"
        >
          <h2 className="profile-theme-heading" id="profile-theme-heading">
            Colour theme
          </h2>
          <p className="profile-theme-description">
            Choose a look for your study space. Your choice is saved on this
            device.
          </p>

          <div className="profile-theme-grid" aria-label="Colour theme choices">
            {themeOptions.map((theme) => (
              <button
                className="profile-theme-option"
                key={theme.id}
                type="button"
                aria-pressed={selectedTheme === theme.id}
                aria-label={`${theme.name} colour theme`}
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
              Theme saved.
            </p>
          )}
        </section>

        <div className="profile-actions">
          <button
            className="dashboard-secondary-button"
            type="button"
            onClick={() => void handleSignOut()}
          >
            Sign out
          </button>
        </div>
      </section>
    </main>
  );
}
