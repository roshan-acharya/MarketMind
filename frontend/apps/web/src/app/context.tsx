"use client";

import { createContext, useContext, useState, useCallback, useMemo, useEffect, type ReactNode } from "react";
import { emptyProfile, type BusinessProfile, type CampaignReport } from "@/app/lib/data";
import { getBusiness } from "@/app/lib/api";
import type { ApiBusiness } from "@/app/lib/api";

const ACTIVE_BUSINESS_KEY = "marketmind:activeBusinessId";
const PROFILE_CACHE_KEY = "marketmind:profileCache";

export interface CampaignFormData {
  goal: string;
  duration: string;
  ageGroup: string;
  gender: string;
  location: string;
  customerType: string;
  budget: string;
  promotionType: string;
  notes: string;
}

interface AppState {
  profile: BusinessProfile;
  setProfile: (p: BusinessProfile) => void;
  onboarded: boolean;
  setOnboarded: (v: boolean) => void;
  activeBusinessId: string | null;
  switchBusiness: (id: string) => void;
  duration: string;
  setDuration: (d: string) => void;
  campaignFormData: CampaignFormData | null;
  setCampaignFormData: (d: CampaignFormData | null) => void;
  liveReport: CampaignReport | null;
  setLiveReport: (r: CampaignReport | null) => void;
}

const AppContext = createContext<AppState | null>(null);

function loadActiveBusinessId(): string | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem(ACTIVE_BUSINESS_KEY);
}

function saveActiveBusinessId(id: string) {
  if (typeof window === "undefined") return;
  localStorage.setItem(ACTIVE_BUSINESS_KEY, id);
}

function loadProfileCache(): BusinessProfile | null {
  if (typeof window === "undefined") return null;
  const raw = localStorage.getItem(PROFILE_CACHE_KEY);
  if (!raw) return null;
  try { return JSON.parse(raw) as BusinessProfile; } catch { return null; }
}

function saveProfileCache(p: BusinessProfile) {
  if (typeof window === "undefined") return;
  localStorage.setItem(PROFILE_CACHE_KEY, JSON.stringify(p));
}

function apiBusinessToProfile(b: ApiBusiness): BusinessProfile {
  return {
    name: b.business_name,
    category: b.category,
    description: b.description,
    location: b.location,
    products: b.products,
    priceRange: b.price_range,
    facebook: b.facebook_url,
    instagram: b.instagram_handle,
    tiktok: b.tiktok_handle,
    website: b.website,
  };
}

export function AppProvider({ children }: { children: ReactNode }) {
  const [profile, setProfileState] = useState<BusinessProfile>(emptyProfile);
  const [onboarded, setOnboardedState] = useState(false);

  useEffect(() => {
    const cached = loadProfileCache();
    if (cached) {
      setProfileState(cached);
      setOnboardedState(true);
    }
  }, []);
  const [duration, setDuration] = useState("7 days");
  const [campaignFormData, setCampaignFormData] = useState<CampaignFormData | null>(null);
  const [liveReport, setLiveReport] = useState<CampaignReport | null>(null);

  const activeBusinessId = loadActiveBusinessId();

  const setProfile = useCallback((p: BusinessProfile) => {
    setProfileState(p);
    saveProfileCache(p);
  }, []);

  const setOnboarded = useCallback((v: boolean) => {
    setOnboardedState(v);
  }, []);

  const switchBusiness = useCallback(async (id: string) => {
    saveActiveBusinessId(id);
    try {
      const biz = await getBusiness(id);
      const p = apiBusinessToProfile(biz);
      setProfileState(p);
      saveProfileCache(p);
      setOnboardedState(true);
    } catch {
      setProfileState(emptyProfile);
      setOnboardedState(false);
    }
  }, []);

  const value = useMemo(
    () => ({
      profile,
      setProfile,
      onboarded,
      setOnboarded,
      activeBusinessId,
      switchBusiness,
      duration,
      setDuration,
      campaignFormData,
      setCampaignFormData,
      liveReport,
      setLiveReport,
    }),
    [
      profile, setProfile, onboarded, setOnboarded,
      activeBusinessId, switchBusiness,
      duration, setDuration,
      campaignFormData, setCampaignFormData,
      liveReport, setLiveReport,
    ],
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useAppState() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useAppState must be used within AppProvider");
  return ctx;
}
