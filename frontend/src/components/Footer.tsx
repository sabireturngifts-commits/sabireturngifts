import { useState } from "react";
import { Mail, MapPin, MessageCircle, Phone, Truck } from "lucide-react";
import type { MainCategory, StoreInfo } from "@/types/catalog";
import { api } from "@/lib/api";
import { ChocolateMelt } from "@/components/ChocolateMelt";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

interface FooterProps {
  storeInfo: StoreInfo;
  categories: MainCategory[];
  onSelectCategory: (slug: string) => void;
  onOpenWhatsApp: (context?: string) => void;
  onOpenAdmin?: () => void;
}

export function Footer({
  storeInfo,
  categories,
  onSelectCategory,
  onOpenWhatsApp,
  onOpenAdmin,
}: FooterProps) {
  const [email, setEmail] = useState("");
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    setSubmitting(true);
    try {
      const res = await api.subscribeNewsletter(email);
      setStatusMessage(res.message);
      setEmail("");
    } catch (err) {
      setStatusMessage(err instanceof Error ? err.message : "Could not subscribe.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <footer className="relative overflow-x-clip bg-[#593C3B] text-[#FFF5F2]">
        <ChocolateMelt
          variant="mixed"
          drips={22}
          length={44}
          barHeight={18}
          cornerRadius={0}
          fallingDrops={true}
        />
        <div className="relative z-[3] mx-auto max-w-7xl px-4 pt-20 pb-14 sm:px-6 sm:pt-24 lg:px-8 lg:pt-24 lg:pb-16">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
            {/* Brand Column */}
            <div className="lg:col-span-4">
              <div className="inline-flex items-center gap-2.5">
                <div className="flex size-10 shrink-0 items-center justify-center overflow-hidden rounded-full border border-[#D9A69C]/60 bg-[#0e0b09] p-0.5">
                  <img
                    src="/images/logo-sr-gold.webp"
                    alt="SR Gold Monogram"
                    loading="lazy"
                    decoding="async"
                    className="h-full w-full rounded-full object-contain object-center"
                  />
                </div>
                <span className="font-heading text-2xl font-semibold text-[#FFF5F2]">
                  Sabi Return Gifts
                </span>
              </div>

              <p className="mt-4 max-w-sm text-sm leading-relaxed text-[#FFF5F2]/80">
                {storeInfo.aboutSummary}
              </p>

              <div className="mt-5 space-y-2 text-xs text-[#FFF5F2]/85">
                <div className="flex items-center gap-2.5">
                  <MapPin className="size-3.5 shrink-0 text-[#D9A69C]" />
                  <span>{storeInfo.contact.location}</span>
                </div>
                <div className="flex items-center gap-2.5">
                  <Phone className="size-3.5 shrink-0 text-[#D9A69C]" />
                  <span>+91 93634 38753</span>
                </div>
                <div className="flex items-center gap-2.5">
                  <Mail className="size-3.5 shrink-0 text-[#D9A69C]" />
                  <span>{storeInfo.contact.email}</span>
                </div>
                <div className="flex items-center gap-2.5">
                  <Truck className="size-3.5 shrink-0 text-[#D9A69C]" />
                  <span>{storeInfo.panIndiaDelivery}</span>
                </div>
              </div>
            </div>

            {/* Categories Ledger */}
            <div className="lg:col-span-4">
              <h3 className="text-[11px] font-semibold tracking-[0.18em] text-[#D9A69C] uppercase">
                Gift Collections
              </h3>
              <ul className="mt-4 grid grid-cols-2 gap-x-4 gap-y-2.5 text-sm">
                {categories.map((cat) => (
                  <li key={cat.slug}>
                    <button
                      type="button"
                      onClick={() => onSelectCategory(cat.slug)}
                      className="cursor-pointer text-left text-[#FFF5F2]/85 transition-colors hover:text-[#D9A69C]"
                    >
                      {cat.name}
                    </button>
                  </li>
                ))}
              </ul>
            </div>

            {/* Catalog Updates & Direct Support */}
            <div className="lg:col-span-4">
              <h3 className="text-[11px] font-semibold tracking-[0.18em] text-[#D9A69C] uppercase">
                Receive Seasonal Catalogs
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-[#FFF5F2]/80">
                Get new photocover chocolate designs, festival hampers, and bulk pricing sheets.
              </p>
              <form onSubmit={handleSubscribe} className="mt-4 flex gap-2">
                <Input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Your email address"
                  className="h-10 border-[#D9A69C]/40 bg-[#432C2B] text-[#FFF5F2] placeholder:text-[#FFF5F2]/55 focus:border-[#D9A69C]"
                />
                <Button
                  type="submit"
                  disabled={submitting}
                  className="bg-[#D9A69C] px-4 text-[#593C3B] hover:bg-white"
                >
                  {submitting ? "..." : "Join"}
                </Button>
              </form>
              {statusMessage && (
                <p className="mt-2 text-xs text-[#D9A69C]">{statusMessage}</p>
              )}

              <div className="mt-6">
                <Button
                  variant="whatsapp"
                  size="sm"
                  onClick={() => onOpenWhatsApp("General Return Gift Inquiry")}
                >
                  <MessageCircle className="size-4" />
                  Chat on WhatsApp: +91 93634 38753
                </Button>
              </div>
            </div>
          </div>

          <div className="mt-12 flex flex-col items-center justify-between gap-3 border-t border-[#FFF5F2]/15 pt-6 text-xs text-[#FFF5F2]/70 sm:flex-row">
            <p>© {new Date().getFullYear()} Sabi Return Gifts. All rights reserved.</p>
            <div className="flex items-center gap-5">
              <span>Customised Return Gifts Across India</span>
              {onOpenAdmin && (
                <button
                  type="button"
                  onClick={onOpenAdmin}
                  className="cursor-pointer underline hover:text-white"
                >
                  Admin
                </button>
              )}
            </div>
          </div>
        </div>
      </footer>
  );
}
