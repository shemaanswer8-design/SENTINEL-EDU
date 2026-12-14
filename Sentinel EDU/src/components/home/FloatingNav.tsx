import { ThemeToggle } from "@/components/ThemeToggle";
import { Link } from "@tanstack/react-router";

import { Logo } from "@/components/AiOrb";
import { LangToggle } from "@/components/AppShell";
import { Button } from "@/components/ui/button";
import { useHomeMotion } from "./useScrollOrchestration";

const links = [
  { label: "Platform", id: "platform" },
  { label: "About", id: "about" },
  { label: "Contact", id: "site-footer" },
];

export function FloatingNav() {
  const { scrollToId } = useHomeMotion();

  return (
    <header className="fixed inset-x-0 top-3 z-50 px-3 sm:top-4 sm:px-6">
      <div className="glass-strong mx-auto grid max-w-6xl grid-cols-[minmax(0,1fr)_auto] items-center gap-3 rounded-2xl px-4 py-2.5">
        <Link to="/" className="min-w-0">
          <Logo />
        </Link>
        <nav className="flex shrink-0 items-center gap-1.5">
          {links.map((l) => (
            <button
              key={l.id}
              onClick={() => scrollToId(l.id)}
              className="hidden px-3 py-2 text-sm text-muted-foreground transition-colors hover:text-foreground md:block"
            >
              {l.label}
            </button>
          ))}
          <span className="hidden sm:block">
            <LangToggle />
          </span>
          <ThemeToggle />
          <Button variant="glass" size="sm" asChild>
            <Link to="/login">Login</Link>
          </Button>
        </nav>
      </div>
    </header>
  );
}
