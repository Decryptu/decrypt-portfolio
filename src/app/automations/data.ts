export interface Subscription {
  readonly defaultPrice: number;
  readonly id: string;
  readonly name: string;
}

// Typical annual prices in USD. Adjust here to change the calculator defaults.
export const subscriptions: readonly Subscription[] = [
  { defaultPrice: 4000, id: "shutterstock", name: "Shutterstock" },
  { defaultPrice: 3000, id: "getty", name: "Getty Images" },
  { defaultPrice: 2400, id: "adobe-stock", name: "Adobe Stock" },
  { defaultPrice: 1200, id: "istock", name: "iStock" },
  { defaultPrice: 2000, id: "depositphotos", name: "Depositphotos" },
  { defaultPrice: 300, id: "iconscout", name: "Iconscout" },
  { defaultPrice: 468, id: "envato", name: "Envato Elements" },
  { defaultPrice: 294, id: "freepik", name: "Freepik Premium+" },
  { defaultPrice: 120, id: "flaticon", name: "Flaticon" },
  { defaultPrice: 192, id: "figma", name: "Figma (per seat)" },
  { defaultPrice: 360, id: "canva", name: "Canva Pro Teams" },
  { defaultPrice: 1200, id: "creative-cloud", name: "Adobe Creative Cloud" },
  { defaultPrice: 576, id: "midjourney", name: "Midjourney Pro" },
  { defaultPrice: 300, id: "chatgpt-team", name: "ChatGPT Team" },
  { defaultPrice: 300, id: "claude-team", name: "Claude Team" },
  { defaultPrice: 912, id: "runway", name: "Runway Unlimited" },
  { defaultPrice: 828, id: "zapier", name: "Zapier Team" },
  { defaultPrice: 3588, id: "elevenlabs", name: "ElevenLabs Scale" },
] as const;

export const SAVINGS_RATIO = 0.92 as const;
