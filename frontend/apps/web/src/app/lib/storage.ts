export type Business = {
  id: string;
  business_name: string;
  category: string;
  description: string;
  location: string;
  logo_url?: string;
  price_range?: string;
  products: { name: string; image_url: string }[];
  facebook_url?: string;
  instagram_handle?: string;
  tiktok_handle?: string;
  website?: string;
  is_demo?: boolean;
  created_at: string;
};

export type Campaign = {
  id: string;
  business_id: string;
  goal: string;
  duration_days: number;
  audience_age_group: string;
  audience_gender: string;
  audience_location: string;
  audience_customer_type?: string;
  budget_npr: number;
  promotion_type: string;
  notes?: string;
  status: "draft" | "analyzing" | "complete" | "error";
  ai_campaign_name?: string;
  report?: Record<string, unknown>;
  created_at: string;
};

const BUSINESSES_KEY = "marketmind:businesses";
const CAMPAIGNS_KEY = "marketmind:campaigns";
const ACTIVE_BUSINESS_KEY = "marketmind:activeBusinessId";

export function getBusinesses(): Business[] {
  if (typeof window === "undefined") return [];
  const raw = localStorage.getItem(BUSINESSES_KEY);
  return raw ? JSON.parse(raw) : [];
}

export function getBusiness(id: string): Business | undefined {
  return getBusinesses().find((b) => b.id === id);
}

export function upsertBusiness(business: Business) {
  const all = getBusinesses();
  const idx = all.findIndex((b) => b.id === business.id);
  if (idx >= 0) all[idx] = business;
  else all.push(business);
  localStorage.setItem(BUSINESSES_KEY, JSON.stringify(all));
}

export function getCampaigns(businessId?: string): Campaign[] {
  if (typeof window === "undefined") return [];
  const raw = localStorage.getItem(CAMPAIGNS_KEY);
  const all: Campaign[] = raw ? JSON.parse(raw) : [];
  return businessId ? all.filter((c) => c.business_id === businessId) : all;
}

export function getCampaign(id: string): Campaign | undefined {
  if (typeof window === "undefined") return undefined;
  const raw = localStorage.getItem(CAMPAIGNS_KEY);
  const all: Campaign[] = raw ? JSON.parse(raw) : [];
  return all.find((c) => c.id === id);
}

export function saveCampaign(campaign: Campaign) {
  const raw = localStorage.getItem(CAMPAIGNS_KEY);
  const all: Campaign[] = raw ? JSON.parse(raw) : [];
  const idx = all.findIndex((c) => c.id === campaign.id);
  if (idx >= 0) all[idx] = campaign;
  else all.push(campaign);
  localStorage.setItem(CAMPAIGNS_KEY, JSON.stringify(all));
}

export function getActiveBusinessId(): string | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem(ACTIVE_BUSINESS_KEY);
}

export function setActiveBusinessId(id: string | null) {
  if (typeof window === "undefined") return;
  if (id) localStorage.setItem(ACTIVE_BUSINESS_KEY, id);
  else localStorage.removeItem(ACTIVE_BUSINESS_KEY);
}

export function getActiveBusiness(): Business | null {
  const id = getActiveBusinessId();
  return id ? getBusiness(id) ?? null : null;
}

export function deleteCampaign(id: string) {
  if (typeof window === "undefined") return;
  const raw = localStorage.getItem(CAMPAIGNS_KEY);
  const all: Campaign[] = raw ? JSON.parse(raw) : [];
  const filtered = all.filter((c) => c.id !== id);
  localStorage.setItem(CAMPAIGNS_KEY, JSON.stringify(filtered));
}

export function resetDemoData() {
  if (typeof window === "undefined") return;
  [BUSINESSES_KEY, CAMPAIGNS_KEY, ACTIVE_BUSINESS_KEY].forEach((k) => localStorage.removeItem(k));
}
