import {
  BarChart3,
  BookOpen,
  History,
  Home,
  MessageCircle,
  type LucideIcon,
} from "lucide-react";
import { useLocation } from "wouter";

const navigationItems: {
  label: string;
  href: string;
  icon: LucideIcon;
  isActive: (location: string) => boolean;
}[] = [
  {
    label: "Dashboard",
    href: "/",
    icon: Home,
    isActive: (location) => location === "/",
  },
  {
    label: "Study",
    href: "/study",
    icon: BookOpen,
    isActive: (location) => location === "/study" || location.startsWith("/study/"),
  },
  {
    label: "Ask AI",
    href: "/ask-ai",
    icon: MessageCircle,
    isActive: (location) => location === "/ask-ai",
  },
  {
    label: "Progress",
    href: "/progress",
    icon: BarChart3,
    isActive: (location) => location === "/progress",
  },
  {
    label: "History",
    href: "/conversation-history",
    icon: History,
    isActive: (location) => location === "/conversation-history",
  },
];

export function AppBottomNav() {
  const [location, setLocation] = useLocation();

  return (
    <nav className="app-bottom-nav" aria-label="Main navigation">
      {navigationItems.map(({ label, href, icon: Icon, isActive }) => {
        const active = isActive(location);

        return (
          <button
            key={href}
            className={`app-bottom-nav-item${active ? " is-active" : ""}`}
            type="button"
            aria-current={active ? "page" : undefined}
            onClick={() => setLocation(href)}
          >
            <Icon aria-hidden="true" />
            <span>{label}</span>
          </button>
        );
      })}
    </nav>
  );
}