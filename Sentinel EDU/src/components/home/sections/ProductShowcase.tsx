import { Search } from "lucide-react";
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

import { AiOrb } from "@/components/AiOrb";
import { GlassPanel, SectionLabel } from "@/components/kit";
import { ProductFrame } from "@/components/home/ProductFrame";
import { cn } from "@/lib/utils";
import { students, statusStyles, subjectAverages } from "@/lib/mock-data";

const tutorMessages = [
  { role: "student" as const, text: "I don't understand how to simplify algebraic fractions." },
  {
    role: "ai" as const,
    text: "Let's take it step by step. First, factor the numerator and denominator, then cancel the factors they share.",
  },
];

const panels = [
  {
    label: "Manage.",
    frame: "sentinel-edu.app/students",
    body: <ManagePreview />,
  },
  {
    label: "Understand.",
    frame: "sentinel-edu.app/analytics",
    body: <UnderstandPreview />,
  },
  {
    label: "Act.",
    frame: "sentinel-edu.app/tutor",
    body: <ActPreview />,
  },
];

export function ProductShowcase() {
  return (
    <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
      <div className="text-center">
        <SectionLabel>The real product</SectionLabel>
        <h2 className="font-display mt-4 text-3xl font-bold sm:text-5xl">One coherent system.</h2>
      </div>

      <div className="mt-14 space-y-6">
        {panels.map((p) => (
          <div key={p.label}>
            <p className="font-display mb-3 text-xl font-bold sm:text-2xl">{p.label}</p>
            <ProductFrame label={p.frame}>{p.body}</ProductFrame>
          </div>
        ))}
      </div>
    </section>
  );
}

function ManagePreview() {
  const list = students.slice(0, 5);
  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2 rounded-xl border border-border px-3 py-2">
        <Search className="size-4 text-muted-foreground" aria-hidden />
        <span className="text-sm text-muted-foreground">Search students, subjects...</span>
      </div>
      <ul className="divide-y divide-border">
        {list.map((s) => (
          <li key={s.id} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 py-3">
            <div className="min-w-0">
              <p className="truncate text-sm font-medium">{s.name}</p>
              <p className="truncate text-xs text-muted-foreground">Weakest area · {s.weakest}</p>
            </div>
            <div className="flex shrink-0 items-center gap-3">
              <span
                className={cn(
                  "rounded-full border px-2.5 py-1 text-[0.65rem]",
                  statusStyles[s.status].bg,
                  statusStyles[s.status].color,
                )}
              >
                {statusStyles[s.status].label}
              </span>
              <span className="font-display w-10 text-right text-sm font-bold">{s.overall}%</span>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}

function UnderstandPreview() {
  return (
    <div className="h-64">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={subjectAverages} margin={{ left: -18, right: 6, top: 6 }}>
          <CartesianGrid stroke="var(--color-border)" vertical={false} />
          <XAxis
            dataKey="subject"
            stroke="var(--color-muted-foreground)"
            tickLine={false}
            axisLine={false}
            fontSize={11}
          />
          <YAxis
            stroke="var(--color-muted-foreground)"
            tickLine={false}
            axisLine={false}
            fontSize={12}
            domain={[0, 100]}
          />
          <Tooltip
            contentStyle={{
              background: "var(--color-popover)",
              border: "1px solid var(--color-border)",
              borderRadius: 12,
              color: "var(--color-foreground)",
            }}
          />
          <Bar dataKey="average" fill="var(--color-primary)" radius={[6, 6, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

function ActPreview() {
  return (
    <GlassPanel className="space-y-4 p-4">
      {tutorMessages.map((m, i) => (
        <div key={i} className={cn("flex gap-3", m.role === "student" && "flex-row-reverse")}>
          {m.role === "ai" ? (
            <AiOrb size={24} className="mt-1" />
          ) : (
            <span className="mt-1 grid size-6 shrink-0 place-items-center rounded-full border border-border text-[0.6rem]">
              S
            </span>
          )}
          <div
            className={cn(
              "max-w-[85%] rounded-2xl px-4 py-3 text-sm leading-relaxed",
              m.role === "ai" ? "border border-primary/25 bg-primary/[0.07]" : "bg-secondary/60",
            )}
          >
            {m.text}
          </div>
        </div>
      ))}
    </GlassPanel>
  );
}
