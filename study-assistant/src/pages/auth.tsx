import { useState, type FormEvent } from "react";
import { useLocation } from "wouter";
import { signIn, signUp } from "@/lib/auth";

function PasswordField({
  id,
  label,
  value,
  onChange,
  autoComplete,
  placeholder,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  autoComplete: string;
  placeholder: string;
}) {
  const [showPassword, setShowPassword] = useState(false);

  return (
    <label htmlFor={id}>
      <span className="auth-label-row">
        <span>{label}</span>
      </span>

      <span className="auth-password-field">
        <input
          id={id}
          type={showPassword ? "text" : "password"}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          placeholder={placeholder}
          autoComplete={autoComplete}
        />

        <button
          className="auth-password-toggle"
          type="button"
          onClick={() => setShowPassword((visible) => !visible)}
          aria-label={showPassword ? "Hide password" : "Show password"}
          aria-pressed={showPassword}
        >
          {showPassword ? (
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M3 3l18 18" />
              <path d="M10.6 10.6a2 2 0 0 0 2.8 2.8" />
              <path d="M9.9 4.2A10.8 10.8 0 0 1 12 4c5.2 0 8.8 4 10 8-0.4 1.3-1.1 2.5-2 3.5" />
              <path d="M6.2 6.2C4.5 7.4 3.4 9.2 2 12c1.2 4 4.8 8 10 8 1.7 0 3.2-.4 4.5-1.1" />
            </svg>
          ) : (
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M2 12s3.6-6 10-6 10 6 10 6-3.6 6-10 6S2 12 2 12Z" />
              <circle cx="12" cy="12" r="2.5" />
            </svg>
          )}
        </button>
      </span>
    </label>
  );
}

export function AuthPage({ mode }: { mode: "sign-in" | "sign-up" }) {
  const [, setLocation] = useLocation();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [awaitingConfirmation, setAwaitingConfirmation] = useState(false);

  const isSignUp = mode === "sign-up";

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setBusy(true);

    const failure = isSignUp
      ? await signUp(email, password, name)
      : await signIn(email, password);

    setBusy(false);
    if (failure) {
      setError(failure);
      return;
    }
    if (isSignUp) {
      setAwaitingConfirmation(true);
      return;
    }
    setLocation("/dashboard");
  }

  return (
    <main className="auth-page">
      <section className="auth-card">
        <div className="auth-brand">
          <span className="auth-brand-name">Oserria</span>
          <span className="auth-brand-line">Your Study Assistant</span>
        </div>

        {awaitingConfirmation ? (
          <>
            <div className="auth-heading">
              <span className="dashboard-eyebrow">Almost there</span>

              <h1>
                Check your
                <br />
                email.
              </h1>

              <p>
                We sent a confirmation link to {email}. Confirm your address,
                then sign in to start studying.
              </p>
            </div>

            <button
              className="auth-primary-button"
              type="button"
              onClick={() => setLocation("/sign-in")}
            >
              Go to sign in
            </button>
          </>
        ) : (
          <>
            <div className="auth-heading">
              <span className="dashboard-eyebrow">
                {isSignUp ? "Create your space" : "Welcome back"}
              </span>

              <h1>
                {isSignUp ? (
                  <>
                    Start
                    <br />
                    studying.
                  </>
                ) : (
                  <>
                    Log in to
                    <br />
                    your account.
                  </>
                )}
              </h1>

              <p>
                {isSignUp
                  ? "Organise your subjects, study from your materials, and track your progress."
                  : "Continue learning, practise your subjects and keep track of your progress."}
              </p>
            </div>

            <form className="auth-form" onSubmit={handleSubmit}>
              {isSignUp && (
                <label htmlFor="signup-name">
                  Your name
                  <input
                    id="signup-name"
                    type="text"
                    value={name}
                    onChange={(event) => setName(event.target.value)}
                    placeholder="Your name"
                    autoComplete="name"
                    required
                  />
                </label>
              )}

              <label htmlFor={`${mode}-email`}>
                Email address
                <input
                  id={`${mode}-email`}
                  type="email"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  placeholder="you@example.com"
                  autoComplete="email"
                  required
                />
              </label>

              <PasswordField
                id={`${mode}-password`}
                label="Password"
                value={password}
                onChange={setPassword}
                autoComplete={isSignUp ? "new-password" : "current-password"}
                placeholder={
                  isSignUp ? "Choose a password" : "Enter your password"
                }
              />

              {error && (
                <p className="profile-error" role="alert">
                  {error}
                </p>
              )}

              <button
                className="auth-primary-button"
                type="submit"
                disabled={busy || !email.trim() || !password.trim()}
              >
                {busy
                  ? "Please wait…"
                  : isSignUp
                    ? "Create account"
                    : "Log in"}
              </button>
            </form>

            <div className="auth-create-account">
              <span>
                {isSignUp
                  ? "Already have an account?"
                  : "Don't have an account?"}
              </span>

              <button
                type="button"
                onClick={() => setLocation(isSignUp ? "/sign-in" : "/sign-up")}
              >
                {isSignUp ? "Sign in" : "Create an account"}
              </button>
            </div>

            <p className="auth-footer">
              By continuing, you agree to use Oserria for your personal study
              experience.
            </p>
          </>
        )}
      </section>
    </main>
  );
}
