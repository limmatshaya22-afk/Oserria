import { useLocation } from "wouter";

export function NotFound() {
  const [, setLocation] = useLocation();

  return (
    <main className="study-page">
      <section className="study-card">
        <span className="dashboard-eyebrow">404</span>

        <h1 className="study-title study-title-small">
          Page
          <br />
          not found.
        </h1>

        <p className="study-description">
          The page you were looking for does not exist.
        </p>

        <button
          className="dashboard-secondary-button"
          type="button"
          onClick={() => setLocation("/dashboard")}
        >
          Go to your dashboard
        </button>
      </section>
    </main>
  );
}

export default NotFound;
