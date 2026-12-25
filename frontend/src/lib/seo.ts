declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
  }
}

const SITE_URL = "https://sabireturngifts.com";
let lastTrackedPath: string | null = null;
const DEFAULT_TITLE =
  "Sabi Return Gifts | Customised Return Gifts & Photocover Chocolates Across India";
const DEFAULT_DESCRIPTION =
  "Thoughtfully customised return gifts, photo-cover chocolates, traditional tamboolam sets, kids birthday favours, and corporate hampers delivered across Tamil Nadu & India.";
const DEFAULT_IMAGE = `${SITE_URL}/images/logo-sr-gold.webp`;

function upsertMeta(attr: "name" | "property", key: string, content: string) {
  let el = document.querySelector(`meta[${attr}="${key}"]`) as HTMLMetaElement | null;
  if (!el) {
    el = document.createElement("meta");
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute("content", content);
}

function upsertCanonical(href: string) {
  let link = document.querySelector('link[rel="canonical"]') as HTMLLinkElement | null;
  if (!link) {
    link = document.createElement("link");
    link.setAttribute("rel", "canonical");
    document.head.appendChild(link);
  }
  link.setAttribute("href", href);
}

export function applyRouteSeo(options: {
  title?: string;
  description?: string;
  path?: string;
  image?: string;
  noindex?: boolean;
  productJsonLd?: {
    name: string;
    description: string;
    price: number;
    inStock: boolean;
    image?: string;
    sku?: string;
    rating?: number;
    reviewCount?: number;
    url: string;
  } | null;
}) {
  const title = options.title || DEFAULT_TITLE;
  const description = options.description || DEFAULT_DESCRIPTION;
  const path = options.path || "/";
  const canonical = `${SITE_URL}${path}`;
  const image = options.image || DEFAULT_IMAGE;

  document.title = title;
  upsertMeta("name", "description", description);
  upsertMeta("name", "robots", options.noindex ? "noindex, nofollow" : "index, follow");
  upsertMeta("property", "og:title", title);
  upsertMeta("property", "og:description", description);
  upsertMeta("property", "og:url", canonical);
  upsertMeta("property", "og:image", image);
  upsertMeta("name", "twitter:title", title);
  upsertMeta("name", "twitter:description", description);
  upsertMeta("name", "twitter:image", image);
  upsertCanonical(canonical);

  // Track SPA storefront page views in GA4 (skip admin/noindex routes & duplicate re-renders)
  if (!options.noindex && !path.startsWith("/admin") && path !== lastTrackedPath) {
    lastTrackedPath = path;
    if (typeof window.gtag === "function") {
      window.gtag("event", "page_view", {
        page_path: path,
        page_title: title,
        page_location: canonical,
      });
    }
  }

  // Inject or remove dynamic Product JSON-LD structured data
  const scriptId = "sabi-product-jsonld";
  const existing = document.getElementById(scriptId);
  if (options.productJsonLd) {
    const p = options.productJsonLd;
    const payload: Record<string, unknown> = {
      "@context": "https://schema.org",
      "@type": "Product",
      name: p.name,
      description: p.description,
      image: p.image || DEFAULT_IMAGE,
      sku: p.sku || undefined,
      brand: { "@type": "Brand", name: "Sabi Return Gifts" },
      offers: {
        "@type": "Offer",
        url: p.url,
        priceCurrency: "INR",
        price: p.price,
        availability: p.inStock
          ? "https://schema.org/InStock"
          : "https://schema.org/OutOfStock",
      },
    };
    if (p.rating && p.rating > 0) {
      payload.aggregateRating = {
        "@type": "AggregateRating",
        ratingValue: p.rating,
        reviewCount: Math.max(1, p.reviewCount || 12),
      };
    }
    const script = (existing as HTMLScriptElement | null) || document.createElement("script");
    script.id = scriptId;
    script.type = "application/ld+json";
    script.textContent = JSON.stringify(payload);
    if (!existing) document.head.appendChild(script);
  } else if (existing) {
    existing.remove();
  }
}
