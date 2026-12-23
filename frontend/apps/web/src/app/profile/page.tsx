"use client";

import { useRouter } from "next/navigation";
import { ProfileSetup } from "@/app/screens/profile-setup";
import { useAppState } from "@/app/context";
import { createBusiness } from "@/app/lib/api";

function normalizeCategoryForIndustry(category: string): string {
  const cat = category.toLowerCase();
  if (cat.includes("cloth") || cat.includes("fashion")) return "clothing";
  if (cat.includes("food") || cat.includes("restaurant") || cat.includes("cafe")) return "food";
  if (cat.includes("travel") || cat.includes("trek")) return "travel agency";
  return "clothing";
}

function setActiveBusinessId(id: string) {
  if (typeof window === "undefined") return;
  localStorage.setItem("marketmind:activeBusinessId", id);
}

export default function ProfilePage() {
  const router = useRouter();
  const { profile, onboarded, setProfile, setOnboarded } = useAppState();

  return (
    <ProfileSetup
      initial={profile}
      editing={onboarded}
      onCancel={onboarded ? () => router.push("/dashboard") : undefined}
      onComplete={async (p) => {
        setProfile(p);
        setOnboarded(true);
        try {
          const biz = await createBusiness({
            business_name: p.name,
            category: p.category,
            industry: normalizeCategoryForIndustry(p.category),
            location: p.location,
            products: p.products,
            target_customer: "",
            description: p.description,
            price_range: p.priceRange,
            facebook_url: p.facebook ?? "",
            instagram_handle: p.instagram ?? "",
            tiktok_handle: p.tiktok ?? "",
            website: p.website ?? "",
          });
          setActiveBusinessId(biz.id);
        } catch {
          // API unavailable — continue
        }
        router.push("/dashboard");
      }}
    />
  );
}
