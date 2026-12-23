"use client";

import { useState, useRef, useMemo } from "react";
import { Card } from "../components/ui/card";
import { Button } from "../components/ui/button";
import { Badge } from "../components/ui/badge";
import { Separator } from "../components/ui/separator";
import { cn } from "../components/ui/utils";
import { toast } from "sonner";
import {
  Check,
  Download,
  ArrowLeft,
  Smartphone,
  Monitor,
  Music2,
} from "lucide-react";
import {
  businessCategoryToTemplate,
  type BusinessProfile,
  type CampaignReport,
  type RankedProduct,
  type TemplateCategory,
  type ProductItem,
} from "../lib/data";
import { PostTemplate } from "../components/templates/post-template";
import { downloadAsset, slugify } from "../lib/download-asset";
import { PLATFORM_DIMENSIONS } from "../lib/templates";
import type {
  Platform,
  ClothingData,
  FoodData,
  TravelData,
} from "../lib/templates";

const PLATFORM_LABEL: Record<Platform, string> = {
  instagram: "Instagram",
  facebook: "Facebook",
  tiktok: "TikTok",
};

const PLATFORM_ICON: Record<Platform, typeof Smartphone> = {
  instagram: Smartphone,
  facebook: Monitor,
  tiktok: Music2,
};

function promotionTypeHeadline(promotionType?: string): string {
  const map: Record<string, string> = {
    "Discount Offer": "SPECIAL DISCOUNT",
    "Festival Promotion": "FESTIVAL OFFER",
    "New Product Launch": "NOW AVAILABLE",
    "Limited Time Offer": "LIMITED TIME ONLY",
    "Free Delivery": "FREE DELIVERY OFFER",
    "Bundle Offer": "BUNDLE & SAVE",
    "Brand Awareness": "DISCOVER US",
    "Clearance Sale": "CLEARANCE SALE",
  };
  return map[promotionType ?? ""] ?? "SPECIAL OFFER";
}

function ctaForPromotionType(promotionType?: string): string {
  const map: Record<string, string> = {
    "Discount Offer": "Shop Now",
    "Festival Promotion": "Celebrate With Us",
    "New Product Launch": "Discover Now",
    "Limited Time Offer": "Order Now",
    "Free Delivery": "Order Now",
    "Bundle Offer": "Shop the Bundle",
    "Brand Awareness": "Learn More",
    "Clearance Sale": "Shop the Sale",
  };
  return map[promotionType ?? ""] ?? "Shop Now";
}

function estimateDiscount(budget: number): string {
  if (budget >= 50000) return "40% OFF";
  if (budget >= 20000) return "30% OFF";
  if (budget >= 10000) return "20% OFF";
  return "10% OFF";
}

function resolveAssetContent(
  profile: BusinessProfile,
  report?: CampaignReport,
  topProduct?: RankedProduct,
) {
  const productImage = topProduct?.name
    ? profile.products.find((p) => p.name === topProduct.name)?.image_url ?? ""
    : "";
  const festivalName = report?.festival?.name ?? "";
  const festivalImpact = report?.festival?.demand ?? "";
  const offerHeadline =
    festivalName && festivalImpact !== "Low" && festivalImpact !== "None"
      ? `${festivalName.toUpperCase()} SPECIAL OFFER`
      : promotionTypeHeadline(report?.promotionType);
  return {
    productImage,
    offerHeadline,
    cta: ctaForPromotionType(report?.promotionType),
    discount: report?.promotionType === "Discount Offer"
      ? estimateDiscount(report?.budget?.total ?? 10000)
      : undefined,
  };
}

function EditField({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
}) {
  return (
    <div className="space-y-1">
      <label className="text-xs font-medium text-neutral-500">{label}</label>
      <input
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full rounded-lg border border-neutral-200 bg-white px-3 py-2 text-sm text-neutral-900 outline-none transition-colors focus:border-neutral-400"
      />
    </div>
  );
}

function PlatformPreviewCard({
  platform,
  onSelect,
}: {
  platform: Platform;
  onSelect: (p: Platform) => void;
}) {
  const dims = PLATFORM_DIMENSIONS[platform];
  const Icon = PLATFORM_ICON[platform];
  const ratioLabel = dims.aspect === "vertical" ? "9:16" : "1:1";

  return (
    <button
      onClick={() => onSelect(platform)}
      className="group relative"
    >
      <div className="overflow-hidden rounded-xl border border-neutral-200 bg-white transition-shadow group-hover:shadow-md">
        <div className="flex h-52 items-center justify-center bg-neutral-50">
          <div
            className={cn(
              "flex items-center justify-center rounded-md border-2 border-dashed border-neutral-300 bg-white",
              dims.aspect === "vertical" ? "aspect-[9/16] w-16" : "aspect-square w-20",
            )}
          >
            <span className="text-xs font-medium text-neutral-400">
              {ratioLabel}
            </span>
          </div>
        </div>
      </div>
      <div className="absolute right-2 top-2 flex items-center gap-1 rounded-md bg-white/80 px-1.5 py-0.5 text-[11px] font-medium text-neutral-600 shadow-xs backdrop-blur-sm">
        <Icon className="h-3 w-3" />
        {PLATFORM_LABEL[platform]}
      </div>
    </button>
  );
}

