export type Platform = "instagram" | "facebook" | "tiktok";
export type TemplateCategory = "clothing" | "food" | "travel";
export type Aspect = "square" | "vertical";

export const PLATFORM_DIMENSIONS: Record<Platform, { width: number; height: number; aspect: Aspect }> = {
  instagram: { width: 1080, height: 1080, aspect: "square" },
  facebook: { width: 1080, height: 1080, aspect: "square" },
  tiktok: { width: 1080, height: 1920, aspect: "vertical" },
};

export interface ClothingData {
  business_name: string;
  location: string;
  product_name: string;
  product_photo: string;
  offer_headline: string;
  discount: string;
  cta: string;
}

export interface FoodData {
  business_name: string;
  location: string;
  dish_name: string;
  dish_photo: string;
  offer_headline: string;
  price: string;
  cta: string;
}

export interface TravelData {
  business_name: string;
  destination: string;
  destination_photo: string;
  offer_headline: string;
  package_price: string;
  duration: string;
  cta: string;
}

export type TemplateData = ClothingData | FoodData | TravelData;

export function getDefaultClothingData(overrides?: Partial<ClothingData>): ClothingData {
  return {
    business_name: "ABC Fashion",
    location: "Kathmandu",
    product_name: "Traditional Kurta",
    product_photo: "",
    offer_headline: "DASHAIN SPECIAL OFFER",
    discount: "30% OFF",
    cta: "Shop Now",
    ...overrides,
  };
}

export function getDefaultFoodData(overrides?: Partial<FoodData>): FoodData {
  return {
    business_name: "Kathmandu Coffee House",
    location: "Thamel, Kathmandu",
    dish_name: "Himalayan Cold Brew",
    dish_photo: "",
    offer_headline: "MONSOON SPECIAL",
    price: "NPR 250",
    cta: "Order Now",
    ...overrides,
  };
}

export function getDefaultTravelData(overrides?: Partial<TravelData>): TravelData {
  return {
    business_name: "Himalayan Trek Agency",
    destination: "Everest Base Camp",
    destination_photo: "",
    offer_headline: "TREKKING SEASON IS HERE",
    package_price: "NPR 45,000",
    duration: "12 Days / 11 Nights",
    cta: "Book Now",
    ...overrides,
  };
}
