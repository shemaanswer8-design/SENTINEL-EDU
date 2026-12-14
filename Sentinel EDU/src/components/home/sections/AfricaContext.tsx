import { SectionLabel } from "@/components/kit";

export function AfricaContext() {
  return (
    <section id="about" className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
      <div className="grid items-center gap-10 lg:grid-cols-[1.1fr_0.9fr]">
        <div>
          <SectionLabel>Designed with context</SectionLabel>
          <h2 className="font-display mt-4 max-w-xl text-3xl font-bold sm:text-5xl">
            Built for the realities of modern schools.
          </h2>
          <p className="mt-6 max-w-lg text-sm leading-relaxed text-muted-foreground sm:text-base">
            Sentinel EDU brings school information and intelligent tools into one connected platform
            — built to work with the connectivity, languages and daily realities of schools across
            Rwanda and the region, not around them.
          </p>
        </div>
        <div className="relative h-56 sm:h-72">
          <svg viewBox="0 0 300 200" className="h-full w-full text-primary/50" aria-hidden>
            <g fill="none" stroke="currentColor" strokeWidth="1">
              <path d="M0 150 C 60 120, 90 170, 150 140 S 260 90, 300 120" opacity="0.6" />
              <path d="M0 100 C 70 90, 100 130, 160 100 S 250 60, 300 80" opacity="0.4" />
              <path d="M0 60 C 80 50, 120 90, 180 60 S 260 30, 300 45" opacity="0.25" />
            </g>
            <g className="text-violet" fill="currentColor">
              <circle cx="150" cy="140" r="2" opacity="0.8" />
              <circle cx="160" cy="100" r="2" opacity="0.6" />
              <circle cx="180" cy="60" r="2" opacity="0.4" />
            </g>
          </svg>
        </div>
      </div>
    </section>
  );
}
