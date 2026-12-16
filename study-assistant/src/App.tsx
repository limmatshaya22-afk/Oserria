import { type ReactNode, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import {
  QueryClient,
  QueryClientProvider,
  useQueryClient,
} from "@tanstack/react-query";
import { useClerk, useUser } from "@clerk/react";
import {
  getGetPlannerTasksQueryKey,
  getGetStudySessionsQueryKey,
  getGetSubjectMaterialsQueryKey,
  getGetSubjectsQueryKey,
  useCreatePlannerTask,
  useCreateStudySession,
  useCreateSubject,
  useCreateSubjectMaterial,
  useDeletePlannerTask,
  useDeleteSubject,
  useDeleteSubjectMaterial,
  useGetPlannerTasks,
  useGetStudySessions,
  useGetSubjects,
  useGetSubjectMaterials,
  useRequestUploadUrl,
  useUpdatePlannerTask,
  useUpdateSubject,
} from "@workspace/api-client-react";
import { ErrorBoundary } from "@/components/error-boundary";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/not-found";
import { ProfilePage } from "@/pages/profile";
import {
  ClerkProviderWithRouter,
  HomeRoute,
  RequireSignedIn,
  SignInPage,
  SignUpPage,
  clerkBasePath,
} from "@/auth/clerk-auth";
import {
  Redirect,
  Route,
  Switch,
  useLocation,
  useParams,
  Router as WouterRouter,
} from "wouter";

type ActivityType = "multiple-choice" | "true-false" | "flashcards";

type Message = {
  role: "student" | "ai";
  content: string;
};

type Subject = {
  id: string;
  name: string;
  shortName: string;
  code?: string;
};

type UploadedStudyFile = {
  id: string;
  name: string;
  size: number;
  type: string;
  file?: File;
};

type ActivityResult = {
  completed: boolean;
  correct: boolean | null;
};

type SessionSummaryData = {
  subjectId: string;
  unitId: string;
  topicId: string;
  activityResults: Record<ActivityType, ActivityResult>;
  completedCount: number;
};

const subjects: Subject[] = [
  {
    id: "programming",
    name: "Advanced Programming",
    shortName: "Programming",
  },
  {
    id: "financial-reporting",
    name: "Financial Reporting",
    shortName: "Financial Reporting",
  },
  {
    id: "macroeconomics",
    name: "Macroeconomics",
    shortName: "Macroeconomics",
  },
  {
    id: "management",
    name: "Functional Areas of Management",
    shortName: "Management",
  },
];

const subjectContent: Record<
  string,
  {
    units: {
      id: string;
      name: string;
      topics: {
        id: string;
        name: string;
        material: string;
        explanation: string;
        multipleChoice: {
          question: string;
          options: string[];
          answer: number;
          explanation: string;
        };
        trueFalse: {
          statement: string;
          answer: boolean;
          explanation: string;
        };
        flashcards: {
          front: string;
          back: string;
        }[];
      }[];
    }[];
  }
> = {
  programming: {
    units: [
      {
        id: "unit-1",
        name: "Unit 1",
        topics: [
          {
            id: "topic-1",
            name: "Programming Concepts",
            material:
              "Programming involves creating instructions that a computer can execute to solve a problem or perform a task.",
            explanation:
              "Think of programming like writing a recipe. The computer follows the instructions you provide, in the order you provide them.",
            multipleChoice: {
              question: "What is the main purpose of a program?",
              options: [
                "To provide instructions to a computer",
                "To physically repair a computer",
                "To replace computer hardware",
                "To increase internet speed",
              ],
              answer: 0,
              explanation:
                "A program is a set of instructions that tells a computer what to do.",
            },
            trueFalse: {
              statement:
                "A computer program consists of instructions that a computer can execute.",
              answer: true,
              explanation:
                "Programs provide instructions that computers execute to perform tasks.",
            },
            flashcards: [
              {
                front: "What is programming?",
                back: "The process of creating instructions that a computer can execute.",
              },
              {
                front: "What is a program?",
                back: "A set of instructions designed to make a computer perform a task.",
              },
            ],
          },
        ],
      },
    ],
  },

  "financial-reporting": {
    units: [
      {
        id: "unit-1",
        name: "Unit 1",
        topics: [
          {
            id: "topic-1",
            name: "GAAP Principles",
            material:
              "Generally Accepted Accounting Principles provide a framework for preparing and presenting financial information.",
            explanation:
              "GAAP helps ensure that financial statements are prepared consistently and provide useful information to users.",
            multipleChoice: {
              question: "What does GAAP stand for?",
              options: [
                "Generally Accepted Accounting Principles",
                "General Accounting Analysis Procedures",
                "Government Approved Accounting Practices",
                "Generally Applied Audit Procedures",
              ],
              answer: 0,
              explanation:
                "GAAP stands for Generally Accepted Accounting Principles.",
            },
            trueFalse: {
              statement:
                "GAAP provides principles and practices used in financial reporting.",
              answer: true,
              explanation:
                "GAAP establishes principles and practices that guide financial reporting.",
            },
            flashcards: [
              {
                front: "What does GAAP stand for?",
                back: "Generally Accepted Accounting Principles.",
              },
              {
                front: "Why is GAAP important?",
                back: "It provides consistency and useful guidance for financial reporting.",
              },
            ],
          },
        ],
      },
    ],
  },

  macroeconomics: {
    units: [
      {
        id: "unit-1",
        name: "Unit 1",
        topics: [
          {
            id: "topic-1",
            name: "Macroeconomic Fundamentals",
            material:
              "Macroeconomics studies the economy as a whole, including national output, employment, inflation and economic growth.",
            explanation:
              "Instead of focusing on one person or business, macroeconomics looks at the overall economy.",
            multipleChoice: {
              question: "What does macroeconomics primarily study?",
              options: [
                "The economy as a whole",
                "One individual consumer",
                "One company's marketing strategy",
                "A single product",
              ],
              answer: 0,
              explanation:
                "Macroeconomics examines economy-wide activity and performance.",
            },
            trueFalse: {
              statement: "Macroeconomics focuses on economy-wide issues.",
              answer: true,
              explanation:
                "Macroeconomics examines broad economic activity and performance.",
            },
            flashcards: [
              {
                front: "What is macroeconomics?",
                back: "The study of the economy as a whole.",
              },
              {
                front: "What does macroeconomics examine?",
                back: "Issues such as output, employment, inflation and growth.",
              },
            ],
          },
        ],
      },
    ],
  },

  management: {
    units: [
      {
        id: "unit-1",
        name: "Unit 1",
        topics: [
          {
            id: "topic-1",
            name: "Levels of Management",
            material:
              "Management is commonly divided into different levels, including top, middle and lower-level management.",
            explanation:
              "Different management levels have different responsibilities and focus on different parts of the organisation.",
            multipleChoice: {
              question:
                "Which level of management is responsible for strategic decisions?",
              options: [
                "Top management",
                "Lower-level management",
                "Operational employees",
                "Customers",
              ],
              answer: 0,
              explanation:
                "Top management is primarily responsible for strategic direction and major organisational decisions.",
            },
            trueFalse: {
              statement:
                "Different levels of management can have different responsibilities.",
              answer: true,
              explanation:
                "Management responsibilities vary according to the level within the organisation.",
            },
            flashcards: [
              {
                front: "What are the three common management levels?",
                back: "Top, middle and lower-level management.",
              },
              {
                front: "What does top management focus on?",
                back: "Strategic direction and major organisational decisions.",
              },
            ],
          },
        ],
      },
    ],
  },
};

function getSubjectName(subjectId: string) {
  return subjects.find((subject) => subject.id === subjectId)?.name ?? "Subject";
}

function getUnitName(subjectId: string, unitId: string) {
  return (
    subjectContent[subjectId]?.units.find((unit) => unit.id === unitId)?.name ??
    "Unit"
  );
}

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
          <path d="M19.4 15a1.7 1.7 0 0 0 .3 1.9l.1.1-1.5 1.5-.1-.1a1.7 1.7 0 0 0-1.9-.3 1.7 1.7 0 0 0-1 1.5V20h-2.1v-.2a1.7 1.7 0 0 0-1-1.5 1.7 1.7 0 0 0-1.9.3l-.1.1-1.5-1.5.1-.1a1.7 1.7 0 0 0 .3-1.9 1.7 1.7 0 0 0-1.5-1H7v-2.1h.2a1.7 1.7 0 0 0 1.5-1 1.7 1.7 0 0 0-.3-1.9l-.1-.1 1.5-1.5.1.1a1.7 1.7 0 0 0 1.9.3 1.7 1.7 0 0 0 1-1.5V4h2.1v.2a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.9-.3l.1-.1 1.5 1.5-.1.1a1.7 1.7 0 0 0-.3 1.9 1.7 1.7 0 0 0 .3 1.9 1.7 1.7 0 0 0 .3 1.9 1.7 1.7 0 0 0 1.5 1h.2v2.1h-.2a1.7 1.7 0 0 0-1.5 1Z" />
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

function Login() {
  const [, setLocation] = useLocation();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  function handleSubmit(event: React.SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    setLocation("/sign-in");
  }

  return (
    <main className="auth-page">
      <section className="auth-card">
        <div className="auth-brand">
          <span className="auth-brand-name">Oserria</span>
          <span className="auth-brand-line">Your Study Assistant</span>
        </div>

        <div className="auth-heading">
          <span className="dashboard-eyebrow">Welcome back</span>

          <h1>
            Log in to
            <br />
            your account.
          </h1>

          <p>
            Continue learning, practise your subjects and keep track of your
            progress.
          </p>
        </div>

        <form className="auth-form" onSubmit={handleSubmit}>
          <label htmlFor="login-email">
            Email address
            <input
              id="login-email"
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="you@example.com"
              autoComplete="email"
            />
          </label>

          <label htmlFor="login-password">
            <span className="auth-label-row">
              <span>Password</span>

              <button
                className="auth-forgot-link"
                type="button"
                onClick={() => {
                  setLocation("/sign-in");
                }}
              >
                Forgot password?
              </button>
            </span>

            <span className="auth-password-field">
              <input
                id="login-password"
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                placeholder="Enter your password"
                autoComplete="current-password"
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

          <button
            className="auth-primary-button"
            type="submit"
            disabled={!email.trim() || !password.trim()}
          >
            Log in
          </button>
        </form>

        <div className="auth-divider">
          <span />
          <small>or continue with</small>
          <span />
        </div>

        <button
          className="auth-google-button"
          type="button"
          onClick={() => {
            setLocation("/sign-in");
          }}
        >
          <span className="auth-google-icon" aria-hidden="true">
            G
          </span>

          <span>Continue with Google</span>
        </button>

        <div className="auth-create-account">
          <span>Don't have an account?</span>

          <button type="button" onClick={() => setLocation("/create-account")}>
            Create an account
          </button>
        </div>

        <p className="auth-footer">
          By continuing, you agree to use Oserria for your personal study
          experience.
        </p>
      </section>
    </main>
  );
}

function CreateAccount() {
  const [, setLocation] = useLocation();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  function handleSubmit(event: React.SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    setLocation("/sign-up");
  }

  return (
    <main className="auth-page">
      <section className="auth-card auth-card-create">
        <div className="auth-brand">
          <span className="auth-brand-name">Oserria</span>
          <span className="auth-brand-line">Your Study Assistant</span>
        </div>

        <div className="auth-heading">
          <span className="dashboard-eyebrow">Get started</span>

          <h1>
            Create your
            <br />
            account.
          </h1>

          <p>
            Build your personal study space and keep your subjects, sessions and
            progress together.
          </p>
        </div>

        <form className="auth-form" onSubmit={handleSubmit}>
          <label htmlFor="create-name">
            Full name
            <input
              id="create-name"
              type="text"
              value={name}
              onChange={(event) => setName(event.target.value)}
              placeholder="Your name"
              autoComplete="name"
            />
          </label>

          <label htmlFor="create-email">
            Email address
            <input
              id="create-email"
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="you@example.com"
              autoComplete="email"
            />
          </label>

          <label htmlFor="create-password">
            Password
            <span className="auth-password-field">
              <input
                id="create-password"
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                placeholder="Create a password"
                autoComplete="new-password"
              />

              <button
                className="auth-password-toggle"
                type="button"
                onClick={() => setShowPassword((visible) => !visible)}
                aria-label={showPassword ? "Hide password" : "Show password"}
                aria-pressed={showPassword}
              >
                {showPassword ? "Hide" : "Show"}
              </button>
            </span>
          </label>

          <button
            className="auth-primary-button"
            type="submit"
            disabled={!name.trim() || !email.trim() || !password.trim()}
          >
            Create account
          </button>
        </form>

        <div className="auth-divider">
          <span />
          <small>or continue with</small>
          <span />
        </div>

        <button
          className="auth-google-button"
          type="button"
          onClick={() => {
            setLocation("/sign-up");
          }}
        >
          <span className="auth-google-icon" aria-hidden="true">
            G
          </span>

          <span>Continue with Google</span>
        </button>

        <div className="auth-create-account">
          <span>Already have an account?</span>

          <button type="button" onClick={() => setLocation("/login")}>
            Log in
          </button>
        </div>

        <p className="auth-footer">
          By creating an account, you agree to use Oserria for your personal
          study experience.
        </p>
      </section>
    </main>
  );
}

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

    if (location === "/conversation-history/view") {
      setLocation("/conversation-history");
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

    setLocation("/");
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

function GlobalMenu({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [, setLocation] = useLocation();
  const { signOut } = useClerk();
  const { user } = useUser();
  const displayName =
    user?.fullName?.trim() ||
    user?.primaryEmailAddress?.emailAddress ||
    "Student";
  const displayEmail =
    user?.primaryEmailAddress?.emailAddress ?? "Personal study space";

  if (!open) {
    return null;
  }

  function navigate(path: string) {
    onClose();
    setLocation(path);
  }

  async function signOutStudent() {
    onClose();
    await signOut();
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

          <button type="button" onClick={signOutStudent}>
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

      <GlobalMenu open={menuOpen} onClose={() => setMenuOpen(false)} />

      {children}

      {!isStudySession && <BottomNav />}
    </div>
  );
}

function Dashboard() {
  const [, setLocation] = useLocation();
  const subjectsQuery = useGetSubjects();
  const userSubjects = subjectsQuery.data ?? [];

  const dashboardSubjects = [
    ...subjects,
    ...userSubjects.map((subject) => ({
      id: subject.id,
      name: subject.name,
      shortName: subject.name,
      isCustom: true,
    })),
  ];

  if (subjectsQuery.isPending) {
    return (
      <main className="study-page">
        <section className="study-card" role="status">
          Loading your subjects…
        </section>
      </main>
    );
  }

  if (subjectsQuery.isError) {
    return (
      <main className="study-page">
        <section className="study-card" role="alert">
          <p>We couldn’t load your subjects.</p>
          <button
            className="dashboard-outline-link"
            type="button"
            onClick={() => void subjectsQuery.refetch()}
          >
            Try again
          </button>
        </section>
      </main>
    );
  }

  return (
    <main className="study-page dashboard-page">
      <div className="dashboard-shell">
        <section className="dashboard-welcome">
          <div>
            <h1>
              Your study
              <br />
              space.
            </h1>

            <p>
              Learn, practise and keep track of your progress across every
              subject.
            </p>
          </div>

          <button
            className="dashboard-primary-link"
            type="button"
            onClick={() => setLocation("/study")}
          >
            Start studying →
          </button>
        </section>

        <section className="dashboard-section dashboard-continue">
          <div className="dashboard-section-heading">
            <div>
              <span className="dashboard-eyebrow">Continue</span>
              <h2>Pick up where you left off.</h2>
            </div>

            <span className="dashboard-status-pill">No active session</span>
          </div>

          <div className="dashboard-empty-row">
            <div className="dashboard-empty-icon">
              <NavIcon name="study" size={19} />
            </div>

            <div className="dashboard-empty-copy">
              <h3>Your next study session</h3>
              <p>Start a topic and your progress will appear here.</p>
            </div>

            <button
              className="dashboard-secondary-button"
              type="button"
              onClick={() => setLocation("/study")}
            >
              Browse subjects
            </button>
          </div>
        </section>

        <div className="dashboard-two-column">
          <section className="dashboard-section dashboard-overview">
            <div className="dashboard-section-heading">
              <div>
                <span className="dashboard-eyebrow">Overview</span>
                <h2>Your study snapshot.</h2>
              </div>
            </div>

            <p className="dashboard-panel-intro">
              Your study activity will build this overview as you learn.
            </p>

            <div className="dashboard-metrics">
              <div className="dashboard-metric">
                <span>Topics completed</span>
                <strong>0</strong>
              </div>

              <div className="dashboard-metric">
                <span>Practice score</span>
                <strong>—</strong>
              </div>

              <div className="dashboard-metric">
                <span>Study streak</span>
                <strong>0 days</strong>
              </div>
            </div>
          </section>

          <section className="dashboard-section dashboard-progress">
            <div className="dashboard-section-heading">
              <div>
                <span className="dashboard-eyebrow">Progress</span>
                <h2>Keep building.</h2>
              </div>

              <button
                className="dashboard-text-link"
                type="button"
                onClick={() => setLocation("/progress")}
              >
                View →
              </button>
            </div>

            <div className="dashboard-progress-empty">
              <div className="dashboard-progress-line">
                <span />
              </div>

              <p>Complete your first topic to start tracking progress.</p>
            </div>
          </section>
        </div>

        <section className="dashboard-section dashboard-subjects">
          <div className="dashboard-section-heading">
            <div>
              <span className="dashboard-eyebrow">Subjects</span>
              <h2>What you're studying.</h2>
            </div>

            <button
              className="dashboard-text-link"
              type="button"
              onClick={() => setLocation("/subjects")}
            >
              All subjects →
            </button>
          </div>

          <div className="dashboard-subject-grid">
            {dashboardSubjects.map((subject) => (
              <button
                key={subject.id}
                className="dashboard-subject-card"
                type="button"
                onClick={() =>
                  setLocation(
                    "isCustom" in subject && subject.isCustom
                      ? `/subjects/${subject.id}/materials`
                      : `/subjects/${subject.id}`,
                  )
                }
              >
                <span className="dashboard-subject-mark">
                  {subject.shortName.charAt(0)}
                </span>

                <span className="dashboard-subject-details">
                  <strong>{subject.name}</strong>
                  <small>
                    {"isCustom" in subject && subject.isCustom
                      ? "View materials →"
                      : "Start learning →"}
                  </small>
                </span>
              </button>
            ))}
          </div>
        </section>

        <div className="dashboard-three-column">
          <section className="dashboard-section dashboard-planner">
            <span className="dashboard-eyebrow">Planner</span>

            <h2>Plan your next session.</h2>

            <p>Your study schedule will appear here once you start planning.</p>

            <button
              className="dashboard-outline-link"
              type="button"
              onClick={() => setLocation("/study-planner")}
            >
              Open planner →
            </button>
          </section>

          <section className="dashboard-section dashboard-recent">
            <span className="dashboard-eyebrow">Recent activity</span>

            <h2>Nothing here yet.</h2>

            <div className="dashboard-small-empty">
              <span className="dashboard-empty-dot" />

              <p>
                Your completed study sessions and AI conversations will appear
                here.
              </p>
            </div>
          </section>

          <section className="dashboard-section dashboard-ask">
            <div className="dashboard-card-symbol dashboard-card-symbol-dark">
              <NavIcon name="ai" size={19} />
            </div>

            <h2>Have a question?</h2>

            <p>Ask the AI assistant about anything in your study material.</p>

            <button
              className="dashboard-outline-link"
              type="button"
              onClick={() => setLocation("/ask-ai")}
            >
              Ask AI →
            </button>
          </section>
        </div>
      </div>
    </main>
  );
}

function StudyHome() {
  const [, setLocation] = useLocation();
  const subjectsQuery = useGetSubjects();
  const userSubjects = subjectsQuery.data ?? [];

  const allSubjects = [
    ...subjects.map((subject) => ({
      ...subject,
      isCustom: false,
      code: subject.code,
    })),
    ...userSubjects.map((subject) => ({
      id: subject.id,
      name: subject.name,
      shortName: subject.name,
      isCustom: true,
    })),
  ];

  if (subjectsQuery.isPending) {
    return (
      <main className="study-page">
        <section className="study-card" role="status">
          Loading your subjects…
        </section>
      </main>
    );
  }

  if (subjectsQuery.isError) {
    return (
      <main className="study-page">
        <section className="study-card" role="alert">
          <p>We couldn’t load your subjects.</p>
          <button
            className="dashboard-outline-link"
            type="button"
            onClick={() => void subjectsQuery.refetch()}
          >
            Try again
          </button>
        </section>
      </main>
    );
  }

  return (
    <main className="study-page">
      <section className="study-card study-home-card">
        <span className="dashboard-eyebrow">Study</span>

        <h1 className="study-title">
          What are you
          <br />
          studying?
        </h1>

        <p className="study-description">
          Choose a subject to continue into its units and topics.
        </p>

        <div className="subjects">
          {allSubjects.map((subject) => (
            <button
              key={subject.id}
              className="unit-button"
              type="button"
              onClick={() =>
                setLocation(
                  subject.isCustom
                    ? `/subjects/${subject.id}/materials`
                    : `/subjects/${subject.id}`,
                )
              }
            >
              <span>{subject.name}</span>
              <small>
                {subject.isCustom ? "View materials →" : "Choose a unit →"}
              </small>
            </button>
          ))}
        </div>
      </section>
    </main>
  );
}

function ChooseUnit() {
  const { subjectId } = useParams<{ subjectId: string }>();

  const [, setLocation] = useLocation();

  const content = subjectContent[subjectId ?? ""];

  return (
    <main className="study-page">
      <section className="study-card">
        <span className="dashboard-eyebrow">
          {getSubjectName(subjectId ?? "")}
        </span>

        <h1 className="study-title study-title-small">
          Choose a
          <br />
          unit.
        </h1>

        <div className="subjects">
          {content?.units.map((unit) => (
            <button
              key={unit.id}
              className="unit-button"
              type="button"
              onClick={() =>
                setLocation(`/subjects/${subjectId}/units/${unit.id}`)
              }
            >
              <span>{unit.name}</span>
              <small>
                {unit.topics.length}{" "}
                {unit.topics.length === 1 ? "topic" : "topics"}
              </small>
            </button>
          ))}
        </div>
      </section>
    </main>
  );
}

function ChooseTopic() {
  const { subjectId, unitId } = useParams<{
    subjectId: string;
    unitId: string;
  }>();

  const [, setLocation] = useLocation();

  const unit = subjectContent[subjectId ?? ""]?.units.find(
    (item) => item.id === unitId,
  );

  return (
    <main className="study-page">
      <section className="study-card">
        <span className="dashboard-eyebrow">
          {getSubjectName(subjectId ?? "")} ·{" "}
          {getUnitName(subjectId ?? "", unitId ?? "")}
        </span>

        <h1 className="study-title study-title-small">
          Choose a
          <br />
          topic.
        </h1>

        <div className="subjects">
          {unit?.topics.map((topic) => (
            <button
              key={topic.id}
              className="unit-button"
              type="button"
              onClick={() =>
                setLocation(
                  `/subjects/${subjectId}/units/${unitId}/topics/${topic.id}`,
                )
              }
            >
              <span>{topic.name}</span>
              <small>Open topic →</small>
            </button>
          ))}
        </div>
      </section>
    </main>
  );
}

function Topic() {
  const { subjectId, unitId, topicId } = useParams<{
    subjectId: string;
    unitId: string;
    topicId: string;
  }>();

  const [, setLocation] = useLocation();

  const topic = subjectContent[subjectId ?? ""]?.units
    .find((unit) => unit.id === unitId)
    ?.topics.find((item) => item.id === topicId);

  if (!topic) {
    return <NotFound />;
  }

  return (
    <main className="study-page">
      <section className="study-card study-home-card">
        <span className="dashboard-eyebrow">
          {getSubjectName(subjectId ?? "")} ·{" "}
          {getUnitName(subjectId ?? "", unitId ?? "")}
        </span>

        <h1 className="study-title study-title-small">{topic.name}</h1>

        <p className="study-description">{topic.explanation}</p>

        <div className="topic-start-copy">
          <span className="dashboard-eyebrow">Ready to study?</span>

          <p>
            Learn the material, practise, review and get AI help inside your
            study session.
          </p>
        </div>

        <div className="subjects">
          <button
            className="unit-button"
            type="button"
            onClick={() =>
              setLocation(
                `/subjects/${subjectId}/units/${unitId}/topics/${topicId}/activity`,
              )
            }
          >
            <span>Start study session</span>
            <small>Begin →</small>
          </button>
        </div>
      </section>
    </main>
  );
}

function ActivitySelector({
  selected,
  onSelect,
  completedActivities,
}: {
  selected: ActivityType;
  onSelect: (activity: ActivityType) => void;
  completedActivities: Set<ActivityType>;
}) {
  const activities: {
    type: ActivityType;
    title: string;
    description: string;
  }[] = [
    {
      type: "multiple-choice",
      title: "Multiple choice",
      description: "Test your understanding with questions.",
    },
    {
      type: "true-false",
      title: "True or false",
      description: "Check whether you understand key statements.",
    },
    {
      type: "flashcards",
      title: "Flashcards",
      description: "Review important ideas quickly.",
    },
  ];

  return (
    <div className="activity-selector">
      {activities.map((item) => {
        const isCompleted = completedActivities.has(item.type);

        return (
          <button
            key={item.type}
            type="button"
            className={`activity-option ${
              selected === item.type ? "is-selected" : ""
            }`}
            onClick={() => onSelect(item.type)}
          >
            <span className="activity-icon">
              {item.type === "multiple-choice"
                ? "?"
                : item.type === "true-false"
                  ? "✓"
                  : "▣"}
            </span>

            <span className="activity-option-copy">
              <strong>{item.title}</strong>

              <small>{isCompleted ? "Completed ✓" : item.description}</small>
            </span>

            <span className="activity-arrow">→</span>
          </button>
        );
      })}
    </div>
  );
}

function LearningActivity({
  activity,
  topic,
  onComplete,
}: {
  activity: ActivityType;
  topic: NonNullable<
    (typeof subjectContent)[string]["units"][number]["topics"][number]
  >;
  onComplete: (activity: ActivityType, correct: boolean) => void;
}) {
  const [selectedAnswer, setSelectedAnswer] = useState<number | boolean | null>(
    null,
  );

  const [submitted, setSubmitted] = useState(false);

  const [flashcardIndex, setFlashcardIndex] = useState(0);

  const [flipped, setFlipped] = useState(false);

  const [knownCards, setKnownCards] = useState<Set<number>>(new Set());

  function reset() {
    setSelectedAnswer(null);
    setSubmitted(false);
    setFlipped(false);
  }

  function handleMultipleChoiceSubmit() {
    if (selectedAnswer === null || submitted) {
      return;
    }

    const correct = selectedAnswer === topic.multipleChoice.answer;

    setSubmitted(true);
    onComplete("multiple-choice", correct);
  }

  function handleTrueFalseSubmit() {
    if (selectedAnswer === null || submitted) {
      return;
    }

    const correct = selectedAnswer === topic.trueFalse.answer;

    setSubmitted(true);
    onComplete("true-false", correct);
  }

  function markFlashcardKnown() {
    if (knownCards.has(flashcardIndex)) {
      setFlipped(false);
      setFlashcardIndex((index) => (index + 1) % topic.flashcards.length);
      return;
    }

    const nextKnownCards = new Set(knownCards);
    nextKnownCards.add(flashcardIndex);

    setKnownCards(nextKnownCards);
    setFlipped(false);

    if (nextKnownCards.size === topic.flashcards.length) {
      onComplete("flashcards", true);
      return;
    }

    setFlashcardIndex((index) => (index + 1) % topic.flashcards.length);
  }

  if (activity === "multiple-choice") {
    const question = topic.multipleChoice;

    return (
      <div className="activity-workspace">
        <h3>{question.question}</h3>

        <div className="answer-options">
          {question.options.map((option, index) => {
            let className = "answer-option";

            if (selectedAnswer === index) {
              className += " is-selected";
            }

            if (submitted && index === question.answer) {
              className += " is-correct";
            }

            if (
              submitted &&
              selectedAnswer === index &&
              index !== question.answer
            ) {
              className += " is-incorrect";
            }

            return (
              <button
                key={option}
                type="button"
                className={className}
                onClick={() => {
                  if (!submitted) {
                    setSelectedAnswer(index);
                  }
                }}
                disabled={submitted}
              >
                <span className="answer-letter">
                  {String.fromCharCode(65 + index)}
                </span>

                <span>{option}</span>
              </button>
            );
          })}
        </div>

        <button
          className="activity-primary-button"
          type="button"
          disabled={selectedAnswer === null || submitted}
          onClick={handleMultipleChoiceSubmit}
        >
          Check answer
        </button>

        {submitted && (
          <div
            className={`activity-feedback ${
              selectedAnswer === question.answer ? "correct" : "incorrect"
            }`}
          >
            <strong>
              {selectedAnswer === question.answer ? "Correct!" : "Not quite."}
            </strong>

            <p>{question.explanation}</p>

            <button
              className="change-activity-button"
              type="button"
              onClick={reset}
            >
              Try again
            </button>
          </div>
        )}
      </div>
    );
  }

  if (activity === "true-false") {
    const question = topic.trueFalse;

    return (
      <div className="activity-workspace">
        <h3>{question.statement}</h3>

        <div className="true-false-options">
          {[true, false].map((value) => {
            let className = "answer-option";

            if (selectedAnswer === value) {
              className += " is-selected";
            }

            if (submitted && value === question.answer) {
              className += " is-correct";
            }

            if (
              submitted &&
              selectedAnswer === value &&
              value !== question.answer
            ) {
              className += " is-incorrect";
            }

            return (
              <button
                key={String(value)}
                type="button"
                className={className}
                onClick={() => {
                  if (!submitted) {
                    setSelectedAnswer(value);
                  }
                }}
                disabled={submitted}
              >
                {value ? "True" : "False"}
              </button>
            );
          })}
        </div>

        <button
          className="activity-primary-button"
          type="button"
          disabled={selectedAnswer === null || submitted}
          onClick={handleTrueFalseSubmit}
        >
          Check answer
        </button>

        {submitted && (
          <div
            className={`activity-feedback ${
              selectedAnswer === question.answer ? "correct" : "incorrect"
            }`}
          >
            <strong>
              {selectedAnswer === question.answer ? "Correct!" : "Not quite."}
            </strong>

            <p>{question.explanation}</p>

            <button
              className="change-activity-button"
              type="button"
              onClick={reset}
            >
              Try again
            </button>
          </div>
        )}
      </div>
    );
  }

  const cards = topic.flashcards;
  const card = cards[flashcardIndex];

  return (
    <div className="activity-workspace flashcard-workspace">
      <h3>Flashcards</h3>

      <p>
        {knownCards.size} of {cards.length} cards reviewed
      </p>

      <button
        className={`flashcard ${flipped ? "is-flipped" : ""}`}
        type="button"
        onClick={() => setFlipped((value) => !value)}
      >
        <span className="flashcard-front">
          <small>Question</small>
          <strong>{card.front}</strong>
          <em>Tap to reveal</em>
        </span>

        <span className="flashcard-back">
          <small>Answer</small>
          <strong>{card.back}</strong>
          <em>Tap to flip back</em>
        </span>
      </button>

      <div className="flashcard-actions">
        <button
          className="flashcard-action"
          type="button"
          onClick={() => {
            setFlipped(false);
            setFlashcardIndex(
              (index) => (index + cards.length - 1) % cards.length,
            );
          }}
        >
          ← Previous
        </button>

        <button
          className="flashcard-action flashcard-action-known"
          type="button"
          onClick={markFlashcardKnown}
        >
          {knownCards.has(flashcardIndex) ? "Reviewed ✓" : "I know this →"}
        </button>
      </div>
    </div>
  );
}

function StudySession() {
  const { subjectId, unitId, topicId } = useParams<{
    subjectId: string;
    unitId: string;
    topicId: string;
  }>();

  const [, setLocation] = useLocation();
  const { user } = useUser();
  const queryClient = useQueryClient();
  const createSession = useCreateStudySession({
    mutation: {
      onSuccess: () => {
        void queryClient.invalidateQueries({
          queryKey: getGetStudySessionsQueryKey(),
        });
      },
    },
  });

  const topic = subjectContent[subjectId ?? ""]?.units
    .find((unit) => unit.id === unitId)
    ?.topics.find((item) => item.id === topicId);

  const [activity, setActivity] = useState<ActivityType>("multiple-choice");

  const [messages, setMessages] = useState<Message[]>([]);

  const [question, setQuestion] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const [sessionError, setSessionError] = useState("");

  const [activityResults, setActivityResults] = useState<
    Record<ActivityType, ActivityResult>
  >({
    "multiple-choice": {
      completed: false,
      correct: null,
    },
    "true-false": {
      completed: false,
      correct: null,
    },
    flashcards: {
      completed: false,
      correct: null,
    },
  });

  if (!topic) {
    return <NotFound />;
  }

  const completedCount = Object.values(activityResults).filter(
    (result) => result.completed,
  ).length;

  function handleActivityComplete(
    completedActivity: ActivityType,
    correct: boolean,
  ) {
    setActivityResults((current) => {
      if (current[completedActivity].completed) {
        return current;
      }

      return {
        ...current,
        [completedActivity]: {
          completed: true,
          correct,
        },
      };
    });
  }

  function sendQuestion() {
    const trimmed = question.trim();

    if (!trimmed) {
      return;
    }

    setMessages((current) => [
      ...current,
      {
        role: "student",
        content: trimmed,
      },
      {
        role: "ai",
        content:
          "This is a demo response. The grounded study AI will answer using your uploaded study material here.",
      },
    ]);

    setQuestion("");
  }

  async function finishSession() {
    if (!user?.id || !subjectId || !unitId || !topicId) {
      setSessionError("Sign in again before saving this session.");
      return;
    }

    const summary: SessionSummaryData = {
      subjectId,
      unitId,
      topicId,
      activityResults,
      completedCount,
    };

    setSessionError("");
    setIsSaving(true);
    try {
      await createSession.mutateAsync({
        data: summary,
      });
      window.sessionStorage.setItem(
        `oserria-session-summary:${user.id}`,
        JSON.stringify(summary),
      );
      setLocation(
        `/subjects/${subjectId}/units/${unitId}/topics/${topicId}/session-summary`,
      );
    } catch {
      setSessionError("We couldn’t save this session. Please try again.");
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <main className="study-session-page">
      <div className="study-session-shell">
        <div className="session-topbar">
          <span className="session-label">Study Session</span>
        </div>

        <header className="study-session-header">
          <span className="dashboard-eyebrow">
            {getSubjectName(subjectId ?? "")} ·{" "}
            {getUnitName(subjectId ?? "", unitId ?? "")}
          </span>

          <h1>{topic.name}</h1>

          <p>
            Work through the material, then choose whatever practice or revision
            you need.
          </p>

          <div className="session-progress">
            <span>
              {completedCount === 0
                ? "Choose an activity to begin."
                : `${completedCount} ${
                    completedCount === 1 ? "activity" : "activities"
                  } completed.`}
            </span>
          </div>
        </header>

        <section className="session-card current-topic-card">
          <div className="session-card-heading">
            <div>
              <span className="dashboard-eyebrow">Study material</span>

              <h2>Learn the concept.</h2>
            </div>
          </div>

          <div className="material-content">
            <p>{topic.material}</p>
          </div>
        </section>

        <section className="session-card">
          <div className="session-card-heading">
            <div>
              <span className="dashboard-eyebrow">AI explanation</span>

              <h2>Understand it simply.</h2>
            </div>
          </div>

          <div className="material-content">
            <p>{topic.explanation}</p>
          </div>
        </section>

        <section className="session-card">
          <span className="dashboard-eyebrow">Practice</span>

          <h2>Choose an activity.</h2>

          <p>
            There is no required order. Pick the activity that suits what you
            want to practise right now.
          </p>

          <ActivitySelector
            selected={activity}
            onSelect={setActivity}
            completedActivities={
              new Set(
                Object.entries(activityResults)
                  .filter(([, result]) => result.completed)
                  .map(([type]) => type as ActivityType),
              )
            }
          />

          <LearningActivity
            key={activity}
            activity={activity}
            topic={topic}
            onComplete={handleActivityComplete}
          />

          {activityResults[activity].completed && (
            <div className="activity-complete">
              <span className="dashboard-eyebrow">Completed</span>

              <h2>
                {activity === "multiple-choice"
                  ? "Multiple choice completed."
                  : activity === "true-false"
                    ? "True or false completed."
                    : "Flashcards completed."}
              </h2>

              <p>
                You can choose another activity above, repeat this activity, or
                leave the session whenever you're ready.
              </p>
            </div>
          )}
        </section>

        <section className="session-card ai-session-card">
          <h2>Need help?</h2>

          <p>Ask a question about this topic and the AI can help explain it.</p>

          {messages.length > 0 && (
            <div className="conversation-messages">
              {messages.map((message, index) => (
                <div
                  key={`${message.role}-${index}`}
                  className="conversation-message"
                >
                  <span className="message-label">
                    {message.role === "student" ? "You" : "AI"}
                  </span>

                  <p>{message.content}</p>
                </div>
              ))}
            </div>
          )}

          <div className="session-ai-composer">
            <input
              value={question}
              onChange={(event) => setQuestion(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Enter") {
                  sendQuestion();
                }
              }}
              placeholder="Ask about this topic..."
            />

            <button type="button" onClick={sendQuestion}>
              Ask
            </button>
          </div>
        </section>

        <div className="session-exit-action">
          {sessionError && (
            <p className="profile-error" role="alert">
              {sessionError}
            </p>
          )}
          <button
            className="dashboard-outline-link"
            type="button"
            onClick={finishSession}
            disabled={isSaving}
          >
            {isSaving ? "Saving session…" : "Finish session →"}
          </button>
        </div>
      </div>
    </main>
  );
}

function SessionSummary() {
  const { subjectId, unitId, topicId } = useParams<{
    subjectId: string;
    unitId: string;
    topicId: string;
  }>();

  const [, setLocation] = useLocation();
  const { user } = useUser();

  const [summary, setSummary] = useState<SessionSummaryData | null>(null);

  useEffect(() => {
    if (typeof window === "undefined" || !user?.id) {
      setSummary(null);
      return;
    }

    const stored = window.sessionStorage.getItem(
      `oserria-session-summary:${user.id}`,
    );
    if (!stored) {
      setSummary(null);
      return;
    }

    try {
      setSummary(JSON.parse(stored) as SessionSummaryData);
    } catch {
      setSummary(null);
    }
  }, [user?.id, subjectId, unitId, topicId]);

  const topic = subjectContent[subjectId ?? ""]?.units
    .find((unit) => unit.id === unitId)
    ?.topics.find((item) => item.id === topicId);

  if (!topic) {
    return <NotFound />;
  }

  const currentSummary =
    summary &&
    summary.subjectId === subjectId &&
    summary.unitId === unitId &&
    summary.topicId === topicId
      ? summary
      : null;

  if (!currentSummary) {
    return (
      <main className="study-page">
        <section className="study-card study-home-card">
          <span className="dashboard-eyebrow">Study Session</span>

          <h1 className="study-title study-title-small">
            No summary
            <br />
            available.
          </h1>

          <p className="study-description">
            Start a study session to generate a session summary.
          </p>

          <div className="subjects">
            <button
              className="unit-button"
              type="button"
              onClick={() =>
                setLocation(
                  `/subjects/${subjectId}/units/${unitId}/topics/${topicId}`,
                )
              }
            >
              <span>Back to topic</span>
              <small>Return →</small>
            </button>
          </div>
        </section>
      </main>
    );
  }

  const practiceResults = [
    currentSummary.activityResults["multiple-choice"],
    currentSummary.activityResults["true-false"],
  ].filter((result) => result.completed);

  const practiceCorrect = practiceResults.filter(
    (result) => result.correct === true,
  ).length;

  const practiceAccuracy =
    practiceResults.length > 0
      ? Math.round((practiceCorrect / practiceResults.length) * 100)
      : null;

  const multipleChoiceCompleted =
    currentSummary.activityResults["multiple-choice"].completed;

  const trueFalseCompleted =
    currentSummary.activityResults["true-false"].completed;

  const flashcardsCompleted =
    currentSummary.activityResults.flashcards.completed;

  return (
    <main className="study-page">
      <section className="study-card study-home-card">
        <span className="dashboard-eyebrow">Session complete</span>

        <h1 className="study-title study-title-small">
          Well done.
          <br />
          You studied.
        </h1>

        <p className="study-description">
          You finished your study session for <strong>{topic.name}</strong>.
        </p>

        <div className="dashboard-metrics">
          <div className="dashboard-metric">
            <span>Activities completed</span>
            <strong>{currentSummary.completedCount}</strong>
          </div>

          <div className="dashboard-metric">
            <span>Practice accuracy</span>
            <strong>
              {practiceAccuracy === null ? "—" : `${practiceAccuracy}%`}
            </strong>
          </div>

          <div className="dashboard-metric">
            <span>Flashcards</span>
            <strong>{flashcardsCompleted ? "Done" : "—"}</strong>
          </div>
        </div>

        <div className="progress-placeholder">
          <div className="progress-placeholder-row">
            <span>Multiple choice</span>
            <strong>
              {multipleChoiceCompleted ? "Completed ✓" : "Not attempted"}
            </strong>
          </div>

          <div className="progress-placeholder-row">
            <span>True or false</span>
            <strong>
              {trueFalseCompleted ? "Completed ✓" : "Not attempted"}
            </strong>
          </div>

          <div className="progress-placeholder-row">
            <span>Flashcards</span>
            <strong>
              {flashcardsCompleted ? "Completed ✓" : "Not attempted"}
            </strong>
          </div>
        </div>

        <div className="progress-placeholder">
          <span className="dashboard-eyebrow">What you covered</span>

          <p className="study-description">{topic.material}</p>

          <p className="study-description">{topic.explanation}</p>
        </div>

        <div className="subjects">
          <button
            className="unit-button"
            type="button"
            onClick={() =>
              setLocation(
                `/subjects/${subjectId}/units/${unitId}/topics/${topicId}`,
              )
            }
          >
            <span>Back to topic</span>
            <small>Review the topic →</small>
          </button>

          <button
            className="unit-button"
            type="button"
            onClick={() =>
              setLocation(`/subjects/${subjectId}/units/${unitId}`)
            }
          >
            <span>Study another topic</span>
            <small>Choose another topic →</small>
          </button>
        </div>
      </section>
    </main>
  );
}

function AskAI() {
  const [messages, setMessages] = useState<Message[]>([]);

  const [question, setQuestion] = useState("");

  function sendQuestion() {
    const trimmed = question.trim();

    if (!trimmed) {
      return;
    }

    setMessages((current) => [
      ...current,
      {
        role: "student",
        content: trimmed,
      },
      {
        role: "ai",
        content:
          "This is a demo response. Once the AI layer is connected, I’ll answer using the student’s authorised study material.",
      },
    ]);

    setQuestion("");
  }

  return (
    <main className="study-page ask-ai-page">
      <section className="ask-ai-card">
        <header className="ask-ai-header">
          <span className="dashboard-eyebrow">Study Assistant</span>

          <h1 className="study-title">
            Ask
            <br />
            anything.
          </h1>

          <p className="study-description ask-ai-description">
            Ask questions across your study material and get explanations,
            examples and revision help.
          </p>
        </header>

        <div className="ask-ai-chat">
          {messages.length === 0 ? (
            <div className="ask-ai-empty-state">
              <div className="ask-ai-empty-mark">AI</div>

              <h2>Your study assistant is ready.</h2>

              <p>
                Ask about a concept, explain something differently, or test your
                understanding.
              </p>
            </div>
          ) : (
            <div className="ask-ai-messages">
              {messages.map((message, index) => (
                <div
                  key={`${message.role}-${index}`}
                  className={`ask-ai-message ${
                    message.role === "student" ? "is-student" : "is-ai"
                  }`}
                >
                  <span className="ask-ai-message-label">
                    {message.role === "student" ? "You" : "AI"}
                  </span>

                  <p>{message.content}</p>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="ask-ai-composer">
          <textarea
            value={question}
            onChange={(event) => setQuestion(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter" && !event.shiftKey) {
                event.preventDefault();
                sendQuestion();
              }
            }}
            placeholder="Ask a study question..."
          />

          <button
            type="button"
            disabled={!question.trim()}
            onClick={sendQuestion}
          >
            Send
          </button>
        </div>

        <p className="ask-ai-disclaimer">
          AI answers will be grounded in the study material available to you.
        </p>
      </section>
    </main>
  );
}

function MySubjects() {
  const [, setLocation] = useLocation();
  const subjectsQuery = useGetSubjects();
  const userSubjects = subjectsQuery.data ?? [];

  const allSubjects = [
    ...subjects.map((subject) => ({
      ...subject,
      isCustom: false,
    })),
    ...userSubjects.map((subject) => ({
      id: subject.id,
      name: subject.name,
      shortName: subject.name,
      isCustom: true,
      code: subject.code,
    })),
  ];

  if (subjectsQuery.isPending) {
    return (
      <main className="study-page">
        <section className="study-card" role="status">
          Loading your subjects…
        </section>
      </main>
    );
  }

  if (subjectsQuery.isError) {
    return (
      <main className="study-page">
        <section className="study-card" role="alert">
          <p>We couldn’t load your subjects.</p>
          <button
            className="dashboard-outline-link"
            type="button"
            onClick={() => void subjectsQuery.refetch()}
          >
            Try again
          </button>
        </section>
      </main>
    );
  }

  return (
    <main className="study-page">
      <section className="study-card study-home-card">
        <span className="dashboard-eyebrow">My Subjects</span>

        <h1 className="study-title study-title-small">
          Your
          <br />
          subjects.
        </h1>

        <p className="study-description">
          Choose a subject to view its units and topics, or add your own subject
          and study material.
        </p>

        <div className="subjects">
          {allSubjects.map((subject) => (
            <button
              key={subject.id}
              className="unit-button"
              type="button"
              onClick={() =>
                setLocation(
                  subject.isCustom
                    ? `/subjects/${subject.id}/materials`
                    : `/subjects/${subject.id}`,
                )
              }
            >
              <span>{subject.name}</span>

              <small>
                {subject.isCustom
                  ? subject.code
                    ? `${subject.code} · Manage materials →`
                    : "Manage materials →"
                  : "View subject →"}
              </small>
            </button>
          ))}

          <button
            className="unit-button"
            type="button"
            onClick={() => setLocation("/add-subject")}
          >
            <span>+ Add a subject</span>
            <small>Build your study space →</small>
          </button>
        </div>
      </section>
    </main>
  );
}

function AddSubject() {
  const [, setLocation] = useLocation();
  const queryClient = useQueryClient();
  const [subjectName, setSubjectName] = useState("");
  const [subjectCode, setSubjectCode] = useState("");
  const createSubject = useCreateSubject({
    mutation: {
      onSuccess: async (subject) => {
        await queryClient.invalidateQueries({
          queryKey: getGetSubjectsQueryKey(),
        });
        setLocation(`/subjects/${subject.id}/upload`);
      },
    },
  });

  function continueToUpload(event: React.SubmitEvent<HTMLFormElement>) {
    event.preventDefault();

    const trimmedName = subjectName.trim();
    const trimmedCode = subjectCode.trim();

    if (!trimmedName) {
      return;
    }

    createSubject.mutate({
      data: { name: trimmedName, code: trimmedCode },
    });
  }

  return (
    <main className="study-page">
      <section className="study-card study-home-card">
        <span className="dashboard-eyebrow">New subject</span>

        <h1 className="study-title study-title-small">
          Add your
          <br />
          subject.
        </h1>

        <p className="study-description">
          Create a study space for a subject, then add the material you want
          Oserria to work with.
        </p>

        <form className="auth-form" onSubmit={continueToUpload}>
          <label htmlFor="subject-name">
            Subject name
            <input
              id="subject-name"
              type="text"
              value={subjectName}
              onChange={(event) => setSubjectName(event.target.value)}
              placeholder="e.g. Advanced Programming"
              autoComplete="off"
            />
          </label>

          <label htmlFor="subject-code">
            Module code{" "}
            <span
              style={{
                fontWeight: 500,
                opacity: 0.6,
              }}
            >
              (optional)
            </span>
            <input
              id="subject-code"
              type="text"
              value={subjectCode}
              onChange={(event) => setSubjectCode(event.target.value)}
              placeholder="e.g. APC"
              autoComplete="off"
            />
          </label>

          <button
            className="auth-primary-button"
            type="submit"
            disabled={!subjectName.trim() || createSubject.isPending}
          >
            {createSubject.isPending
              ? "Creating subject…"
              : "Continue to materials →"}
          </button>
          {createSubject.isError && (
            <p className="profile-error" role="alert">
              We couldn’t create this subject. Please try again.
            </p>
          )}
        </form>
      </section>
    </main>
  );
}

function UploadMaterials() {
  const { subjectId } = useParams<{ subjectId: string }>();
  const [, setLocation] = useLocation();
  const subjectsQuery = useGetSubjects();
  const subject = subjectsQuery.data?.find((item) => item.id === subjectId);
  const subjectName = subject?.name ?? "Subject";
  const subjectCode = subject?.code ?? "";
  const queryClient = useQueryClient();
  const requestUploadUrl = useRequestUploadUrl();
  const createMaterial = useCreateSubjectMaterial();

  const [files, setFiles] = useState<UploadedStudyFile[]>([]);
  const [isDragging, setIsDragging] = useState(false);
  const [previewFile, setPreviewFile] = useState<UploadedStudyFile | null>(
    null,
  );
  const [previewText, setPreviewText] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const [uploadError, setUploadError] = useState("");

  const acceptedTypes = [".pdf", ".doc", ".docx", ".ppt", ".pptx", ".txt"];

  function addFiles(selectedFiles: FileList | File[]) {
    const incoming = Array.from(selectedFiles);
    const validFiles = incoming.filter((file) => {
      const extension = `.${file.name.split(".").pop()?.toLowerCase() ?? ""}`;
      return acceptedTypes.includes(extension);
    });
    const unsupported = incoming.length - validFiles.length;
    const tooLarge = incoming.some((file) => file.size > 25 * 1024 * 1024);
    if (unsupported > 0) {
      setUploadError("Only PDF, DOC, DOCX, PPT, PPTX, and TXT files are supported.");
    } else if (tooLarge) {
      setUploadError("Each file must be 25 MB or smaller.");
    } else {
      setUploadError("");
    }

    const newFiles = validFiles
      .filter((file) => file.size > 0 && file.size <= 25 * 1024 * 1024)
      .map((file) => ({
        id: `${file.name}-${file.size}-${file.lastModified}`,
        name: file.name,
        size: file.size,
        type: file.type || "application/octet-stream",
        file,
      }));

    setFiles((current) => {
      const existingNames = new Set(current.map((file) => file.name));

      const uniqueNewFiles = newFiles.filter(
        (file) => !existingNames.has(file.name),
      );

      return [...current, ...uniqueNewFiles];
    });
  }

  function removeFile(id: string) {
    setFiles((current) => current.filter((file) => file.id !== id));
  }

  function formatFileSize(bytes: number) {
    if (bytes < 1024 * 1024) {
      return `${Math.max(1, Math.round(bytes / 1024))} KB`;
    }

    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  }

  async function finishSetup() {
    if (!subjectId || !subject) {
      setUploadError("This subject could not be found.");
      return;
    }

    if (files.length === 0) {
      setLocation(`/subjects/${subjectId}/materials`);
      return;
    }

    setUploadError("");
    setIsSaving(true);
    try {
      for (const queuedFile of files) {
        if (!queuedFile.file) continue;
        const contentType =
          queuedFile.file.type || "application/octet-stream";
        const { uploadURL, objectPath } =
          await requestUploadUrl.mutateAsync({
            data: {
              subjectId,
              name: queuedFile.name,
              size: queuedFile.size,
              contentType,
            },
          });
        const uploadResponse = await fetch(uploadURL, {
          method: "PUT",
          headers: { "Content-Type": contentType },
          body: queuedFile.file,
        });
        if (!uploadResponse.ok) {
          throw new Error(`Upload failed for ${queuedFile.name}.`);
        }

        await createMaterial.mutateAsync({
          subjectId,
          data: {
            name: queuedFile.name,
            size: queuedFile.size,
            contentType,
            objectPath,
          },
        });
        setFiles((current) =>
          current.filter((item) => item.id !== queuedFile.id),
        );
      }

      await queryClient.invalidateQueries({
        queryKey: getGetSubjectMaterialsQueryKey(subjectId),
      });
      setLocation(`/subjects/${subjectId}/materials`);
    } catch (error) {
      setUploadError(
        error instanceof Error
          ? error.message
          : "The materials could not be uploaded. Please try again.",
      );
    } finally {
      setIsSaving(false);
    }
  }

  if (subjectsQuery.isPending) {
    return (
      <main className="study-page">
        <section className="study-card" role="status">
          Loading subject…
        </section>
      </main>
    );
  }

  if (subjectsQuery.isError) {
    return (
      <main className="study-page">
        <section className="study-card" role="alert">
          <p>We couldn’t load this subject.</p>
          <button
            className="dashboard-outline-link"
            type="button"
            onClick={() => void subjectsQuery.refetch()}
          >
            Try again
          </button>
        </section>
      </main>
    );
  }

  if (!subject) return <NotFound />;

  return (
    <main className="study-page">
      <section className="study-card study-home-card">
        <span className="dashboard-eyebrow">Study materials</span>

        <h1 className="study-title study-title-small">
          Add your
          <br />
          materials.
        </h1>

        <p className="study-description">
          Upload your module guide, textbook, notes or other study material.
          Oserria will use these materials to build your study experience.
        </p>

        <div className="topic-start-copy">
          <span className="dashboard-eyebrow">{subjectName}</span>

          <p>
            {subjectCode
              ? `${subjectCode} · Your files will stay connected to this subject.`
              : "Your files will stay connected to this subject."}
          </p>
        </div>

        <label
          htmlFor="study-material-upload"
          className={`unit-button ${isDragging ? "is-selected" : ""}`}
          style={{
            minHeight: "8rem",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            textAlign: "center",
            cursor: "pointer",
          }}
          onDragOver={(event) => {
            event.preventDefault();
            setIsDragging(true);
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={(event) => {
            event.preventDefault();
            setIsDragging(false);
            addFiles(event.dataTransfer.files);
          }}
        >
          <span style={{ fontSize: "1rem" }}>
            Drop files here or choose files
          </span>

          <small>PDF, Word, PowerPoint or text files</small>

          <input
            id="study-material-upload"
            type="file"
            multiple
            accept={acceptedTypes.join(",")}
            onChange={(event) => {
              if (event.target.files) {
                addFiles(event.target.files);
                event.target.value = "";
              }
            }}
            style={{ display: "none" }}
          />
        </label>

        {files.length > 0 && (
          <div className="progress-placeholder">
            <div className="progress-placeholder-row">
              <span>Uploaded materials</span>
              <strong>{files.length}</strong>
            </div>

            {files.map((file) => (
              <div
                key={file.id}
                className="progress-placeholder-row"
                style={{ alignItems: "center" }}
              >
                <span
                  style={{
                    minWidth: 0,
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                  }}
                >
                  {file.name}

                  <small
                    style={{
                      display: "block",
                      marginTop: "0.15rem",
                    }}
                  >
                    {formatFileSize(file.size)}
                  </small>
                </span>

                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "0.75rem",
                  }}
                >
                  <button
                    type="button"
                    className="dashboard-text-link"
                    onClick={async () => {
                      setPreviewFile(file);

                      if (
                        file.file &&
                        (file.type === "text/plain" ||
                          /\.txt$/i.test(file.name))
                      ) {
                        const text = await file.file.text();
                        setPreviewText(text);
                      } else {
                        setPreviewText("");
                      }
                    }}
                  >
                    Open
                  </button>

                  <button
                    type="button"
                    className="dashboard-text-link"
                    onClick={() => removeFile(file.id)}
                  >
                    Remove
                  </button>
                </div>
              </div>
            ))}
            {previewFile && (
              <div
                role="dialog"
                aria-modal="true"
                aria-label={`Preview ${previewFile.name}`}
                style={{
                  position: "fixed",
                  inset: 0,
                  zIndex: 1000,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  padding: "2rem",
                  background: "rgba(10, 18, 32, 0.58)",
                  backdropFilter: "blur(8px)",
                  WebkitBackdropFilter: "blur(8px)",
                }}
                onClick={() => setPreviewFile(null)}
              >
                <div
                  style={{
                    width: "min(100%, 1100px)",
                    height: "min(90vh, 850px)",
                    background: "#f7f2e9",
                    borderRadius: "1.25rem",
                    overflow: "hidden",
                    boxShadow: "0 24px 80px rgba(0, 0, 0, 0.28)",
                    display: "flex",
                    flexDirection: "column",
                  }}
                  onClick={(event) => event.stopPropagation()}
                >
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      padding: "1rem 1.25rem",
                      borderBottom: "1px solid rgba(20, 31, 48, 0.1)",
                    }}
                  >
                    <div
                      style={{
                        minWidth: 0,
                        overflow: "hidden",
                      }}
                    >
                      <strong
                        style={{
                          display: "block",
                          overflow: "hidden",
                          textOverflow: "ellipsis",
                          whiteSpace: "nowrap",
                        }}
                      >
                        {previewFile.name}
                      </strong>

                      <small>{formatFileSize(previewFile.size)}</small>
                    </div>

                    <button
                      type="button"
                      onClick={() => setPreviewFile(null)}
                      aria-label="Close preview"
                      style={{
                        border: 0,
                        background: "transparent",
                        fontSize: "1.5rem",
                        cursor: "pointer",
                        lineHeight: 1,
                      }}
                    >
                      ×
                    </button>
                  </div>

                  <div
                    style={{
                      flex: 1,
                      minHeight: 0,
                      padding: "1rem",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      background: "#e9e3d8",
                    }}
                  >
                    {previewFile.file ? (
                      /\.(pdf)$/i.test(previewFile.name) ||
                      previewFile.type === "application/pdf" ? (
                        <iframe
                          title={previewFile.name}
                          src={URL.createObjectURL(previewFile.file)}
                          style={{
                            width: "100%",
                            height: "100%",
                            border: 0,
                            borderRadius: "0.75rem",
                            background: "#fff",
                          }}
                        />
                      ) : previewFile.type.startsWith("image/") ||
                        /\.(jpg|jpeg|png|gif|webp|bmp)$/i.test(
                          previewFile.name,
                        ) ? (
                        <img
                          src={URL.createObjectURL(previewFile.file)}
                          alt={previewFile.name}
                          style={{
                            maxWidth: "100%",
                            maxHeight: "100%",
                            objectFit: "contain",
                            borderRadius: "0.75rem",
                          }}
                        />
                      ) : previewFile.type === "text/plain" ||
                        /\.txt$/i.test(previewFile.name) ? (
                        <div
                          style={{
                            width: "100%",
                            height: "100%",
                            overflow: "auto",
                            padding: "1.5rem",
                            background: "#fff",
                            borderRadius: "0.75rem",
                            whiteSpace: "pre-wrap",
                            textAlign: "left",
                            fontFamily: "inherit",
                            lineHeight: 1.6,
                          }}
                        >
                          {previewText}
                        </div>
                      ) : (
                        <p>This file type cannot be previewed here yet.</p>
                      )
                    ) : (
                      <p>
                        This file is no longer available in the current session.
                      </p>
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {uploadError && (
          <p className="profile-error" role="alert">
            {uploadError}
          </p>
        )}

        <div className="subjects">
          <button
            className="unit-button"
            type="button"
            onClick={finishSetup}
            disabled={isSaving}
          >
            <span>
              {isSaving
                ? "Uploading…"
                : files.length > 0
                  ? "Upload materials"
                  : "Skip for now"}
            </span>

            <small>
              {files.length > 0
                ? `${files.length} ${
                    files.length === 1 ? "file" : "files"
                  } added →`
                : "You can add materials later →"}
            </small>
          </button>

          <button
            className="dashboard-outline-link"
            type="button"
            onClick={() => setLocation("/add-subject")}
          >
            ← Change subject
          </button>
        </div>
      </section>
    </main>
  );
}

function CustomSubjectMaterials() {
  const { subjectId } = useParams<{
    subjectId: string;
  }>();
  const [, setLocation] = useLocation();
  const subjectsQuery = useGetSubjects();
  const materialsQuery = useGetSubjectMaterials(subjectId ?? "", {
    query: { enabled: Boolean(subjectId) },
  });
  const [isEditing, setIsEditing] = useState(false);
  const [subjectName, setSubjectName] = useState("");
  const [subjectCode, setSubjectCode] = useState("");
  const currentSubject = subjectsQuery.data?.find(
    (item) => item.id === subjectId,
  );
  const materials = materialsQuery.data ?? [];
  const updateSubject = useUpdateSubject({
    mutation: {
      onSuccess: () => {
        setIsEditing(false);
        void subjectsQuery.refetch();
      },
    },
  });
  const deleteSubject = useDeleteSubject({
    mutation: {
      onSuccess: () => setLocation("/subjects"),
    },
  });
  const deleteMaterial = useDeleteSubjectMaterial({
    mutation: {
      onSuccess: () => void materialsQuery.refetch(),
    },
  });

  useEffect(() => {
    if (currentSubject) {
      setSubjectName(currentSubject.name);
      setSubjectCode(currentSubject.code);
    }
  }, [currentSubject?.id, currentSubject?.name, currentSubject?.code]);

  if (subjectsQuery.isPending || materialsQuery.isPending) {
    return (
      <main className="study-page">
        <section className="study-card" role="status">
          Loading subject materials…
        </section>
      </main>
    );
  }

  if (subjectsQuery.isError || materialsQuery.isError) {
    return (
      <main className="study-page">
        <section className="study-card" role="alert">
          <p>We couldn’t load this subject’s materials.</p>
          <button
            className="dashboard-outline-link"
            type="button"
            onClick={() => {
              void subjectsQuery.refetch();
              void materialsQuery.refetch();
            }}
          >
            Try again
          </button>
        </section>
      </main>
    );
  }

  if (!currentSubject) return <NotFound />;
  const activeSubject = currentSubject;

  function saveSubject(event: React.SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    updateSubject.mutate({
      subjectId: activeSubject.id,
      data: { name: subjectName.trim(), code: subjectCode.trim() },
    });
  }

  function removeSubject() {
    if (
      !window.confirm(
        `Delete “${activeSubject.name}” and all of its uploaded study materials? This cannot be undone.`,
      )
    ) {
      return;
    }
    deleteSubject.mutate({ subjectId: activeSubject.id });
  }

  function removeMaterial(materialId: string, name: string) {
    if (!window.confirm(`Delete “${name}” from this subject?`)) return;
    deleteMaterial.mutate({
      subjectId: activeSubject.id,
      materialId,
    });
  }

  function formatFileSize(bytes: number) {
    if (bytes < 1024 * 1024) {
      return `${Math.max(1, Math.round(bytes / 1024))} KB`;
    }

    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  }

  return (
    <main className="study-page">
      <section className="study-card study-home-card">
        <span className="dashboard-eyebrow">My Subject</span>

        <h1 className="study-title study-title-small">{currentSubject.name}</h1>

        <p className="study-description">
          {currentSubject.code
            ? `${currentSubject.code} · Manage the study material connected to this subject.`
            : "Manage the study material connected to this subject."}
        </p>

        {isEditing ? (
          <form
            className="auth-form profile-form"
            onSubmit={saveSubject}
          >
            <label htmlFor="edit-subject-name">
              Subject name
              <input
                id="edit-subject-name"
                value={subjectName}
                maxLength={120}
                onChange={(event) => setSubjectName(event.target.value)}
                required
              />
            </label>
            <label htmlFor="edit-subject-code">
              Module code
              <input
                id="edit-subject-code"
                value={subjectCode}
                maxLength={40}
                onChange={(event) => setSubjectCode(event.target.value)}
              />
            </label>
            <div className="profile-actions">
              <button
                className="auth-primary-button"
                type="submit"
                disabled={updateSubject.isPending || !subjectName.trim()}
              >
                {updateSubject.isPending ? "Saving…" : "Save subject"}
              </button>
              <button
                className="dashboard-outline-link"
                type="button"
                onClick={() => setIsEditing(false)}
              >
                Cancel
              </button>
            </div>
            {updateSubject.isError && (
              <p className="profile-error" role="alert">
                We couldn’t save the subject details.
              </p>
            )}
          </form>
        ) : (
          <div className="progress-placeholder">
            <div className="progress-placeholder-row">
              <span>Materials</span>
              <strong>{materials.length}</strong>
            </div>

            {materials.length === 0 ? (
              <div className="dashboard-small-empty">
                <span className="dashboard-empty-dot" />
                <p>
                  No materials have been added yet. Add your module guide,
                  notes or other study files to get started.
                </p>
              </div>
            ) : (
              materials.map((material) => (
                <div
                  key={material.id}
                  className="progress-placeholder-row"
                  style={{ alignItems: "center", gap: "0.75rem" }}
                >
                  <span
                    style={{
                      minWidth: 0,
                      overflow: "hidden",
                      textOverflow: "ellipsis",
                    }}
                  >
                    {material.name}
                    <small
                      style={{
                        display: "block",
                        marginTop: "0.15rem",
                      }}
                    >
                      {formatFileSize(material.size)}
                    </small>
                  </span>
                  <div className="material-actions">
                    <a
                      className="dashboard-text-link"
                      href={`/api/storage${material.objectPath}`}
                      target="_blank"
                      rel="noreferrer"
                    >
                      Open
                    </a>
                    <button
                      className="dashboard-text-link"
                      type="button"
                      onClick={() =>
                        removeMaterial(material.id, material.name)
                      }
                      disabled={deleteMaterial.isPending}
                    >
                      Remove
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        <div className="subjects">
          <button
            className="unit-button"
            type="button"
            onClick={() =>
              setLocation(`/subjects/${currentSubject.id}/upload`)
            }
          >
            <span>
              {materials.length > 0
                ? "Add more materials"
                : "Add materials"}
            </span>

            <small>Upload more study files →</small>
          </button>

          <button
            className="dashboard-outline-link"
            type="button"
            onClick={() => setIsEditing(true)}
          >
            Edit subject
          </button>

          <button
            className="dashboard-outline-link"
            type="button"
            onClick={removeSubject}
            disabled={deleteSubject.isPending}
          >
            {deleteSubject.isPending ? "Deleting…" : "Delete subject"}
          </button>
        </div>
        {(deleteSubject.isError || deleteMaterial.isError) && (
          <p className="profile-error" role="alert">
            The change could not be completed. Please try again.
          </p>
        )}
      </section>
    </main>
  );
}

function StudyPlanner() {
  return (
    <main className="study-page">
      <section className="study-card">
        <span className="dashboard-eyebrow">Study Planner</span>

        <h1 className="study-title study-title-small">
          Plan your
          <br />
          week.
        </h1>

        <p className="study-description">
          Your personalised study planner will appear here.
        </p>
      </section>
    </main>
  );
}

function Progress() {
  return (
    <main className="study-page">
      <section className="study-card study-home-card">
        <span className="dashboard-eyebrow">Progress</span>

        <h1 className="study-title study-title-small">
          See how
          <br />
          you're doing.
        </h1>

        <p className="study-description">
          Complete study sessions to start building your progress history.
        </p>

        <div className="progress-placeholder">
          <div className="progress-placeholder-row">
            <span>Topics completed</span>
            <strong>0</strong>
          </div>

          <div className="progress-placeholder-row">
            <span>Practice accuracy</span>
            <strong>—</strong>
          </div>

          <div className="progress-placeholder-row">
            <span>Study streak</span>
            <strong>0 days</strong>
          </div>
        </div>
      </section>
    </main>
  );
}

function ConversationHistory() {
  const [location, setLocation] = useLocation();

  const [messages] = useState<Message[]>([
    {
      role: "student",
      content: "What is GAAP?",
    },
    {
      role: "ai",
      content:
        "GAAP stands for Generally Accepted Accounting Principles. It provides a framework for preparing financial information.",
    },
  ]);

  if (location === "/conversation-history/view") {
    return (
      <div className="conversation-overlay">
        <section className="conversation-view">
          <button
            className="conversation-close"
            type="button"
            onClick={() => setLocation("/conversation-history")}
            aria-label="Close conversation"
          >
            ×
          </button>

          <span className="dashboard-eyebrow">AI History</span>

          <h1 className="study-title study-title-small">
            Previous
            <br />
            conversation.
          </h1>

          <p className="conversation-context">Financial Reporting · GAAP</p>

          <div className="conversation-panel">
            <div className="conversation-messages">
              {messages.map((message, index) => (
                <div
                  key={`${message.role}-${index}`}
                  className={`conversation-message ${
                    message.role === "student"
                      ? "student-message"
                      : "ai-message"
                  }`}
                >
                  <span className="message-label">
                    {message.role === "student" ? "You" : "AI"}
                  </span>

                  <p>{message.content}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      </div>
    );
  }

  return (
    <main className="study-page">
      <section className="study-card study-home-card">
        <span className="dashboard-eyebrow">AI History</span>

        <h1 className="study-title study-title-small">
          Your
          <br />
          conversations.
        </h1>

        <p className="study-description">
          Previous AI conversations will be saved here.
        </p>

        <div className="subjects">
          <button
            className="unit-button"
            type="button"
            onClick={() => setLocation("/conversation-history/view")}
          >
            <span>GAAP question</span>

            <small>Financial Reporting · Open conversation →</small>
          </button>
        </div>
      </section>
    </main>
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
    return <SignInPage />;
  }

  if (location === "/sign-up" || location.startsWith("/sign-up/")) {
    return <SignUpPage />;
  }

  return (
    <RequireSignedIn>
      <AppShell>
        <Switch>
          <Route path="/dashboard" component={Dashboard} />

          <Route path="/study" component={StudyHome} />

          <Route path="/ask-ai" component={AskAI} />

          <Route path="/progress" component={Progress} />

          <Route path="/conversation-history" component={ConversationHistory} />

          <Route
            path="/conversation-history/view"
            component={ConversationHistory}
          />

          <Route path="/subjects" component={MySubjects} />

          <Route path="/profile" component={ProfilePage} />

          <Route path="/add-subject" component={AddSubject} />

          <Route
            path="/subjects/:subjectId/upload"
            component={UploadMaterials}
          />

          <Route
            path="/subjects/:subjectId/materials"
            component={CustomSubjectMaterials}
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
            path="/subjects/:subjectId/units/:unitId/topics/:topicId"
            component={Topic}
          />

          <Route
            path="/subjects/:subjectId/units/:unitId/topics/:topicId/activity"
            component={StudySession}
          />

          <Route path="/study-planner" component={StudyPlanner} />

          <Route component={NotFound} />
        </Switch>
      </AppShell>
    </RequireSignedIn>
  );
}

function ClerkQueryClientCacheInvalidator() {
  const { isLoaded, user } = useUser();
  const queryClient = useQueryClient();
  const previousUserId = useRef<string | null | undefined>(undefined);

  useEffect(() => {
    if (!isLoaded) return;

    const currentUserId = user?.id ?? null;
    if (previousUserId.current !== currentUserId) {
      queryClient.clear();
      previousUserId.current = currentUserId;
    }
  }, [isLoaded, queryClient, user?.id]);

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
  return (
    <WouterRouter base={clerkBasePath}>
      <QueryClientProvider client={queryClient}>
        <TooltipProvider>
          <Toaster />
          <ClerkProviderWithRouter>
            <ClerkQueryClientCacheInvalidator />
          <RoutedErrorBoundary />
          </ClerkProviderWithRouter>
        </TooltipProvider>
      </QueryClientProvider>
    </WouterRouter>
  );
}
