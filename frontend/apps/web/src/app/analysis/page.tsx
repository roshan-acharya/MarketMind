"use client";

import { Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Analysis } from "@/app/screens/analysis";
import { useAppState } from "@/app/context";

function AnalysisInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const campaignId = searchParams.get("campaignId");

  if (!campaignId) {
    router.replace("/create");
    return null;
  }

  return (
    <Analysis
      campaignId={campaignId}
      onDone={() => {
        router.push(`/result?campaignId=${campaignId}`);
      }}
    />
  );
}

export default function AnalysisPage() {
  return (
    <Suspense fallback={null}>
      <AnalysisInner />
    </Suspense>
  );
}
