"use client";

import { useRouter } from "next/navigation";
import { CampaignCreate } from "@/app/screens/campaign-create";
import { useAppState } from "@/app/context";
import { createCampaign } from "@/app/lib/api";
import type { CampaignFormData } from "@/app/screens/campaign-create";

function getActiveBusinessId(): string | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem("marketmind:activeBusinessId");
}

export default function CreatePage() {
  const router = useRouter();
  const { setDuration, setCampaignFormData } = useAppState();

  return (
    <CampaignCreate
      onAnalyze={async (data: CampaignFormData) => {
        setDuration(data.duration === "Custom" ? "14 days" : data.duration);
        setCampaignFormData(data);

        const bizId = getActiveBusinessId();
        if (!bizId) {
          router.push("/dashboard");
          return;
        }

        const start = new Date();
        const days = data.duration === "Custom" ? 14 : parseInt(data.duration.split(" ")[0] ?? "7");
        const end = new Date(start);
        end.setDate(end.getDate() + days);

        try {
          const campaign = await createCampaign({
            business_id: bizId,
            goal: data.goal,
            start_date: start.toISOString().slice(0, 10),
            end_date: end.toISOString().slice(0, 10),
            budget: parseInt(data.budget.replace(/,/g, "")) || 10000,
            promotion_type: data.promotionType,
            age_group: data.ageGroup,
            gender: data.gender,
            target_location: data.location,
            customer_type: data.customerType,
            notes: data.notes || null,
          });
          router.push(`/analysis?campaignId=${campaign.id}`);
        } catch {
          router.push("/dashboard");
        }
      }}
      onBack={() => router.push("/dashboard")}
    />
  );
}
