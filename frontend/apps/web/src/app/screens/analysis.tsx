"use client";

import { useEffect, useState, useRef, useCallback } from "react";
import { Card } from "../components/ui/card";
import { Skeleton } from "../components/ui/skeleton";
import { cn } from "../components/ui/utils";
import { Check, Loader2, CloudSun, CalendarDays, TrendingUp, CalendarCheck, FileText } from "lucide-react";
import { analysisSteps, type CampaignReport } from "../lib/data";
import { useAppState } from "../context";

const STEP_ICONS = [CloudSun, CalendarDays, TrendingUp, CalendarCheck, FileText];
const STEP_ORDER = ["weather", "festival", "trend", "tourism", "campaign"];

const API_HOST = process.env.NEXT_PUBLIC_API_HOST || "http://localhost:8000";

export function Analysis({
  campaignId,
  onDone,
}: {
  campaignId: string;
  onDone: () => void;
}) {
  const { profile, setLiveReport } = useAppState();
  const [activeStep, setActiveStep] = useState(-1);
  const [stepLabels, setStepLabels] = useState<string[]>(analysisSteps);
  const [error, setError] = useState<string | null>(null);
  const doneRef = useRef(false);
  const startedRef = useRef(false);

  const handleStepStart = useCallback((step: string, label: string) => {
    const idx = STEP_ORDER.indexOf(step);
    if (idx >= 0) {
      setStepLabels((prev) => {
        const next = [...prev];
        next[idx] = (label || prev[idx]) ?? "";
        return next;
      });
    }
  }, []);

  const handleStepComplete = useCallback((step: string, data?: unknown) => {
    const idx = STEP_ORDER.indexOf(step);
    if (idx < 0) return;

    if (step === "campaign" && data) {
      setActiveStep(idx);
      setLiveReport(data as CampaignReport);
      setTimeout(() => {
        if (!doneRef.current) {
          doneRef.current = true;
          onDone();
        }
      }, 700);
    } else {
      setActiveStep(Math.min(idx + 1, STEP_ORDER.length - 1));
    }
  }, [onDone, setLiveReport]);

  const handleError = useCallback((msg: string) => {
    if (doneRef.current) return;
    setError(msg);
  }, []);

  const run = useCallback(async () => {
    if (doneRef.current) return;

    // If campaign already has a report, skip to done
    try {
      const { getCampaign } = await import("../lib/api");
      const existing = await getCampaign(campaignId);
      if (existing.report) {
        setLiveReport(existing.report as unknown as CampaignReport);
        setActiveStep(STEP_ORDER.length - 1);
        setTimeout(() => {
          if (!doneRef.current) {
            doneRef.current = true;
            onDone();
          }
        }, 300);
        return;
      }
    } catch {}

    try {
      const es = new EventSource(`${API_HOST}/campaigns/${campaignId}/analyze/stream`);

      es.onmessage = (event) => {
        if (doneRef.current) {
          es.close();
          return;
        }

        const data = JSON.parse(event.data);

        if (data.status === "error") {
          handleError(data.error || "Analysis failed");
          es.close();
          return;
        }

        if (data.status === "start") {
          handleStepStart(data.step, data.label);
        }

        if (data.status === "complete") {
          handleStepComplete(data.step, data.data);
          if (data.step === "campaign") {
            es.close();
          }
        }
      };

      es.onerror = () => {
        if (doneRef.current) {
          es.close();
          return;
        }
        handleError("Connection lost");
        es.close();
      };
    } catch (err) {
      if (!doneRef.current) {
        handleError(String(err));
      }
    }
  }, [campaignId, handleStepStart, handleStepComplete, handleError, onDone, setLiveReport]);

  useEffect(() => {
    if (startedRef.current) return;
    startedRef.current = true;
    run();
  }, [run]);

  if (error) {
    return (
      <div className="mx-auto max-w-[1200px] px-6 py-12">
        <Card className="p-6">
          <p className="text-red-600 text-sm">Analysis failed: {error}</p>
        </Card>
      </div>
    );
  }

  const displayLabels = stepLabels.map((l) =>
    l.includes("{location}") ? l.replace("{location}", profile.location) : l,
  );

  return (
    <div className="mx-auto grid max-w-[1200px] gap-8 px-6 py-12 lg:grid-cols-[360px_1fr]">
      <div>
        <h1 style={{ fontFamily: "var(--font-display)", fontWeight: 600 }}>
          Analyzing your market
        </h1>
        <p className="mt-2 text-muted-foreground text-sm">
          Running real-time analysis for {profile.location}.
        </p>
        <div className="mt-6 space-y-3">
          {displayLabels.map((s, i) => {
            const Icon = STEP_ICONS[i]!;
            const done = i < activeStep;
            const now = i === activeStep;
            return (
              <div
                key={s}
                className={cn(
                  "flex items-center gap-3 rounded-xl border p-3 transition-colors",
                  done || now ? "border-border bg-card" : "border-transparent opacity-50",
                )}
              >
                <div
                  className={cn(
                    "flex h-8 w-8 items-center justify-center rounded-lg",
                    done ? "bg-success/10 text-success" : now ? "bg-primary/10 text-primary" : "bg-muted text-muted-foreground",
                  )}
                >
                  {done ? <Check className="h-4 w-4" /> : now ? <Loader2 className="h-4 w-4 animate-spin" /> : <Icon className="h-4 w-4" />}
                </div>
                <span className={cn("text-sm", now && "text-foreground")}>{s}</span>
              </div>
            );
          })}
        </div>
      </div>

      <div className="space-y-4">
        <Card className="p-6">
          <div className="flex items-center justify-between">
            <div className="space-y-2">
              <Skeleton className="h-6 w-64" />
              <Skeleton className="h-4 w-40" />
            </div>
            <Skeleton className="h-20 w-20 rounded-full" />
          </div>
        </Card>
        <div className="grid gap-4 sm:grid-cols-3">
          {[0, 1, 2].map((i) => (
            <Card key={i} className="space-y-3 p-5">
              <Skeleton className="h-8 w-8 rounded-lg" />
              <Skeleton className="h-6 w-20" />
              <Skeleton className="h-4 w-24" />
            </Card>
          ))}
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <Card className="space-y-3 p-6">
            <Skeleton className="h-4 w-32" />
            <Skeleton className="h-32 w-full" />
          </Card>
          <Card className="space-y-3 p-6">
            <Skeleton className="h-4 w-32" />
            <Skeleton className="h-32 w-full" />
          </Card>
        </div>
      </div>
    </div>
  );
}
