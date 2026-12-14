import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowDown } from "lucide-react";

import { AiOrb } from "@/components/AiOrb";
import { Button } from "@/components/ui/button";
import { useApp } from "@/lib/app-context";
import { useHomeMotion } from "@/components/home/useScrollOrchestration";

const liveSignals = [
  "Attendance pattern detected · S3 Mathematics, 2 min ago",
  "Study plan generated for Eric Habimana · just now",
  "3 students flagged for early support · this morning",
  "Class average up 4.2% this month · Sentinel EDU Insight",
];

function LiveInsightStrip() {
  const { reduceMotion } = useApp();
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (reduceMotion) return;
    const id = setInterval(() => setIndex((i) => (i + 1) % liveSignals.length), 3200);
    return () => clearInterval(id);
  }, [reduceMotion]);

  return (
    <div className="glass-strong mx-auto mt-12 flex w-fit max-w-[92vw] items-center gap-3 rounded-full py-2 pr-5 pl-3">
      <AiOrb size={22} active={!reduceMotion} />
      <span
        key={index}
        className={`flex min-w-0 items-center ${reduceMotion ? "" : "animate-fade-in"}`}
      >
        <span className="mr-2 inline-block size-1.5 shrink-0 rounded-full bg-success glow-dot" />
        <span className="min-w-0 truncate text-xs text-muted-foreground sm:text-sm">
          {liveSignals[index]}
        </span>
      </span>
    </div>
  );
}

export function Hero() {
  const { scrollToId } = useHomeMotion();

  return (
    <section className="relative flex min-h-svh flex-col items-center justify-center px-4 pt-24 pb-16 text-center sm:px-6">
      <p className="font-display text-[0.72rem] font-bold tracking-[0.4em] text-primary uppercase">
        Sentinel EDU
      </p>
      <h1 className="mt-6 max-w-3xl text-[2.75rem] leading-[1.02] font-bold sm:text-7xl lg:text-[5.5rem]">
        Education, <br className="sm:hidden" />
        <span className="font-accent text-gradient text-[1.15em] italic">understood.</span>
      </h1>
      <p className="font-display mt-7 max-w-lg text-lg leading-snug text-foreground/90 sm:text-xl">
        Sentinel EDU connects the people, information and intelligence behind better school
        decisions.
      </p>
      <div className="mt-10 flex flex-wrap items-center justify-center gap-3">
        <Button variant="hero" size="lg" onClick={() => scrollToId("platform")}>
          Explore Sentinel EDU
        </Button>
        <Button variant="glass" size="lg" asChild>
          <Link to="/login">Enter platform</Link>
        </Button>
      </div>

      <LiveInsightStrip />

      <button
        onClick={() => scrollToId("platform")}
        aria-label="Scroll to explore"
        className="absolute bottom-6 left-1/2 -translate-x-1/2 text-muted-foreground/70 transition-colors hover:text-foreground"
      >
        <ArrowDown className="size-5 animate-bounce" aria-hidden />
      </button>
    </section>
  );
}
