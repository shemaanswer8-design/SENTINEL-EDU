import { Logo } from "@/components/AiOrb";
import { useHomeMotion } from "./useScrollOrchestration";

export function Footer() {
  const { scrollToId } = useHomeMotion();

  return (
    <footer id="site-footer" className="border-t border-border px-4 py-8 sm:px-6">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4">
        <Logo />
        <nav className="flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-muted-foreground">
          <button
            onClick={() => scrollToId("platform")}
            className="transition-colors hover:text-foreground"
          >
            Platform
          </button>
          <button
            onClick={() => scrollToId("about")}
            className="transition-colors hover:text-foreground"
          >
            About
          </button>
          <button
            onClick={() => scrollToId("site-footer")}
            className="transition-colors hover:text-foreground"
          >
            Contact
          </button>
          <span>Privacy</span>
          <span>Terms</span>
        </nav>
      </div>
    </footer>
  );
}
