import type { Business, Campaign } from "./storage";

function categoryStyleHint(category: string): string {
  if (category.includes("Cloth") || category.includes("Fashion")) return "festive, maroon and gold, traditional";
  if (category.includes("Restaurant") || category.includes("Cafe")) return "warm, appetite-driven, photo-forward";
  return "cinematic, scenic, photo-led";
}

export interface GeneratedPrompt {
  id: string;
  type: string;
  title: string;
  prompt: string;
  tools: string[];
}

export function generatePromptCards(business: Business, campaign: Campaign): GeneratedPrompt[] {
  const report = campaign.report ?? {};
  const products = (report as { recommended_products?: Array<{ product_name: string }> }).recommended_products;
  const top = products?.[0];
  const topProductName = top?.product_name ?? (business.products[0] ? (typeof business.products[0] === 'string' ? business.products[0] : business.products[0].name) : "Product");
  const style = categoryStyleHint(business.category);
  const location = business.location;

  return [
    {
      id: `prompt-${campaign.id}-1`,
      type: "Poster Generation",
      title: `${business.business_name} Promo Poster`,
      prompt: `A promotional poster for ${business.business_name} (${business.category}) in ${location}, featuring ${topProductName}. Style: ${style}.`,
      tools: ["Midjourney", "Canva AI", "Adobe Firefly"],
    },
    {
      id: `prompt-${campaign.id}-2`,
      type: "Product Photography",
      title: `${topProductName} Product Shot`,
      prompt: `Professional product photography of ${topProductName} for ${business.business_name}, ${style} lighting and styling.`,
      tools: ["Midjourney", "Adobe Firefly"],
    },
    {
      id: `prompt-${campaign.id}-3`,
      type: "Video Generation",
      title: `${business.business_name} Promo Clip`,
      prompt: `A short promotional video for ${business.business_name}'s ${topProductName}, ${style} mood, ending on a clear call to action.`,
      tools: ["Runway", "Kling", "Veo"],
    },
    {
      id: `prompt-${campaign.id}-4`,
      type: "Caption",
      title: `${business.business_name} Instagram Caption`,
      prompt: `Write an Instagram caption for ${business.business_name} promoting ${topProductName}, tone: ${style}.`,
      tools: ["ChatGPT", "Gemini"],
    },
    {
      id: `prompt-${campaign.id}-5`,
      type: "Reel Script",
      title: `${topProductName} Reel Script`,
      prompt: `Write a 15-second Reel script for ${business.business_name} featuring ${topProductName}: hook, showcase, CTA.`,
      tools: ["ChatGPT", "Gemini"],
    },
  ];
}
