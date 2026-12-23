"use client";

import { useRouter } from "next/navigation";
import { AssetGenerator } from "@/app/screens/asset-generator";
import { useAppState } from "@/app/context";
import type { CampaignReport } from "@/app/lib/data";

export default function AssetsPage() {
  const router = useRouter();
  const { profile, liveReport } = useAppState();

  const report = liveReport as CampaignReport | undefined;

  return (
    <AssetGenerator
      profile={profile}
      report={report}
      onBack={() => router.push("/result")}
    />
  );
}
