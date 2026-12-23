const API_HOST = process.env.NEXT_PUBLIC_API_HOST || "http://localhost:8000";

export interface ApiBusiness {
  id: string;
  business_name: string;
  category: string;
  industry: string;
  location: string;
  products: { name: string; image_url: string }[];
  target_customer: string;
  description: string;
  price_range: string;
  facebook_url: string;
  instagram_handle: string;
  tiktok_handle: string;
  website: string;
  created_at: string;
}

export interface ApiCampaign {
  id: string;
  business_id: string;
  goal: string;
  start_date: string;
  end_date: string;
  budget: number;
  promotion_type: string | null;
  age_group: string;
  gender: string;
  target_location: string;
  customer_type: string;
  notes: string | null;
  status: string;
  report: Record<string, unknown> | null;
  created_at: string;
}

interface ApiError {
  detail: string;
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${API_HOST}${path}`, {
    ...init,
    headers: { "Content-Type": "application/json", ...init?.headers },
  });
  if (!res.ok) {
    let detail = `HTTP ${res.status}`;
    try {
      const err = (await res.json()) as ApiError;
      if (err.detail) detail = err.detail;
    } catch {}
    throw new Error(detail);
  }
  return res.json() as Promise<T>;
}

export function createBusiness(data: {
  business_name: string;
  category: string;
  industry: string;
  location: string;
  products: { name: string; image_url: string }[];
  target_customer: string;
  description?: string;
  price_range?: string;
  facebook_url?: string;
  instagram_handle?: string;
  tiktok_handle?: string;
  website?: string;
}): Promise<ApiBusiness> {
  return request("/businesses", { method: "POST", body: JSON.stringify(data) });
}

export function getBusiness(id: string): Promise<ApiBusiness> {
  return request(`/businesses/${id}`);
}

export function createCampaign(data: {
  business_id: string;
  goal: string;
  start_date: string;
  end_date: string;
  budget: number;
  promotion_type?: string | null;
  age_group?: string;
  gender?: string;
  target_location?: string;
  customer_type?: string;
  notes?: string | null;
}): Promise<ApiCampaign> {
  return request("/campaigns", { method: "POST", body: JSON.stringify(data) });
}

export function getCampaigns(businessId: string): Promise<ApiCampaign[]> {
  return request(`/campaigns?business_id=${encodeURIComponent(businessId)}`);
}

export function getCampaign(id: string): Promise<ApiCampaign> {
  return request(`/campaigns/${id}`);
}

export function deleteApiCampaign(id: string): Promise<{ deleted: boolean; campaign_id: string }> {
  return request(`/campaigns/${id}`, { method: "DELETE" });
}
