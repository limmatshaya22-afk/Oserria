import { useLocation } from "wouter";

export function LandingPage() {
  const [, setLocation] = useLocation();

  return (
    <main className="auth-page">
      <section className="auth-card landing-card">
        <div className="auth-brand">
          <span className="auth-brand-name">Oserria</span>
          <span className="auth-brand-line">Your Study Assistant</span>
        </div>

        <div className="auth-heading">
          <span className="dashboard-eyebrow">A calmer way to study</span>

          <h1>
            Your study
            <br />
            space.
          </h1>

          <p>
            Organise your subjects, study from your materials, and see the
            progress you make.
          </p>
        </div>

        <div className="landing-actions">
          <button
            className="auth-primary-button"
            type="button"
            onClick={() => setLocation("/sign-up")}
          >
            Create your account
          </button>

          <button
            className="dashboard-outline-link landing-sign-in"
            type="button"
            onClick={() => setLocation("/sign-in")}
          >
            I already have an account
          </button>
        </div>

        <p className="auth-footer">
          Your study materials and progress stay private to your account.
        </p>
      </section>
    </main>
  );
}
