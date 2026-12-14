import { useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { LayoutDashboard, GraduationCap, Users, HeartHandshake } from "lucide-react";

import { SectionLabel } from "@/components/kit";
import { useHomeMotion } from "@/components/home/useScrollOrchestration";
import { useIsomorphicLayoutEffect } from "@/components/home/useIsomorphicLayoutEffect";

const roles = [
  {
    key: "administrator",
    label: "Administrator",
    statement: "See the whole school.",
    icon: LayoutDashboard,
    chips: ["Network view", "Staff & enrollment", "School-wide analytics"],
  },
  {
    key: "teacher",
    label: "Teacher",
    statement: "Understand every learner.",
    icon: Users,
    chips: ["Class performance", "Early support alerts", "AI marking support"],
  },
  {
    key: "student",
    label: "Student",
    statement: "Own your progress.",
    icon: GraduationCap,
    chips: ["Personal dashboard", "AI tutor", "Study plans"],
  },
  {
    key: "parent",
    label: "Parent",
    statement: "Stay connected.",
    icon: HeartHandshake,
    chips: ["Progress digests", "Attendance alerts", "Direct messages"],
  },
];

export function RoleSequence() {
  const { reduceMotion } = useHomeMotion();
  const rootRef = useRef<HTMLDivElement>(null);
  const panelRefs = useRef<(HTMLDivElement | null)[]>([]);

  useIsomorphicLayoutEffect(() => {
    if (!rootRef.current || reduceMotion) return;

    const ctx = gsap.context(() => {
      ScrollTrigger.matchMedia({
        "(min-width: 900px)": () => {
          const panels = panelRefs.current.filter((el): el is HTMLDivElement => el !== null);
          const [firstPanel] = panels;
          if (!firstPanel) return;
          gsap.set(panels, { position: "absolute", inset: 0, autoAlpha: 0 });
          gsap.set(firstPanel, { autoAlpha: 1 });

          const tl = gsap.timeline({
            scrollTrigger: {
              trigger: rootRef.current,
              start: "top top",
              end: `+=${panels.length * 100}%`,
              scrub: 0.6,
              pin: true,
            },
          });

          panels.forEach((panel, i) => {
            if (i === 0) return;
            const previous = panels[i - 1];
            if (!previous) return;
            tl.to(previous, { autoAlpha: 0, duration: 0.3 }, i - 0.15).to(
              panel,
              { autoAlpha: 1, duration: 0.3 },
              i - 0.15,
            );
          });

          return () => gsap.set(panels, { clearProps: "all" });
        },
      });
    }, rootRef);

    return () => ctx.revert();
  }, [reduceMotion]);

  return (
    <section ref={rootRef} className="relative">
      <div className="mx-auto flex min-h-svh max-w-4xl flex-col items-center justify-center px-4 py-16 text-center sm:px-6">
        <SectionLabel>Built for every role</SectionLabel>
        <div className="relative mt-10 w-full sm:h-[20rem]">
          {roles.map((role, i) => (
            <div
              key={role.key}
              ref={(el) => {
                panelRefs.current[i] = el;
              }}
              className="relative mb-16 last:mb-0 sm:mb-0"
            >
              <role.icon
                aria-hidden
                className="pointer-events-none absolute top-1/2 left-1/2 -z-10 size-56 -translate-x-1/2 -translate-y-1/2 text-primary/[0.06] sm:size-72"
              />
              <p className="font-display text-[0.7rem] font-bold tracking-[0.3em] text-primary uppercase">
                {role.label}
              </p>
              <h3 className="font-display mt-4 text-4xl font-bold sm:text-6xl">{role.statement}</h3>
              <div className="mt-6 flex flex-wrap items-center justify-center gap-2">
                {role.chips.map((chip) => (
                  <span
                    key={chip}
                    className="glass rounded-full px-3 py-1.5 text-xs text-muted-foreground"
                  >
                    {chip}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
