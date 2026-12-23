"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Dashboard } from "@/app/screens/dashboard";
import { useAppState } from "@/app/context";
import { getCampaigns } from "@/app/lib/api";
import type { Campaign } from "@/app/lib/data";

function apiCampaignToCampaign(c: {
  id: string;
  goal: string;
  status: string;
  report: Record<string, unknown> | null;
  created_at: string;
}): Campaign {
  const report = c.report as { score?: number; name?: string; festival?: { name?: string } } | undefined;
  return {
    id: c.id,
    name: report?.name ?? `${c.goal} Campaign`,
    status: c.status === "complete" ? "Active" : c.status === "analyzing" ? "Draft" : "Draft",
    score: report?.score ?? 0,
    date: new Date(c.created_at).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }),
    objective: c.goal,
    festival: report?.festival?.name ?? "",
  };
}

export default function DashboardPage() {
  const router = useRouter();
  const { profile, activeBusinessId } = useAppState();
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);

  useEffect(() => {
    if (!activeBusinessId) return;
    getCampaigns(activeBusinessId)
      .then((list) => setCampaigns(list.map(apiCampaignToCampaign)))
      .catch(() => setCampaigns([]));
  }, [activeBusinessId]);

  return (
    <Dashboard
      profile={profile}
      campaigns={campaigns}
      onCreate={() => router.push("/create")}
      onOpenCampaign={(id) => router.push(`/result?campaignId=${id}`)}
    />
  );
}
