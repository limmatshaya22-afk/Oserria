import type { ReactNode } from "react";
import {
  ClerkProvider,
  SignIn,
  SignUp,
  useAuth,
} from "@clerk/react";
import { publishableKeyFromHost } from "@clerk/react/internal";
import { shadcn } from "@clerk/themes";
import { Redirect, useLocation } from "wouter";
import { LandingPage } from "@/pages/landing";
import { ThemePreferenceSync } from "@/components/theme-preference-sync";

export const clerkBasePath = import.meta.env.BASE_URL.replace(/\/$/, "");

const clerkPublishableKey = publishableKeyFromHost(
  window.location.hostname,
  import.meta.env.VITE_CLERK_PUBLISHABLE_KEY,
);

const clerkProxyUrl = import.meta.env.VITE_CLERK_PROXY_URL;

if (!clerkPublishableKey) {
  throw new Error("Missing VITE_CLERK_PUBLISHABLE_KEY.");
}

const clerkAppearance = {
  theme: shadcn,
  variables: {
    colorPrimary: "#202532",
    colorForeground: "#202532",
    colorMutedForeground: "#737782",
    colorDanger: "#b42318",
    colorBackground: "#fcfbf7",
    colorInput: "#fffefa",
    colorInputForeground: "#202532",
    colorNeutral: "#202532",
    fontFamily: '"DM Sans", sans-serif',
    borderRadius: "0.85rem",
  },
  elements: {
    rootBox: {
      width: "100%",
      display: "flex",
      justifyContent: "center",
    },
    cardBox: {
      width: "min(100%, 440px)",
      overflow: "hidden",
      borderRadius: "1.25rem",
      backgroundColor: "#fcfbf7",
    },
    card: {
      border: "0",
      borderRadius: "0",
      backgroundColor: "transparent",
      boxShadow: "none",
    },
    footer: {
      border: "0",
      backgroundColor: "transparent",
      boxShadow: "none",
    },
    headerTitle: {
      color: "#202532",
      fontFamily: '"Instrument Serif", serif',
      fontSize: "2rem",
      fontWeight: "400",
    },
    headerSubtitle: {
      color: "#737782",
    },
    formFieldLabel: {
      color: "#202532",
    },
    footerActionText: {
      color: "#737782",
    },
    footerActionLink: {
      color: "#202532",
    },
  },
};

function stripBase(path: string): string {
  return clerkBasePath && path.startsWith(clerkBasePath)
    ? path.slice(clerkBasePath.length) || "/"
    : path;
}

export function ClerkProviderWithRouter({
  children,
}: {
  children: ReactNode;
}) {
  const [, setLocation] = useLocation();

  return (
    <ClerkProvider
      publishableKey={clerkPublishableKey}
      proxyUrl={clerkProxyUrl}
      appearance={clerkAppearance}
      signInUrl={`${clerkBasePath}/sign-in`}
      signUpUrl={`${clerkBasePath}/sign-up`}
      localization={{
        signIn: {
          start: {
            title: "Welcome back",
            subtitle: "Sign in to continue learning with Oserria.",
          },
        },
        signUp: {
          start: {
            title: "Create your account",
            subtitle: "Build your personal study space.",
          },
        },
      }}
      routerPush={(to) => setLocation(stripBase(to))}
      routerReplace={(to) => setLocation(stripBase(to), { replace: true })}
    >
      <ThemePreferenceSync />
      {children}
    </ClerkProvider>
  );
}

export function SignInPage() {
  return (
    <main className="clerk-auth-page">
      <SignIn
        routing="path"
        path={`${clerkBasePath}/sign-in`}
        signUpUrl={`${clerkBasePath}/sign-up`}
      />
    </main>
  );
}

export function SignUpPage() {
  return (
    <main className="clerk-auth-page">
      <SignUp
        routing="path"
        path={`${clerkBasePath}/sign-up`}
        signInUrl={`${clerkBasePath}/sign-in`}
      />
    </main>
  );
}

export function AuthLoading() {
  return (
    <main className="clerk-auth-page">
      <section className="study-card clerk-auth-loading" aria-live="polite">
        Loading your study space…
      </section>
    </main>
  );
}

export function HomeRoute() {
  const { isLoaded, isSignedIn } = useAuth();

  if (!isLoaded) {
    return <AuthLoading />;
  }

  return isSignedIn ? <Redirect to="/dashboard" /> : <LandingPage />;
}

export function RequireSignedIn({ children }: { children: ReactNode }) {
  const { isLoaded, isSignedIn } = useAuth();

  if (!isLoaded) {
    return <AuthLoading />;
  }

  if (!isSignedIn) {
    return <Redirect to="/" />;
  }

  return children;
}
