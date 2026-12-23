import { useEffect, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { Button } from "../components/ui/button";
import { Badge } from "../components/ui/badge";
import { ConfidenceRing } from "../components/confidence-ring";
import { Sparkles, ArrowRight } from "lucide-react";

const signals = [
  "28°C · Clear — Kathmandu",
  "Dashain — 12 days away",
  "Traditional wear ↑ 42% searches",
  "Tihar long weekend ahead",
  "Festival shopping demand: High",
];

const dataSources = [
  "Weather",
  "Festival Calendar",
  "Search Trends",
  "Public Holidays",
  "Seasonal Context",
];

const reasons = [
  "Dashain is approaching.",
  "Traditional clothing searches are increasing.",
  "Your business category matches festival demand.",
];

function useCountUp(target: number, start: boolean, reduced: boolean, duration = 900) {
  const [value, setValue] = useState(reduced ? target : 0);
  useEffect(() => {
    if (reduced) {
      setValue(target);
      return;
    }
    if (!start) return;
    let raf = 0;
    const t0 = performance.now();
    const tick = (now: number) => {
      const p = Math.min((now - t0) / duration, 1);
      setValue(Math.round(p * target));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [start, target, reduced, duration]);
  return value;
}

export function Landing({ onStart }: { onStart: () => void }) {
  const reduced = !!useReducedMotion();
  const [decisionIn, setDecisionIn] = useState(reduced);
  const [lineDrawn, setLineDrawn] = useState(reduced);

  useEffect(() => {
    if (reduced) return;
    const lastSignal = signals.length * 80 + 300;
    const lineTimer = setTimeout(() => setLineDrawn(true), lastSignal);
    const decisionTimer = setTimeout(() => setDecisionIn(true), lastSignal + 550);
    return () => {
      clearTimeout(lineTimer);
      clearTimeout(decisionTimer);
    };
  }, [reduced]);

  const score = useCountUp(92, decisionIn, reduced);

  return (
    <div className="min-h-screen bg-background">
      <header className="mx-auto flex h-16 max-w-[1200px] items-center px-6">
        <div className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
            <Sparkles className="h-4 w-4" />
          </div>
          <span style={{ fontFamily: "var(--font-display)", fontWeight: 600 }}>MarketMind AI</span>
        </div>
      </header>

      <section className="mx-auto max-w-[1200px] px-6 pt-10 pb-20">
        <div className="grid items-center gap-12 lg:grid-cols-[1fr_1fr]">

          <div>
            <h1
              className="text-balance"
              style={{ fontFamily: "var(--font-display)", fontWeight: 800, fontSize: "2.75rem", lineHeight: 1.08, letterSpacing: "-0.02em" }}
            >
              Not another AI content generator. A decision engine for what to promote, when, and why.
            </h1>
            <div className="mt-8">
              <Button size="lg" onClick={onStart}>
                Create your business profile
                <ArrowRight className="h-4 w-4" />
              </Button>
            </div>
          </div>

          <div className="flex flex-col gap-4">
            <div className="rounded-xl border border-border bg-card p-5">
              <div className="mb-4 flex items-center gap-2">
                <span className="relative flex h-2 w-2">
                  {!reduced && (
                    <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-foreground opacity-40" />
                  )}
                  <span className="relative inline-flex h-2 w-2 rounded-full bg-foreground" />
                </span>
                <span
                  className="text-muted-foreground"
                  style={{ fontFamily: "var(--font-mono)", fontSize: "0.75rem", letterSpacing: "0.1em" }}
                >
                  LIVE MARKET SIGNALS
                </span>
              </div>
              <div className="space-y-2.5">
                {signals.map((s, i) => (
                  <motion.p
                    key={s}
                    initial={reduced ? false : { opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: reduced ? 0 : 0.15 + i * 0.08, duration: 0.35 }}
                    className="text-muted-foreground"
                    style={{ fontFamily: "var(--font-mono)", fontSize: "0.8125rem" }}
                  >
                    <span className="text-foreground/40">›</span> {s}
                  </motion.p>
                ))}
                {!reduced && (
                  <span
                    className="inline-block h-4 w-2 animate-pulse bg-foreground/60 align-middle"
                    aria-hidden
                  />
                )}
              </div>
            </div>

            <div className="flex items-center justify-center py-1">
              <svg width="24" height="48" viewBox="0 0 24 48" fill="none">
                <motion.path
                  d="M12 2 V40"
                  stroke="#0a0a0a"
                  strokeWidth="1.5"
                  initial={reduced ? false : { pathLength: 0 }}
                  animate={{ pathLength: lineDrawn ? 1 : 0 }}
                  transition={{ duration: 0.55, ease: "easeInOut" }}
                />
                <motion.path
                  d="M6 34 L12 42 L18 34"
                  stroke="#0a0a0a"
                  strokeWidth="1.5"
                  fill="none"
                  initial={reduced ? false : { opacity: 0 }}
                  animate={{ opacity: lineDrawn ? 1 : 0 }}
                  transition={{ delay: 0.45, duration: 0.2 }}
                />
              </svg>
            </div>

            <motion.div
              initial={reduced ? false : { opacity: 0, scale: 0.96 }}
              animate={{ opacity: decisionIn ? 1 : 0, scale: decisionIn ? 1 : 0.96 }}
              transition={{ duration: 0.5, ease: "easeOut" }}
              className="rounded-xl border border-border bg-card p-6"
            >
              <div className="flex items-center gap-5">
                <ConfidenceRing value={score} size={110} />
                <div>
                  <Badge variant="outline" className="mb-2 border-success/20 bg-success/10 text-success">
                    High demand
                  </Badge>
                  <p
                    style={{ fontFamily: "var(--font-display)", fontWeight: 700, fontSize: "1.25rem", lineHeight: 1.15 }}
                  >
                    Dashain Heritage Collection Campaign
                  </p>
                  <p className="mt-1 text-muted-foreground text-sm">
                    Festival demand rising, high trend match
                  </p>
                </div>
              </div>
            </motion.div>
          </div>

        </div>
      </section>

      <section className="mx-auto max-w-[1200px] px-6 pb-16">
        <div className="border-t border-border py-12 text-center">
          <p className="mb-4 text-muted-foreground text-sm">What feeds every decision</p>
          <div
            className="flex flex-wrap items-center justify-center gap-x-3 gap-y-2 text-foreground"
            style={{ fontFamily: "var(--font-mono)", fontSize: "0.9375rem" }}
          >
            {dataSources.map((d, i) => (
              <span key={d} className="flex items-center gap-3">
                {i > 0 && <span className="text-border">/</span>}
                {d}
              </span>
            ))}
          </div>
        </div>

        <div className="border-t border-border py-12">
          <div className="mx-auto max-w-2xl">
            <p className="text-muted-foreground text-sm">
              Every recommendation comes with its reasoning. Here&apos;s a real one.
            </p>
            <ul className="mt-5 space-y-3">
              {reasons.map((reason) => (
                <li key={reason} className="flex items-start gap-3">
                  <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-foreground" />
                  <span style={{ fontFamily: "var(--font-display)", fontWeight: 600, fontSize: "1.125rem" }}>
                    {reason}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="border-t border-border py-16 text-center">
          <Button size="lg" onClick={onStart}>
            Create your business profile
            <ArrowRight className="h-4 w-4" />
          </Button>
        </div>
      </section>
    </div>
  );
}
