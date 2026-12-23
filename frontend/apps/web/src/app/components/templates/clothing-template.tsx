"use client";

import type { Platform, ClothingData } from "@/app/lib/templates";
import { PLATFORM_DIMENSIONS } from "@/app/lib/templates";

interface Props {
  platform: Platform;
  data: ClothingData;
}

export function ClothingTemplate({ platform, data }: Props) {
  const dims = PLATFORM_DIMENSIONS[platform];
  const isVertical = dims.aspect === "vertical";

  return (
    <div
      style={{
        width: dims.width,
        height: dims.height,
        position: "relative",
        background: "#6B1420",
        fontFamily: "'Inter', sans-serif",
        boxSizing: "border-box",
        overflow: "hidden",
      }}
    >
      <div
        style={{
          position: "absolute",
          inset: 24,
          border: "2px solid #D4A017",
          pointerEvents: "none",
        }}
      />

      <div
        style={{
          position: "absolute",
          top: isVertical ? 64 : 56,
          left: 56,
          right: 56,
          display: "flex",
          alignItems: "center",
          gap: 12,
        }}
      >
        <div
          style={{
            width: 48,
            height: 48,
            borderRadius: "50%",
            background: "#D4A017",
          }}
        />
        <span
          style={{
            color: "#FBF7F0",
            fontSize: 22,
            letterSpacing: 1,
            textTransform: "uppercase",
          }}
        >
          {data.business_name}
        </span>
      </div>

      <div
        style={{
          position: "absolute",
          top: isVertical ? 200 : 160,
          left: isVertical ? 120 : 160,
          right: isVertical ? 120 : 160,
          height: isVertical ? 780 : 480,
          borderRadius: 12,
          border: "1px solid #D4A017",
          overflow: "hidden",
          background: data.product_photo
            ? `#8a8a8a center/cover no-repeat url('${data.product_photo}')`
            : "linear-gradient(135deg, #8a2a30, #5a1018)",
        }}
      >
        {!data.product_photo && (
          <div
            style={{
              width: "100%",
              height: "100%",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              color: "#D4A017",
              fontSize: 64,
              fontWeight: 700,
              opacity: 0.3,
            }}
          >
            📸
          </div>
        )}
      </div>

      <div
        style={{
          position: "absolute",
          top: isVertical ? 170 : 130,
          right: isVertical ? 100 : 130,
          width: 120,
          height: 120,
          borderRadius: "50%",
          background: "#D4A017",
          color: "#6B1420",
          fontWeight: 700,
          fontSize: 22,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          textAlign: "center",
          lineHeight: 1.1,
        }}
      >
        {data.discount}
      </div>

      <div
        style={{
          position: "absolute",
          top: isVertical ? 1100 : 690,
          left: 80,
          right: 80,
          textAlign: "center",
          fontFamily: "'Playfair Display', serif",
          color: "#D4A017",
          fontSize: isVertical ? 52 : 44,
          letterSpacing: 2,
        }}
      >
        {data.offer_headline}
      </div>

      <div
        style={{
          position: "absolute",
          top: isVertical ? 1180 : 760,
          left: 80,
          right: 80,
          textAlign: "center",
          color: "#FBF7F0",
          fontSize: isVertical ? 36 : 30,
        }}
      >
        {data.product_name}
      </div>

      <div
        style={{
          position: "absolute",
          top: isVertical ? 1280 : 850,
          left: "50%",
          transform: "translateX(-50%)",
          background: "#D4A017",
          color: "#6B1420",
          fontWeight: 700,
          fontSize: isVertical ? 28 : 24,
          padding: isVertical ? "20px 56px" : "18px 48px",
          borderRadius: 999,
          whiteSpace: "nowrap",
        }}
      >
        {data.cta}
      </div>

      <div
        style={{
          position: "absolute",
          bottom: isVertical ? 50 : 40,
          left: 0,
          right: 0,
          textAlign: "center",
          color: "#FBF7F0",
          opacity: 0.7,
          fontSize: isVertical ? 18 : 16,
          letterSpacing: 1,
        }}
      >
        {data.business_name} · {data.location}
      </div>
    </div>
  );
}
