import type { ComboPreset } from "../types/catalog.js";

export const defaultCombosData: ComboPreset[] = [
  {
    id: "combo-wedding-hamper",
    title: "Wedding & Muhurtham Gift Box",
    subtitle:
      "Pick personalised keepsakes, traditional tamboolam accents, and chocolates to pack into one custom wedding return gift box.",
    badgeText: "Wedding Favourite",
    minBoxQty: 25,
    displayOrder: 1,
    isActive: true,
    createdAt: "2026-01-01T00:00:00.000Z",
    elements: [
      {
        id: "ce-wed-choco",
        name: "Photocover Chocolate Bar",
        price: 55,
        description: "Custom couple photo & date wrapper",
        isActive: true,
      },
      {
        id: "ce-wed-potli",
        name: "Embroidered Silk Potli Pouch",
        price: 85,
        description: "Festive zari drawstring pouch",
        isActive: true,
      },
      {
        id: "ce-wed-diya",
        name: "Antique Brass Kamal Diya",
        price: 110,
        description: "Traditional puja keepsake lamp",
        isActive: true,
      },
      {
        id: "ce-wed-Kumkum",
        name: "Haldi & Kumkum Twin Box",
        price: 45,
        description: "Tamboolam sacred essentials",
        isActive: true,
      },
      {
        id: "ce-wed-box",
        name: "Gold Foil Rigid Gift Box",
        price: 40,
        description: "Customised celebration packaging box",
        isActive: true,
      },
    ],
  },
  {
    id: "combo-kids-birthday",
    title: "Kids Birthday Surprise Box",
    subtitle:
      "Mix chocolates, stationery, and creative DIY toys into your child's custom birthday return gift pack.",
    badgeText: "Birthday Hit",
    minBoxQty: 20,
    displayOrder: 2,
    isActive: true,
    createdAt: "2026-01-01T00:00:00.000Z",
    elements: [
      {
        id: "ce-kid-choco",
        name: "Birthday Photo Chocolate Bar",
        price: 45,
        description: "Printed with child's photo & name",
        isActive: true,
      },
      {
        id: "ce-kid-stationery",
        name: "Theme Pencil & Ruler Set",
        price: 60,
        description: "Cartoon & pastel school utility",
        isActive: true,
      },
      {
        id: "ce-kid-keychain",
        name: "Acrylic Name Keychain",
        price: 50,
        description: "Bag charm tag with thank-you card",
        isActive: true,
      },
      {
        id: "ce-kid-bottle",
        name: "Mini Sipper / Tumbler",
        price: 125,
        description: "BPA-free fun travel bottle",
        isActive: true,
      },
    ],
  },
  {
    id: "combo-festive-corporate",
    title: "Corporate & Housewarming Hamper",
    subtitle:
      "Curate premium steel utility, chocolates, and branded packaging tailored for housewarmings & office events.",
    badgeText: "Premium Custom",
    minBoxQty: 20,
    displayOrder: 3,
    isActive: true,
    createdAt: "2026-01-01T00:00:00.000Z",
    elements: [
      {
        id: "ce-corp-tumbler",
        name: "Stainless Steel Tumbler Set",
        price: 165,
        description: "Mirror-finish everyday utility",
        isActive: true,
      },
      {
        id: "ce-corp-frame",
        name: "Resin & Photo Keepsake Frame",
        price: 140,
        description: "Handcrafted celebration keepsake",
        isActive: true,
      },
      {
        id: "ce-corp-truffles",
        name: "Assorted Almond Chocolate Pack",
        price: 90,
        description: "Rich cocoa almond bites",
        isActive: true,
      },
      {
        id: "ce-corp-tag",
        name: "Logo Ribbon & Branded Sleeve",
        price: 30,
        description: "Custom company or family crest",
        isActive: true,
      },
    ],
  },
];
