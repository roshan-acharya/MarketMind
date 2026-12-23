export type Impact = "positive" | "negative" | "high" | "medium" | "low";

export interface ProductItem {
  name: string;
  image_url: string;
}

export interface BusinessProfile {
  name: string;
  category: string;
  description: string;
  location: string;
  products: ProductItem[];
  priceRange: string;
  facebook?: string;
  instagram?: string;
  tiktok?: string;
  website?: string;
}

export const emptyProfile: BusinessProfile = {
  name: "",
  category: "",
  description: "",
  location: "",
  products: [],
  priceRange: "",
};

export const businessCategories = [
  "Fashion & Clothing",
  "Restaurant",
  "Cafe",
  "Beauty Salon",
  "Jewelry",
  "Travel",
  "Local Services",
  "Electronics",
  "Grocery",
];

export const priceRanges = [
  "Under NPR 1,000",
  "NPR 1,000 – 3,000",
  "NPR 2,000 – 8,000",
  "NPR 8,000 – 20,000",
  "NPR 20,000+",
];

export const promotionTypes = [
  "Discount Offer",
  "Festival Promotion",
  "New Product Launch",
  "Limited Time Offer",
  "Free Delivery",
  "Bundle Offer",
  "Brand Awareness",
  "Clearance Sale",
];

export interface Campaign {
  id: string;
  name: string;
  status: "Active" | "Draft" | "Completed";
  score: number;
  date: string;
  objective: string;
  festival: string;
}

export type CampaignReport = {
  name: string;
  objective: string;
  duration: string;
  priority: "High" | "Medium" | "Low";
  confidence: number;
  opportunity: string;
  score: number;
  scoreBreakdown: { label: string; value: number; color: string }[];
  weather: { temp: string; condition: string; impact: Impact };
  festival: { name: string; daysRemaining: number; demand: string };
  trend: { keyword: string; change: string; direction: string; arrow: string; series: number[] };
  recommendedProduct: { name: string; reason: string };
  recommendedProducts: RankedProduct[];
  platforms: { name: string; value: number; color: string }[];
  budget: { total: number; items: { label: string; value: number; color: string }[] };
  timeline: { day: string; title: string }[];
  reasons: string[];
  contentCalendar: CalendarEntry[];
  businessName: string;
  location: string;
  promotionType: string;
  reel: {
    idea: string;
    hook: string;
    structure: { time: string; title: string }[];
    duration: string;
    cta: string;
    caption: string;
    hashtags: string[];
  };
};

export const campaignGoals = [
  "Increase Sales",
  "Brand Awareness",
  "Clear Inventory",
  "Launch New Product",
  "Grow Followers",
  "Drive Store Visits",
];

export const durationOptions = ["3 days", "7 days", "14 days", "30 days", "Custom"];

export type Demand = "High" | "Medium" | "Low";

export interface RankedProduct {
  rank: number;
  name: string;
  demand: Demand;
  trend: "up" | "flat" | "down";
  reason: string;
}

export type ContentType = "Reel" | "Post" | "Story";

export interface CalendarEntry {
  id: string;
  dayLabel: string;
  type: ContentType;
  product: string;
  hook: string;
  caption: string;
  cta: string;
  structure?: { time: string; title: string }[];
  note?: string;
}

export interface CalendarGroup {
  label: string;
  entries: CalendarEntry[];
}

const reelStructure = [
  { time: "0–3 sec", title: "Attention hook" },
  { time: "3–10 sec", title: "Product showcase" },
  { time: "10–15 sec", title: "Offer + CTA" },
];

const dayNames = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

const ideaBank: { type: ContentType; product: string; hook: string; caption: string; cta: string; note?: string }[] = [
  { type: "Reel", product: "Product", hook: "Check this out.", caption: "See what's new.", cta: "Shop Now" },
  { type: "Post", product: "Product", hook: "Three ways to style it.", caption: "Find your look.", cta: "Learn More", note: "Carousel post" },
  { type: "Story", product: "Product", hook: "Limited stock left.", caption: "Don't miss out.", cta: "Tap to shop", note: "Story with countdown sticker" },
  { type: "Reel", product: "Product", hook: "Quick look at our top pick.", caption: "Customer favourite.", cta: "Visit us" },
  { type: "Post", product: "Product", hook: "Customer favourite of the week.", caption: "Real reviews.", cta: "Tag us" },
];

export function generateContentCalendar(duration: string): CalendarGroup[] {
  const dayCount =
    duration === "3 days" ? 3 : duration === "7 days" ? 7 : duration === "14 days" ? 14 : 30;

  const makeEntry = (index: number, dayLabel: string): CalendarEntry => {
    const idea = ideaBank[index % ideaBank.length]!;
    return {
      id: `entry-${dayLabel}-${index}`,
      dayLabel,
      type: idea.type,
      product: idea.product,
      hook: idea.hook,
      caption: idea.caption,
      cta: idea.cta,
      structure: idea.type === "Reel" ? reelStructure : undefined,
      note: idea.type !== "Reel" ? idea.note : undefined,
    };
  };

  if (dayCount <= 7) {
    return [{
      label: "",
      entries: Array.from({ length: dayCount }, (_, i) => makeEntry(i, `Day ${i + 1} · ${dayNames[i % 7]}`)),
    }];
  }

  const weeks = Math.ceil(dayCount / 7);
  const perWeek = 4;
  return Array.from({ length: weeks }, (_, w) => ({
    label: `Week ${w + 1}`,
    entries: Array.from({ length: perWeek }, (_, i) => {
      const day = w * 7 + i * 2 + 1;
      if (day > dayCount) return null;
      return makeEntry(w * perWeek + i, `Day ${day}`);
    }).filter(Boolean) as CalendarEntry[],
  }));
}

export const analysisSteps = [
  "Checking weather",
  "Scanning festival calendar",
  "Reading search trends",
  "Reviewing tourism trends",
  "Building your report",
];

export interface PromptItem {
  id: string;
  type: string;
  title: string;
  prompt: string;
  tools: string[];
}

export const allTools = [
  "ChatGPT",
  "Gemini",
  "Canva AI",
  "Midjourney",
  "Adobe Firefly",
  "Runway",
  "Kling",
  "Veo",
];

export interface AssetPlatform {
  id: string;
  name: string;
  label: string;
  ratio: string;
  aspect: string;
}

export const assetPlatforms: AssetPlatform[] = [
  { id: "instagram", name: "Instagram", label: "Instagram", ratio: "1:1", aspect: "square" },
  { id: "facebook", name: "Facebook", label: "Facebook", ratio: "1:1", aspect: "square" },
  { id: "tiktok", name: "TikTok", label: "TikTok", ratio: "9:16", aspect: "vertical" },
];

export type TemplateCategory = "clothing" | "food" | "travel";

export const templateCategories: { id: TemplateCategory; label: string; emoji: string }[] = [
  { id: "clothing", label: "Clothing & Fashion", emoji: "👗" },
  { id: "food", label: "Food & Restaurant", emoji: "🍽️" },
  { id: "travel", label: "Travel & Tourism", emoji: "✈️" },
];

export function businessCategoryToTemplate(category: string): TemplateCategory {
  const lower = category.toLowerCase();
  if (lower.includes("fashion") || lower.includes("clothing") || lower.includes("jewelry")) return "clothing";
  if (lower.includes("restaurant") || lower.includes("cafe") || lower.includes("food")) return "food";
  if (lower.includes("travel") || lower.includes("tourism") || lower.includes("hotel")) return "travel";
  return "clothing";
}
