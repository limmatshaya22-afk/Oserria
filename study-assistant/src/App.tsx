import {
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { createPortal } from "react-dom";
import {
  QueryClient,
  QueryClientProvider,
  useQueryClient,
} from "@tanstack/react-query";
import { ErrorBoundary } from "@/components/error-boundary";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/not-found";
import { ProfilePage } from "@/pages/profile";
import { AuthPage } from "@/pages/auth";
import { LandingPage } from "@/pages/landing";
import {
  AddSubject,
  AskAIPage,
  ChooseTopic,
  ChooseUnit,
  ConversationHistoryPage,
  DashboardPage,
  MySubjects,
  ProgressPage,
  SessionSummary,
  StudyHome,
  StudyPlannerPage,
  StudySessionPage,
  TopicPage,
  UploadMaterials,
  SubjectMaterials,
  useStudent,
  type Student,
} from "@/pages/study-pages";
import { applyTheme, loadThemePreference } from "@/lib/themes";
import { Redirect, Route, Switch, useLocation, Router as WouterRouter } from "wouter";

// ---------------------------------------------------------------------------
// Icons
// ---------------------------------------------------------------------------

type NavIconName =
  | "dashboard"
  | "study"
  | "ai"
  | "progress"
  | "history"
  | "subjects"
  | "planner"
  | "settings"
  | "profile";

function NavIcon({ name, size = 20 }: { name: NavIconName; size?: number }) {
  const common = {
    width: size,
    height: size,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.8,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    "aria-hidden": true,
  };

  switch (name) {
    case "dashboard":
      return (
        <svg {...common}>
          <rect x="3" y="3" width="7" height="7" rx="1" />
          <rect x="14" y="3" width="7" height="7" rx="1" />
          <rect x="3" y="14" width="7" height="7" rx="1" />
          <rect x="14" y="14" width="7" height="7" rx="1" />
        </svg>
      );

    case "study":
      return (
        <svg {...common}>
          <path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v17H6.5A2.5 2.5 0 0 0 4 22V5.5Z" />
          <path d="M4 5.5V19" />
          <path d="M8 7h8" />
          <path d="M8 11h8" />
        </svg>
      );

    case "ai":
      return (
        <svg {...common}>
          <path d="M12 3v3" />
          <path d="M12 18v3" />
          <path d="M3 12h3" />
          <path d="M18 12h3" />
          <path d="m5.6 5.6 2.1 2.1" />
          <path d="m16.3 16.3 2.1 2.1" />
          <path d="m18.4 5.6-2.1 2.1" />
          <path d="m7.7 16.3-2.1 2.1" />
          <circle cx="12" cy="12" r="4" />
        </svg>
      );

    case "progress":
      return (
        <svg {...common}>
          <path d="M4 19V5" />
          <path d="M4 19h16" />
          <path d="m7 15 3-4 3 2 5-7" />
        </svg>
      );

    case "history":
      return (
        <svg {...common}>
          <path d="M3 12a9 9 0 1 0 3-6.7" />
          <path d="M3 5v5h5" />
          <path d="M12 7v5l3 2" />
        </svg>
      );

    case "subjects":
      return (
        <svg {...common}>
          <path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v17H6.5A2.5 2.5 0 0 0 4 22V5.5Z" />
          <path d="M4 5.5V19" />
          <path d="M8 7h8" />
          <path d="M8 11h6" />
        </svg>
      );

    case "planner":
      return (
        <svg {...common}>
          <rect x="3" y="5" width="18" height="16" rx="2" />
          <path d="M16 3v4" />
          <path d="M8 3v4" />
          <path d="M3 10h18" />
          <path d="M8 14h3" />
          <path d="M8 17h5" />
        </svg>
      );

    case "settings":
      return (
        <svg {...common}>
          <circle cx="12" cy="12" r="3" />
          <path d="M19.4 15a1.7 1.7 0 0 0 .3 1.9l.1.1-1.5 1.5-.1-.1a1.7 1.7 0 0 0-1.9-.3 1.7 1.7 0 0 0-1 1.5V20h-2.1v-.2a1.7 1.7 0 0 0-1-1.5 1.7 1.7 0 0 0-1.9.3l-.1.1-1.5-1.5.1-.1a1.7 1.7 0 0 0 .3-1.9 1.7 1.7 0 0 0-1.5-1H7v-2.1h.2a1.7 1.7 0 0 0 1.5-1 1.7 1.7 0 0 0-.3-1.9l-.1-.1 1.5-1.5.1.1a1.7 1.7 0 0 0 1.9.3 1.7 1.7 0 0 0 1-1.5V4h2.1v.2a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.9-.3l.1-.1 1.5 1.5-.1.1a1.7 1.7 0 0 0-.3 1.9 1.7 1.7 0 0 0 .3 1.9 1.7 1.7 0 0 0 1.5 1h.2v2.1h-.2a1.7 1.7 0 0 0-1.5 1Z" />
        </svg>
      );

    case "profile":
      return (
        <svg {...common}>
          <circle cx="12" cy="8" r="3.2" />
          <path d="M5 21a7 7 0 0 1 14 0" />
        </svg>
      );
  }
}

// ---------------------------------------------------------------------------
// Chrome: back button, menu, bottom nav, shell
// ---------------------------------------------------------------------------

function GlobalBackButton() {
  const [location, setLocation] = useLocation();

  if (location === "/") {
    return null;
  }

  function goBack() {
    if (
      location === "/upload-materials" ||
      location.match(/^\/subjects\/[^/]+\/upload$/) ||
      location.match(/^\/subjects\/[^/]+\/materials$/)
    ) {
      setLocation("/subjects");
      return;
    }

    if (location === "/add-subject") {
      setLocation("/subjects");
      return;
    }

    const activityMatch = location.match(
      /^\/subjects\/([^/]+)\/units\/([^/]+)\/topics\/([^/]+)\/activity$/,
    );

    if (activityMatch) {
      setLocation(
        `/subjects/${activityMatch[1]}/units/${activityMatch[2]}/topics/${activityMatch[3]}`,
      );
      return;
    }

    const sessionSummaryMatch = location.match(
      /^\/subjects\/([^/]+)\/units\/([^/]+)\/topics\/([^/]+)\/session-summary$/,
    );

    if (sessionSummaryMatch) {
      setLocation(
        `/subjects/${sessionSummaryMatch[1]}/units/${sessionSummaryMatch[2]}/topics/${sessionSummaryMatch[3]}`,
      );
      return;
    }

    const topicMatch = location.match(
      /^\/subjects\/([^/]+)\/units\/([^/]+)\/topics\/([^/]+)$/,
    );

    if (topicMatch) {
      setLocation(`/subjects/${topicMatch[1]}/units/${topicMatch[2]}`);
      return;
    }

    const unitMatch = location.match(/^\/subjects\/([^/]+)\/units\/([^/]+)$/);

    if (unitMatch) {
      setLocation(`/subjects/${unitMatch[1]}`);
      return;
    }

    const subjectMatch = location.match(/^\/subjects\/([^/]+)$/);

    if (subjectMatch) {
      setLocation("/subjects");
      return;
    }

    setLocation("/dashboard");
  }

  return (
    <button
      className="global-back-button"
      type="button"
      onClick={goBack}
      aria-label="Go back"
    >
      ← Back
    </button>
  );
}

function GlobalMenu({
  open,
  onClose,
  student,
}: {
  open: boolean;
  onClose: () => void;
  student: Student | null;
}) {
  const [, setLocation] = useLocation();

  if (!open) {
    return null;
  }

  const displayName = student?.displayName?.trim() || student?.email || "Student";
  const displayEmail = student?.email ?? "Personal study space";

  function navigate(path: string) {
    onClose();
    setLocation(path);
  }

  async function signOutStudent() {
    onClose();
    const { signOutStudent: signOut } = await import("@/lib/auth");
    await signOut();
    setLocation("/");
  }

  const menu = (
    <div className="global-menu-layer" aria-hidden={!open}>
      <button
        className="global-menu-backdrop"
        type="button"
        onClick={onClose}
        aria-label="Close menu"
        tabIndex={-1}
      />

      <aside
        id="global-menu-panel"
        className="global-menu-panel"
        aria-label="App menu"
        role="dialog"
        aria-modal="true"
      >
        <div className="global-menu-header">
          <div>
            <h2>Menu</h2>
          </div>
        </div>

        <div className="global-menu-profile">
          <div className="global-menu-avatar">
            <NavIcon name="profile" size={21} />
          </div>

          <div>
            <strong>{displayName}</strong>
            <span>{displayEmail}</span>
          </div>
        </div>

        <nav className="global-menu-links" aria-label="Study navigation">
          <button type="button" onClick={() => navigate("/subjects")}>
            <NavIcon name="subjects" />
            <span>My Subjects</span>
          </button>

          <button type="button" onClick={() => navigate("/study-planner")}>
            <NavIcon name="planner" />
            <span>Study Planner</span>
          </button>

          <button type="button" onClick={() => navigate("/progress")}>
            <NavIcon name="progress" />
            <span>Progress</span>
          </button>

          <button
            type="button"
            onClick={() => navigate("/conversation-history")}
          >
            <NavIcon name="history" />
            <span>AI History</span>
          </button>
        </nav>

        <div className="global-menu-divider" />

        <div className="global-menu-secondary">
          <button type="button" onClick={() => navigate("/profile")}>
            <NavIcon name="profile" />
            <span>Profile</span>
          </button>

          <button type="button" onClick={() => void signOutStudent()}>
            <NavIcon name="settings" />
            <span>Sign out</span>
          </button>
        </div>
      </aside>
    </div>
  );

  return createPortal(menu, document.body);
}

function BottomNav() {
  const [location, setLocation] = useLocation();

  const items: {
    label: string;
    path: string;
    icon: NavIconName;
  }[] = [
    {
      label: "Dashboard",
      path: "/dashboard",
      icon: "dashboard",
    },
    {
      label: "Study",
      path: "/study",
      icon: "study",
    },
    {
      label: "Ask AI",
      path: "/ask-ai",
      icon: "ai",
    },
    {
      label: "Progress",
      path: "/progress",
      icon: "progress",
    },
    {
      label: "History",
      path: "/conversation-history",
      icon: "history",
    },
  ];

  return (
    <nav className="app-bottom-nav" aria-label="Main navigation">
      {items.map((item) => {
        const isActive =
          item.path === "/"
            ? location === "/"
            : location === item.path || location.startsWith(`${item.path}/`);

        return (
          <button
            key={item.path}
            type="button"
            className={`app-bottom-nav-item ${isActive ? "is-active" : ""}`}
            onClick={() => setLocation(item.path)}
          >
            <span className="nav-icon">
              <NavIcon name={item.icon} />
            </span>

            <span>{item.label}</span>
          </button>
        );
      })}
    </nav>
  );
}

function AppShell({ children }: { children: ReactNode }) {
  const [location] = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);
  const { student } = useStudent();

  const isStudySession = location.endsWith("/activity");

  return (
    <div
      className={
        isStudySession ? "app-shell" : "app-shell app-shell-with-bottom-nav"
      }
    >
      <GlobalBackButton />

      <button
        className={`global-menu-button ${menuOpen ? "is-open" : ""}`}
        type="button"
        onClick={() => setMenuOpen((open) => !open)}
        aria-label={menuOpen ? "Close menu" : "Open menu"}
        aria-expanded={menuOpen}
        aria-controls="global-menu-panel"
      >
        {menuOpen ? (
          <svg
            className="menu-close-icon"
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            aria-hidden="true"
          >
            <path d="M6 6l12 12" />
            <path d="M18 6L6 18" />
          </svg>
        ) : (
          <span className="menu-icon" aria-hidden="true">
            <span />
            <span />
            <span />
          </span>
        )}
      </button>

      <GlobalMenu open={menuOpen} onClose={() => setMenuOpen(false)} student={student} />

      {children}

      {!isStudySession && <BottomNav />}
    </div>
  );
}

