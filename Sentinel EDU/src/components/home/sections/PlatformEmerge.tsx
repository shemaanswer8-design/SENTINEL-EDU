import { useRef } from "react";
import { Users, Gauge, CalendarCheck, LifeBuoy } from "lucide-react";
import { gsap } from "gsap";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import { GlassPanel, InsightCard, MetricCard, SectionLabel, TrendBadge } from "@/components/kit";
import { ProductFrame } from "@/components/home/ProductFrame";
import { useHomeMotion } from "@/components/home/useScrollOrchestration";
import { useIsomorphicLayoutEffect } from "@/components/home/useIsomorphicLayoutEffect";
import { metrics, performanceTrend } from "@/lib/mock-data";

const CHART_COLORS = ["chart-1", "chart-2", "chart-3"];
const TREND_KEYS = ["math", "english", "physics"] as const;

export function PlatformEmerge() {
  const { reduceMotion } = useHomeMotion();
  const rootRef = useRef<HTMLDivElement>(null);

  useIsomorphicLayoutEffect(() => {
    if (reduceMotion || !rootRef.current) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        "[data-emerge]",
        { autoAlpha: 0, y: 40, scale: 0.97 },
        {
          autoAlpha: 1,
          y: 0,
          scale: 1,
          duration: 1,
          ease: "power3.out",
          scrollTrigger: { trigger: rootRef.current, start: "top 70%" },
        },
      );
    }, rootRef);
    return () => ctx.revert();
  }, [reduceMotion]);

  return (
    <section id="platform" ref={rootRef} className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
      <div className="text-center">
        <SectionLabel>The platform emerges</SectionLabel>
        <h2 className="font-display mt-4 text-3xl font-bold sm:text-5xl">
          One system. The whole school.
        </h2>
      </div>

      <div data-emerge className="mt-14">
        <ProductFrame label="sentinel-edu.app/dashboard">
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <MetricCard
              label="Students"
              value={metrics.students}
              icon={<Users className="size-4" />}
              delta="Active learners"
              trend="flat"
            />
            <MetricCard
              label="Avg Score"
              value={metrics.avgScore}
              suffix="%"
              icon={<Gauge className="size-4" />}
              delta={`+${metrics.avgDelta}% vs previous 30 days`}
              trend="up"
            />
            <MetricCard
              label="Attendance"
              value={metrics.attendance}
              suffix="%"
              icon={<CalendarCheck className="size-4" />}
              delta={`${metrics.attendanceDelta}% vs prior period`}
              trend="down"
            />
            <MetricCard
              label="Need Support"
              value={metrics.needSupport}
              icon={<LifeBuoy className="size-4" />}
              delta="Flagged now"
              trend="flat"
            />
          </div>

          <div className="mt-4 grid gap-4 lg:grid-cols-3">
            <GlassPanel className="p-5 lg:col-span-2">
              <div className="flex flex-wrap items-end justify-between gap-3">
                <div>
                  <SectionLabel>Class performance</SectionLabel>
                  <p className="font-display mt-2 text-2xl font-bold">
                    {metrics.avgScore}%{" "}
                    <span className="text-sm font-normal text-muted-foreground">class average</span>
                  </p>
                  <TrendBadge trend="up" value={`+${metrics.avgDelta}% vs previous 30 days`} />
                </div>
              </div>
              <div className="mt-5 h-56">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={performanceTrend} margin={{ left: -18, right: 6, top: 6 }}>
                    <defs>
                      {TREND_KEYS.map((key, i) => (
                        <linearGradient key={key} id={`home-g-${i}`} x1="0" y1="0" x2="0" y2="1">
                          <stop
                            offset="0%"
                            stopColor={`var(--color-${CHART_COLORS[i]})`}
                            stopOpacity={0.4}
                          />
                          <stop
                            offset="100%"
                            stopColor={`var(--color-${CHART_COLORS[i]})`}
                            stopOpacity={0}
                          />
                        </linearGradient>
                      ))}
                    </defs>
                    <CartesianGrid stroke="var(--color-border)" vertical={false} />
                    <XAxis
                      dataKey="period"
                      stroke="var(--color-muted-foreground)"
                      tickLine={false}
                      axisLine={false}
                      fontSize={12}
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
                    {TREND_KEYS.map((key, i) => (
                      <Area
                        key={key}
                        type="monotone"
                        dataKey={key}
                        name={key}
                        stroke={`var(--color-${CHART_COLORS[i]})`}
                        strokeWidth={2}
                        fill={`url(#home-g-${i})`}
                      />
                    ))}
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </GlassPanel>

            <InsightCard
              title="Sentinel EDU Insight"
              body="Performance is improving steadily. Mathematics remains the priority subject for targeted support this term."
              bullet="5 students flagged for early support"
            />
          </div>
        </ProductFrame>
      </div>
    </section>
  );
}
