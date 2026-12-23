"use client";

import type { Platform, TravelData } from "@/app/lib/templates";
import { PLATFORM_DIMENSIONS } from "@/app/lib/templates";

interface Props {
  platform: Platform;
  data: TravelData;
}

export function TravelTemplate({ platform, data }: Props) {
  const dims = PLATFORM_DIMENSIONS[platform];
  const isVertical = dims.aspect === "vertical";

  const scrimHeight = Math.round(dims.height * (isVertical ? 0.55 : 0.6));
  const badgeSize = isVertical ? 28 : 22;

  return (
    <div
      style={{
        width: dims.width,
        height: dims.height,
        position: "relative",
        fontFamily: "'Inter', sans-serif",
        boxSizing: "border-box",
        overflow: "hidden",
        background: "#14313A",
      }}
    >
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: data.destination_photo
            ? `center/cover no-repeat url('${data.destination_photo}')`
            : "linear-gradient(135deg, #1a4a55, #0d252b)",
        }}
      >
        {!data.destination_photo && (
          <div
            style={{
              width: "100%",
              height: "100%",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              color: "#E8D9BE",
              fontSize: 96,
              fontWeight: 300,
              opacity: 0.2,
            }}
          >
            🏔️
          </div>
        )}
      </div>

      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          bottom: 0,
          height: scrimHeight,
          background: "linear-gradient(transparent, rgba(20,49,58,0.85))",
          pointerEvents: "none",
        }}
      />

      <div
        style={{
          position: "absolute",
          top: isVertical ? 32 : 24,
          left: isVertical ? 40 : 32,
          color: "#E8D9BE",
          fontSize: isVertical ? 16 : 14,
          fontWeight: 300,
          letterSpacing: 1,
          opacity: 0.6,
        }}
      >
        {data.business_name}
      </div>

      <div
        style={{
          position: "absolute",
          left: isVertical ? 60 : 48,
          right: isVertical ? 60 : 48,
          bottom: isVertical ? 140 : 110,
          display: "flex",
          flexDirection: "column",
          gap: isVertical ? 12 : 8,
        }}
      >
        <div
          style={{
            color: "#C97B4A",
            fontSize: isVertical ? 18 : 15,
            fontWeight: 600,
            letterSpacing: 3,
            textTransform: "uppercase",
          }}
        >
          {data.offer_headline}
        </div>

        <div
          style={{
            color: "#FFFFFF",
            fontSize: isVertical ? 56 : 44,
            fontWeight: 700,
            lineHeight: 1.1,
          }}
        >
          {data.destination}
        </div>
      </div>

      <div
        style={{
          position: "absolute",
          left: isVertical ? 60 : 48,
          bottom: isVertical ? 70 : 56,
          display: "flex",
          gap: 12,
        }}
      >
        <div
          style={{
            background: "#E8D9BE",
            color: "#14313A",
            padding: `${Math.round(badgeSize * 0.4)}px ${Math.round(badgeSize * 0.8)}px`,
            borderRadius: 999,
            fontSize: badgeSize * 0.55,
            fontWeight: 600,
            whiteSpace: "nowrap",
          }}
        >
          {data.duration}
        </div>
        <div
          style={{
            background: "#E8D9BE",
            color: "#14313A",
            padding: `${Math.round(badgeSize * 0.4)}px ${Math.round(badgeSize * 0.8)}px`,
            borderRadius: 999,
            fontSize: badgeSize * 0.55,
            fontWeight: 600,
            whiteSpace: "nowrap",
          }}
        >
          {data.package_price}
        </div>
      </div>

      <div
        style={{
          position: "absolute",
          bottom: isVertical ? 60 : 48,
          right: isVertical ? 60 : 48,
          border: "1.5px solid #FFFFFF",
          color: "#FFFFFF",
          padding: `${isVertical ? 14 : 12}px ${isVertical ? 32 : 28}px`,
          borderRadius: 999,
          fontSize: isVertical ? 20 : 17,
          fontWeight: 500,
          cursor: "pointer",
          background: "transparent",
        }}
      >
        {data.cta}
      </div>
    </div>
  );
}