// ---------------------------------------------------------------------------
// Routing
// ---------------------------------------------------------------------------

function AuthLoading() {
  return (
    <main className="clerk-auth-page">
      <p className="clerk-auth-loading" role="status">
        Loading…
      </p>
    </main>
  );
}

function HomeRoute() {
  const { student, ready } = useStudent();

  if (!ready) return <AuthLoading />;
  if (student) return <Redirect to="/dashboard" />;
  return <LandingPage />;
}

function RequireSignedIn({ children }: { children: ReactNode }) {
  const { student, ready } = useStudent();

  if (!ready) return <AuthLoading />;
  if (!student) return <Redirect to="/sign-in" />;

  return <>{children}</>;
}

function ProtectedOutlet() {
  return (
    <RequireSignedIn>
      <AppShell>
        <Switch>
          <Route path="/dashboard" component={DashboardPage} />

          <Route path="/study" component={StudyHome} />

          <Route path="/ask-ai" component={AskAIPage} />

          <Route path="/progress" component={ProgressPage} />

          <Route path="/conversation-history" component={ConversationHistoryPage} />

          <Route path="/subjects" component={MySubjects} />

          <Route path="/profile" component={ProfilePage} />

          <Route path="/add-subject" component={AddSubject} />

          <Route path="/subjects/:subjectId/upload" component={UploadMaterials} />

          <Route
            path="/subjects/:subjectId/materials"
            component={SubjectMaterials}
          />

          <Route path="/subjects/:subjectId" component={ChooseUnit} />

          <Route
            path="/subjects/:subjectId/units/:unitId"
            component={ChooseTopic}
          />

          <Route
            path="/subjects/:subjectId/units/:unitId/topics/:topicId/session-summary"
            component={SessionSummary}
          />

          <Route
            path="/subjects/:subjectId/units/:unitId/topics/:topicId/activity"
            component={StudySessionPage}
          />

          <Route
            path="/subjects/:subjectId/units/:unitId/topics/:topicId"
            component={TopicPage}
          />

          <Route path="/study-planner" component={StudyPlannerPage} />

          <Route component={NotFound} />
        </Switch>
      </AppShell>
    </RequireSignedIn>
  );
}

