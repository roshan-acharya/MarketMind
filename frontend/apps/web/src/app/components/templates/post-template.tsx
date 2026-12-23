"use client";

import { forwardRef } from "react";
import type { Platform, TemplateCategory, ClothingData, FoodData, TravelData } from "@/app/lib/templates";
import { ClothingTemplate } from "./clothing-template";
import { FoodTemplate } from "./food-template";
import { TravelTemplate } from "./travel-template";

export interface PostTemplateProps {
  category: TemplateCategory;
  platform: Platform;
  data: ClothingData | FoodData | TravelData;
}

export const PostTemplate = forwardRef<HTMLDivElement, PostTemplateProps>(
  function PostTemplate({ category, platform, data }, ref) {
    const dims =
      platform === "tiktok"
        ? { width: 1080, height: 1920 }
        : { width: 1080, height: 1080 };

    return (
      <div
        ref={ref}
        style={{
          width: dims.width,
          height: dims.height,
          flexShrink: 0,
          lineHeight: 1.2,
        }}
      >
        {category === "clothing" && (
          <ClothingTemplate platform={platform} data={data as ClothingData} />
        )}
        {category === "food" && (
          <FoodTemplate platform={platform} data={data as FoodData} />
        )}
        {category === "travel" && (
          <TravelTemplate platform={platform} data={data as TravelData} />
        )}
      </div>
    );
  },
);
