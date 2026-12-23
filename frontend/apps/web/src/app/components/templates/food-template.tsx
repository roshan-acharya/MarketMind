"use client";

import type { Platform, FoodData } from "@/app/lib/templates";
import { PLATFORM_DIMENSIONS } from "@/app/lib/templates";

interface Props {
  platform: Platform;
  data: FoodData;
}

export function FoodTemplate({ platform, data }: Props) {
  const dims = PLATFORM_DIMENSIONS[platform];
  const isVertical = dims.aspect === "vertical";

  const photoHeight = isVertical ? 1440 : 700;
  const panelTop = photoHeight;
  const panelHeight = dims.height - panelTop;

  return (
    <div
      style={{
        width: dims.width,
        height: dims.height,
        position: "relative",
        fontFamily: "'Manrope', sans-serif",
        boxSizing: "border-box",
        overflow: "hidden",
        background: "#2B2420",
      }}
    >
      <div
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          right: 0,
          height: photoHeight,
          overflow: "hidden",
          background: data.dish_photo
            ? `center/cover no-repeat url('${data.dish_photo}')`
            : "linear-gradient(135deg, #C1502E, #8a3a1e)",
        }}
      >
        {!data.dish_photo && (
          <div
            style={{
              width: "100%",
              height: "100%",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              color: "#FBF4E9",
              fontSize: 80,
              fontWeight: 700,
              opacity: 0.3,
            }}
          >
            🍽️
          </div>
        )}
      </div>

      <div
        style={{
          position: "absolute",
          top: panelTop,
          left: 0,
          right: 0,
          height: panelHeight,
          background: "#2B2420",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          padding: isVertical ? "40px 60px" : "32px 48px",
          boxSizing: "border-box",
        }}
      >
        <div
          style={{
            color: "#E0A930",
            fontSize: isVertical ? 20 : 16,
            fontWeight: 700,
            letterSpacing: 4,
            textTransform: "uppercase",
            marginBottom: isVertical ? 16 : 12,
          }}
        >
          {data.offer_headline}
        </div>

        <div
          style={{
            color: "#FBF4E9",
            fontSize: isVertical ? 44 : 36,
            fontWeight: 700,
            textAlign: "center",
            lineHeight: 1.2,
            marginBottom: isVertical ? 20 : 16,
          }}
        >
          {data.dish_name}
        </div>
      </div>

      <div
        style={{
          position: "absolute",
          top: panelTop - (isVertical ? 50 : 40),
          left: "50%",
          transform: "translateX(-50%)",
          width: isVertical ? 130 : 110,
          height: isVertical ? 130 : 110,
          borderRadius: "50%",
          background: "#E0A930",
          color: "#2B2420",
          fontWeight: 800,
          fontSize: isVertical ? 22 : 18,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          textAlign: "center",
          lineHeight: 1.1,
          padding: 8,
          boxSizing: "border-box",
        }}
      >
        {data.price}
      </div>

      <div
        style={{
          position: "absolute",
          bottom: isVertical ? 60 : 48,
          left: "50%",
          transform: "translateX(-50%)",
          background: "#E0A930",
          color: "#2B2420",
          fontWeight: 700,
          fontSize: isVertical ? 26 : 22,
          padding: isVertical ? "18px 56px" : "16px 48px",
          borderRadius: 999,
          whiteSpace: "nowrap",
        }}
      >
        {data.cta}
      </div>

      <div
        style={{
          position: "absolute",
          bottom: isVertical ? 20 : 16,
          left: 0,
          right: 0,
          textAlign: "center",
          color: "#FBF4E9",
          opacity: 0.6,
          fontSize: isVertical ? 16 : 14,
        }}
      >
        {data.business_name} · {data.location}
      </div>
    </div>
  );
}