function Router() {
  const [location] = useLocation();

  if (location === "/login") {
    return <Redirect to="/sign-in" />;
  }

  if (location === "/create-account") {
    return <Redirect to="/sign-up" />;
  }

  if (location === "/") {
    return <HomeRoute />;
  }

  if (location === "/sign-in" || location.startsWith("/sign-in/")) {
    return <AuthPage mode="sign-in" />;
  }

  if (location === "/sign-up" || location.startsWith("/sign-up/")) {
    return <AuthPage mode="sign-up" />;
  }

  return <ProtectedOutlet />;
}

function AuthStateReset() {
  const queryClient = useQueryClient();
  const previousUserId = useRef<string | null | undefined>(undefined);
  const [currentUserId, setCurrentUserId] = useState<string | null | undefined>(
    undefined,
  );

  useEffect(() => {
    let active = true;
    void (async () => {
      const { onAuthChange } = await import("@/lib/auth");
      const unsubscribe = onAuthChange((change) => {
        if (active) setCurrentUserId(change.student?.id ?? null);
      });
      return unsubscribe;
    })().then((unsubscribe) => unsubscribe);
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (previousUserId.current !== undefined && previousUserId.current !== currentUserId) {
      queryClient.clear();
    }
    previousUserId.current = currentUserId;
  }, [currentUserId, queryClient]);

  return null;
}

function RoutedErrorBoundary() {
  return (
    <ErrorBoundary>
      <Router />
    </ErrorBoundary>
  );
}

const queryClient = new QueryClient();

export default function App() {
  useEffect(() => {
    void loadThemePreference().then((theme) => applyTheme(theme));
  }, []);

  return (
    <WouterRouter>
      <QueryClientProvider client={queryClient}>
        <TooltipProvider>
          <Toaster />
          <AuthStateReset />
          <RoutedErrorBoundary />
        </TooltipProvider>
      </QueryClientProvider>
    </WouterRouter>
  );
}
