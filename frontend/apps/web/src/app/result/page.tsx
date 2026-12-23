"use client";

import { Suspense, useCallback, useEffect, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { CampaignResult } from "@/app/screens/campaign-result";
import { useAppState } from "@/app/context";
import { getCampaign, deleteApiCampaign } from "@/app/lib/api";
import { saveCampaign, deleteCampaign, getCampaigns, getActiveBusinessId } from "@/app/lib/storage";
import type { CampaignReport } from "@/app/lib/data";

function ResultInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const campaignId = searchParams.get("campaignId");
  const { duration, liveReport, profile } = useAppState();
  const [apiReport, setApiReport] = useState<CampaignReport | null>(null);
  const [loading, setLoading] = useState(!!campaignId);

  useEffect(() => {
    if (!campaignId) return;
    let cancelled = false;
    getCampaign(campaignId)
      .then((c) => {
        if (!cancelled && c.report) {
          setApiReport(c.report as unknown as CampaignReport);
        }
      })
      .catch(() => {})
      .finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, [campaignId]);

  const report = campaignId ? apiReport : liveReport;
  const rankedProducts = report?.recommendedProducts;

  const existingCampaignId = useMemo(() => {
    if (!report) return null;
    const bizId = getActiveBusinessId();
    if (!bizId) return null;
    const campaigns = getCampaigns(bizId);
    const match = campaigns.find((c) => c.ai_campaign_name === report.name);
    return match?.id ?? null;
  }, [report]);

  const handleSave = useCallback(() => {
    if (!report) return;
    const bizId = getActiveBusinessId();
    if (!bizId) return;
    const id = existingCampaignId || `camp-${Date.now()}`;
    saveCampaign({
      id,
      business_id: bizId,
      goal: report.objective,
      duration_days: parseInt(report.duration) || 7,
      audience_age_group: "",
      audience_gender: "",
      audience_location: profile.location || "",
      budget_npr: report.budget?.total || 0,
      promotion_type: "",
      status: "complete",
      ai_campaign_name: report.name,
      report: report as unknown as Record<string, unknown>,
      created_at: new Date().toISOString(),
    });
    alert("Campaign saved!");
  }, [report, profile, existingCampaignId]);

  const handleDelete = useCallback(() => {
    if (!report) return;
    if (campaignId) {
      const confirmed = window.confirm(`Delete "${report.name}"?`);
      if (!confirmed) return;
      deleteApiCampaign(campaignId).catch(() => {});
      router.push("/dashboard");
      return;
    }
    const bizId = getActiveBusinessId();
    if (!bizId) return;
    const campaigns = getCampaigns(bizId);
    const match = campaigns.find((c) => c.ai_campaign_name === report.name);
    if (!match) return;
    const confirmed = window.confirm(`Delete "${report.name}"?`);
    if (!confirmed) return;
    deleteCampaign(match.id);
    router.push("/dashboard");
  }, [report, campaignId, router]);

  if (loading) {
    return (
      <div className="mx-auto max-w-[1200px] px-6 py-12">
        <p className="text-muted-foreground text-sm">Loading report...</p>
      </div>
    );
  }

  return (
    <CampaignResult
      duration={duration}
      report={report ?? undefined}
      rankedProducts={rankedProducts}
      businessProducts={profile.products}
      onGenerateAssets={() => router.push("/assets")}
      onOpenPrompts={() => router.push("/prompts")}
      onSave={handleSave}
      onDelete={handleDelete}
    />
  );
}

export default function ResultPage() {
  return (
    <Suspense fallback={null}>
      <ResultInner />
    </Suspense>
  );
}
