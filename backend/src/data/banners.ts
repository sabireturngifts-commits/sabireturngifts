import type {
  AnnouncementItem,
  Banner,
  Testimonial,
  VideoReel,
} from "../types/catalog.js";

export const defaultBannersData: Banner[] = [
  {
    id: "banner-member-5-offer",
    title: "Sign in, save 5% on every order",
    subtitle:
      "For signed-in customers — unlock instant 5% member pricing across customised photocover chocolates, traditional tamboolam sets, kids return gifts, and corporate hampers.",
    badgeText: "FOR SIGNED-IN CUSTOMERS • 5% MEMBER OFF",
    ctaLabel: "Sign In & Save 5%",
    navigationTarget: "action:signin",
    displayOrder: 1,
    isActive: true,
    createdAt: "2026-12-01T00:00:00.000Z",
  },
  {
    id: "banner-photocover-special",
    title: "Signature Customised Photocover Chocolates",
    subtitle:
      "Turn cherished photographs, names, and celebration dates into custom-wrapped milk chocolate keepsakes. Free digital proof before printing.",
    badgeText: "Bestseller Offer • MOQ 25",
    ctaLabel: "Explore Photocover Chocolates",
    navigationTarget: "category:chocolates-sweets",
    displayOrder: 2,
    isActive: true,
    createdAt: "2026-12-01T00:00:00.000Z",
  },
  {
    id: "banner-wedding-tamboolam",
    title: "Traditional Tamboolam & Silk Potli Collections",
    subtitle:
      "Curated brass manjal-kumkum sets, embroidered potli bags, and custom gift tags crafted for weddings, seemantham, and valaikappu.",
    badgeText: "Festive & Wedding Specials",
    ctaLabel: "Shop Traditional Gifts",
    navigationTarget: "category:traditional-and-religious-gifts",
    displayOrder: 3,
    isActive: true,
    createdAt: "2026-12-01T00:00:00.000Z",
  },
  {
    id: "banner-corporate-hampers",
    title: "Corporate & Milestone Gift Hampers Across India",
    subtitle:
      "Bespoke executive gift boxes, custom logo engraving, and pan-India multi-address dispatch for teams and client events.",
    badgeText: "Bulk Corporate Pricing",
    ctaLabel: "View Gift Hampers",
    navigationTarget: "category:premium-gift-hampers",
    displayOrder: 4,
    isActive: true,
    createdAt: "2026-12-01T00:00:00.000Z",
  },
];

export const defaultAnnouncementsData: AnnouncementItem[] = [
  {
    id: "ann-1",
    text: "In-stock return gifts dispatched across India in 24–48 hrs",
    linkTarget: "#how-it-works",
    ctaLabel: "See why",
    displayOrder: 1,
    isActive: true,
  },
  {
    id: "ann-2",
    text: "Saw a gift photo? Customise with your own family photo & date",
    linkTarget: "action:whatsapp",
    ctaLabel: "Send on WhatsApp",
    displayOrder: 2,
    isActive: true,
  },
  {
    id: "ann-3",
    text: "Sign in to unlock flat 5% Member Discount on every celebration order",
    linkTarget: "action:signin",
    ctaLabel: "Sign in now",
    displayOrder: 3,
    isActive: true,
  },
  {
    id: "ann-4",
    text: "Wedding, Seemantham, Birthday & Corporate bulk gifting starts at 25 pcs",
    linkTarget: "#occasions",
    ctaLabel: "Plan return gifts",
    displayOrder: 4,
    isActive: true,
  },
];

export const defaultVideoReelsData: VideoReel[] = [
  {
    id: "reel-1",
    title: "Customised Photocover Chocolates",
    subtitle: "Signature satin-wrapped 40g bars with your family photo & date",
    linkedProductSlug: "signature-photocover-milk-chocolate-bars",
    linkedCategorySlug: "chocolates-sweets",
    displayOrder: 1,
    isActive: true,
    createdAt: "2026-12-01T00:00:00.000Z",
  },
  {
    id: "reel-2",
    title: "Brass Manjal Kumkum Tamboolam",
    subtitle: "Traditional South Indian wedding & seemantham return gifts",
    linkedProductSlug: "auspicious-brass-manjal-kumkum-tamboolam-set",
    linkedCategorySlug: "traditional-and-religious-gifts",
    displayOrder: 2,
    isActive: true,
    createdAt: "2026-12-01T00:00:00.000Z",
  },
  {
    id: "reel-3",
    title: "Embroidered Silk Potli Bags",
    subtitle: "Festive pearl-tassel potlis ready for custom thank-you tags",
    linkedProductSlug: "embroidered-silk-potli-bag-tamboolam-pouch",
    linkedCategorySlug: "bags-and-pouches",
    displayOrder: 3,
    isActive: true,
    createdAt: "2026-12-01T00:00:00.000Z",
  },
  {
    id: "reel-4",
    title: "Kids 7-in-1 Stationery Combos",
    subtitle: "Useful birthday & school event return gift packs",
    linkedProductSlug: "customised-7-in-1-scholar-stationery-gift-set",
    linkedCategorySlug: "stationery-gifts",
    displayOrder: 4,
    isActive: true,
    createdAt: "2026-12-01T00:00:00.000Z",
  },
  {
    id: "reel-5",
    title: "Executive Corporate Gift Hampers",
    subtitle: "Custom logo flasks, diaries & assorted praline boxes",
    linkedProductSlug: "executive-midnight-navy-corporate-gift-hamper",
    linkedCategorySlug: "premium-gift-hampers",
    displayOrder: 5,
    isActive: true,
    createdAt: "2026-12-01T00:00:00.000Z",
  },
];

export const defaultTestimonialsData: Testimonial[] = [
  {
    id: "rev-1",
    author: "Priya Natarajan",
    city: "Chennai",
    occasion: "Seemantham Return Gifts",
    quote:
      "Ordered 180 customised photocover chocolates and silk potli bags. Every wrapper had sharp print quality and arrived neatly sorted two days ahead of our function.",
    rating: 5,
    isActive: true,
    displayOrder: 1,
  },
  {
    id: "rev-2",
    author: "Karthik Subramanian",
    city: "Bengaluru",
    occasion: "Corporate Onboarding Hampers",
    quote:
      "The executive gift hampers looked refined and understated. Brand engraving on the flasks and custom welcome cards were handled smoothly.",
    rating: 5,
    isActive: true,
    displayOrder: 2,
  },
  {
    id: "rev-3",
    author: "Meenakshi Sundaram",
    city: "Coimbatore",
    occasion: "Wedding Tamboolam",
    quote:
      "The brass manjal-kumkum tamboolam sets were packed securely with zero transit damage. Guests appreciated the thoughtful presentation.",
    rating: 5,
    isActive: true,
    displayOrder: 3,
  },
  {
    id: "rev-4",
    author: "Ananya Krishnan",
    city: "Hyderabad",
    occasion: "1st Birthday Celebration",
    quote:
      "Paired the photocover chocolates with the 7-in-1 stationery kits for 90 guests. Easy customisation proof process and reliable pan-India shipping.",
    rating: 5,
    isActive: true,
    displayOrder: 4,
  },
];
