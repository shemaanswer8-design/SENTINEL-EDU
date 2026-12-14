import { useRef } from "react";
import { CalendarCheck, LineChart, TrendingUp, ShieldAlert } from "lucide-react";
import { gsap } from "gsap";

import { GlassPanel, InsightCard, SectionLabel } from "@/components/kit";
import { useHomeMotion } from "@/components/home/useScrollOrchestration";
import { useIsomorphicLayoutEffect } from "@/components/home/useIsomorphicLayoutEffect";

const signals = [
  { icon: CalendarCheck, label: "Attendance patterns" },
  { icon: LineChart, label: "Academic performance" },
  { icon: TrendingUp, label: "Student progress" },
  { icon: ShieldAlert, label: "Risk indicators" },
];

export function Intelligence() {
  const { reduceMotion } = useHomeMotion();
  const rootRef = useRef<HTMLDivElement>(null);

  useIsomorphicLayoutEffect(() => {
    if (reduceMotion || !rootRef.current) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        "[data-signal]",
        { autoAlpha: 0, x: -24 },
        {
          autoAlpha: 1,
          x: 0,
          duration: 0.6,
          stagger: 0.12,
          ease: "power2.out",
          scrollTrigger: { trigger: rootRef.current, start: "top 65%" },
        },
      );
      gsap.fromTo(
        "[data-flow-line]",
        { strokeDashoffset: 240 },
        {
          strokeDashoffset: 0,
          duration: 1.1,
          ease: "power2.out",
          scrollTrigger: { trigger: rootRef.current, start: "top 60%" },
        },
      );
      gsap.fromTo(
        "[data-output]",
        { autoAlpha: 0, y: 16 },
        {
          autoAlpha: 1,
          y: 0,
          duration: 0.7,
          delay: 0.3,
          ease: "power2.out",
          scrollTrigger: { trigger: rootRef.current, start: "top 55%" },
        },
      );
    }, rootRef);
    return () => ctx.revert();
  }, [reduceMotion]);

  return (
    <section ref={rootRef} className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
      <div className="text-center">
        <SectionLabel>Intelligence</SectionLabel>
        <h2 className="font-display mt-4 text-3xl font-bold sm:text-5xl">
          From information to insight.
        </h2>
      </div>

      <div className="relative mt-16 grid items-center gap-6 lg:grid-cols-[1fr_auto_1fr]">
        <div className="grid gap-3">
          {signals.map((s) => (
            <div
              key={s.label}
              data-signal
              className="glass flex items-center gap-3 rounded-xl px-4 py-3"
            >
              <span className="grid size-8 shrink-0 place-items-center rounded-lg border border-primary/25 bg-primary/10 text-primary">
                <s.icon className="size-4" aria-hidden />
              </span>
              <span className="text-sm">{s.label}</span>
            </div>
          ))}
        </div>

        <svg
          viewBox="0 0 120 200"
          className="hidden h-48 w-24 text-primary/60 lg:block"
          aria-hidden
        >
          <g fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round">
            <path data-flow-line d="M0 20 C 60 20, 60 100, 118 100" strokeDasharray="240" />
            <path data-flow-line d="M0 70 C 60 70, 60 100, 118 100" strokeDasharray="240" />
            <path data-flow-line d="M0 130 C 60 130, 60 100, 118 100" strokeDasharray="240" />
            <path data-flow-line d="M0 180 C 60 180, 60 100, 118 100" strokeDasharray="240" />
          </g>
        </svg>

        <div data-output>
          <InsightCard
            title="Sentinel EDU Insight"
            body="Three learners in S3 Mathematics show a declining trend across the last two assessments."
            bullet="Recommended: targeted support plan before the mid-term."
            actionLabel="View recommendation"
          />
        </div>
      </div>

      <GlassPanel className="mt-8 p-5 text-center lg:hidden">
        <p className="text-sm text-muted-foreground">
          Attendance, performance and progress signals flow into one recommendation — automatically.
        </p>
      </GlassPanel>
    </section>
  );
}