export function AssetGenerator({
  profile,
  report,
  onBack,
}: {
  profile: BusinessProfile;
  report?: CampaignReport;
  onBack: () => void;
}) {
  const rankedProducts: RankedProduct[] = report?.recommendedProducts ?? [];
  const ref = useRef<HTMLDivElement>(null);
  const [step, setStep] = useState(0);
  const [platform, setPlatform] = useState<Platform | null>(null);
  const [productIndex, setProductIndex] = useState(0);

  const topProduct = rankedProducts[0];
  const { productImage, offerHeadline, cta, discount } = useMemo(
    () => resolveAssetContent(profile, report, topProduct),
    [profile, report, topProduct],
  );

  const category = useMemo(
    () => businessCategoryToTemplate(profile.category),
    [profile.category],
  );

  const [templateData, setTemplateData] = useState<ClothingData | FoodData | TravelData>(() => {
    if (category === "clothing") {
      return {
        business_name: profile.name,
        location: profile.location,
        product_name: topProduct?.name ?? "Product",
        product_photo: productImage,
        offer_headline: offerHeadline,
        discount: discount ?? "30% OFF",
        cta,
      } as ClothingData;
    }
    if (category === "food") {
      return {
        business_name: profile.name,
        location: profile.location,
        dish_name: topProduct?.name ?? "Dish",
        dish_photo: productImage,
        offer_headline: offerHeadline,
        price: `NPR ${report?.budget?.total ? Math.round(report.budget.total * 0.02) : 250}`,
        cta,
      } as FoodData;
    }
    return {
      business_name: profile.name,
      destination: topProduct?.name ?? report?.name ?? "Destination",
      destination_photo: productImage,
      offer_headline: offerHeadline,
      package_price: `NPR ${report?.budget?.total?.toLocaleString() ?? "45,000"}`,
      duration: report?.duration || "12 Days / 11 Nights",
      cta,
    } as TravelData;
  });

  function handleProductChange(index: number) {
    setProductIndex(index);
    const product = rankedProducts[index];
    if (!product) return;
    const img = profile.products.find((p) => p.name === product.name)?.image_url ?? "";
    if (category === "clothing") {
      setTemplateData((d) => ({ ...d, product_name: product.name, product_photo: img }));
    } else if (category === "food") {
      setTemplateData((d) => ({ ...d, dish_name: product.name, dish_photo: img }));
    } else {
      setTemplateData((d) => ({ ...d, destination: product.name, destination_photo: img }));
    }
  }

  const steps = ["Choose format", "Preview & Edit"];

  function handleDownload() {
    if (!ref.current || !platform) return;
    const filename = `${slugify(profile.name)}-${platform}-post.png`;
    toast.promise(downloadAsset(ref.current, filename), {
      loading: "Generating image…",
      success: `Downloaded ${filename}`,
      error: "Failed to generate image",
    });
  }

  function renderPreview() {
    if (!platform) return null;
    const dims = PLATFORM_DIMENSIONS[platform];
    const scale = platform === "tiktok" ? 0.3 : 0.5;
    const previewWidth = dims.width * scale;
    const previewHeight = dims.height * scale;

    return (
      <div
        className="overflow-hidden rounded-xl border border-neutral-200 shadow-sm"
        style={{ width: previewWidth, height: previewHeight }}
      >
        <div style={{ transform: `scale(${scale})`, transformOrigin: "top left" }}>
          <PostTemplate
            ref={ref}
            platform={platform}
            category={category}
            data={templateData}
          />
        </div>
      </div>
    );
  }

  function renderEditFields() {
    if (category === "clothing") {
      const d = templateData as ClothingData;
      return (
        <div className="space-y-3">
          <EditField label="Business Name" value={d.business_name} onChange={(v) => setTemplateData((prev) => ({ ...prev, business_name: v }))} />
          <EditField label="Location" value={d.location} onChange={(v) => setTemplateData((prev) => ({ ...prev, location: v }))} />
          <div className="space-y-1">
            <label className="text-xs font-medium text-neutral-500">Product</label>
            <select
              value={productIndex}
              onChange={(e) => handleProductChange(Number(e.target.value))}
              className="w-full rounded-lg border border-neutral-200 bg-white px-3 py-2 text-sm text-neutral-900 outline-none focus:border-neutral-400"
            >
              {rankedProducts.map((p, i) => (
                <option key={p.rank} value={i}>{p.name}</option>
              ))}
            </select>
          </div>
          <EditField label="Offer Headline" value={d.offer_headline} onChange={(v) => setTemplateData((prev) => ({ ...prev, offer_headline: v }))} />
          <EditField label="Discount" value={d.discount} onChange={(v) => setTemplateData((prev) => ({ ...prev, discount: v }))} />
          <EditField label="CTA" value={d.cta} onChange={(v) => setTemplateData((prev) => ({ ...prev, cta: v }))} />
        </div>
      );
    }
    if (category === "food") {
      const d = templateData as FoodData;
      return (
        <div className="space-y-3">
          <EditField label="Business Name" value={d.business_name} onChange={(v) => setTemplateData((prev) => ({ ...prev, business_name: v }))} />
          <EditField label="Location" value={d.location} onChange={(v) => setTemplateData((prev) => ({ ...prev, location: v }))} />
          <div className="space-y-1">
            <label className="text-xs font-medium text-neutral-500">Dish</label>
            <select
              value={productIndex}
              onChange={(e) => handleProductChange(Number(e.target.value))}
              className="w-full rounded-lg border border-neutral-200 bg-white px-3 py-2 text-sm text-neutral-900 outline-none focus:border-neutral-400"
            >
              {rankedProducts.map((p, i) => (
                <option key={p.rank} value={i}>{p.name}</option>
              ))}
            </select>
          </div>
          <EditField label="Offer Headline" value={d.offer_headline} onChange={(v) => setTemplateData((prev) => ({ ...prev, offer_headline: v }))} />
          <EditField label="Price" value={d.price} onChange={(v) => setTemplateData((prev) => ({ ...prev, price: v }))} />
          <EditField label="CTA" value={d.cta} onChange={(v) => setTemplateData((prev) => ({ ...prev, cta: v }))} />
        </div>
      );
    }
    const d = templateData as TravelData;
    return (
      <div className="space-y-3">
        <EditField label="Business Name" value={d.business_name} onChange={(v) => setTemplateData((prev) => ({ ...prev, business_name: v }))} />
        <EditField label="Destination" value={d.destination} onChange={(v) => setTemplateData((prev) => ({ ...prev, destination: v }))} />
        <EditField label="Offer Headline" value={d.offer_headline} onChange={(v) => setTemplateData((prev) => ({ ...prev, offer_headline: v }))} />
        <EditField label="Package Price" value={d.package_price} onChange={(v) => setTemplateData((prev) => ({ ...prev, package_price: v }))} />
        <EditField label="Duration" value={d.duration} onChange={(v) => setTemplateData((prev) => ({ ...prev, duration: v }))} />
        <EditField label="CTA" value={d.cta} onChange={(v) => setTemplateData((prev) => ({ ...prev, cta: v }))} />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-[1000px] px-6 py-8">
      <Button variant="ghost" size="sm" onClick={onBack} className="mb-4">
        <ArrowLeft className="h-4 w-4" /> Back to campaign
      </Button>
      <h1 className="text-2xl font-semibold text-neutral-900">
        Generate marketing assets
      </h1>
      <p className="mt-2 text-sm text-neutral-500">
        Assets are built from templates with your campaign data auto-injected.
      </p>

      <div className="my-6 flex items-center gap-4">
        {steps.map((s, i) => (
          <div key={s} className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <div
                className={cn(
                  "flex h-7 w-7 items-center justify-center rounded-full text-sm font-medium",
                  i < step
                    ? "bg-neutral-900 text-white"
                    : i === step
                      ? "border-2 border-neutral-900 text-neutral-900"
                      : "border border-neutral-200 text-neutral-400",
                )}
              >
                {i < step ? <Check className="h-4 w-4" /> : i + 1}
              </div>
              <span
                className={cn(
                  "text-sm",
                  i === step ? "text-neutral-900" : "text-neutral-400",
                )}
              >
                {s}
              </span>
            </div>
            {i < steps.length - 1 && (
              <div className="h-px w-8 bg-neutral-200" />
            )}
          </div>
        ))}
      </div>

      {step === 0 && (
        <div className="grid gap-6 sm:grid-cols-3">
          {(["instagram", "facebook", "tiktok"] as Platform[]).map((p) => (
            <PlatformPreviewCard
              key={p}
              platform={p}
              onSelect={(platform) => {
                setPlatform(platform);
                setStep(1);
              }}
            />
          ))}
        </div>
      )}

      {step === 1 && platform && (
        <div className="grid gap-6 md:grid-cols-[1fr_360px]">
          <div className="flex items-start justify-center pt-4">
            {renderPreview()}
          </div>
          <Card className="p-5">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-base font-semibold text-neutral-900">
                Edit content
              </h3>
              <Badge variant="secondary" className="text-xs">
                {platform === "tiktok" ? "9:16" : "1:1"}
              </Badge>
            </div>
            {renderEditFields()}
            <Separator className="my-5" />
            <div className="space-y-3">
              <Button
                onClick={handleDownload}
                className="w-full gap-2 bg-neutral-900 text-white hover:bg-neutral-800"
              >
                <Download className="h-4 w-4" /> Download PNG
              </Button>
              <Button
                variant="outline"
                onClick={() => setStep(0)}
                className="w-full gap-2"
              >
                <ArrowLeft className="h-4 w-4" /> Change format
              </Button>
            </div>
          </Card>
        </div>
      )}
    </div>
  );
}
