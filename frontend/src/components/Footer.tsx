import { useState } from "react";
import { Mail, MapPin, MessageCircle, Phone, Truck } from "lucide-react";
import type { MainCategory, StoreInfo } from "@/types/catalog";
import { api } from "@/lib/api";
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
    <footer className="bg-[#461133] text-[#F8ECE8]">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
          {/* Brand Column with Circle-Fitted Gold SR Logo + Text */}
          <div className="lg:col-span-4">
            <div className="inline-flex items-center gap-2.5">
              <div className="flex size-10 shrink-0 items-center justify-center overflow-hidden rounded-full border-2 border-[#D4A437] bg-[#0e0b09] p-0.5">
                <img
                  src="/images/logo-sr-gold.jpg"
                  alt="SR Gold Monogram"
                  className="h-full w-full rounded-full object-contain object-center"
                />
              </div>
              <span className="font-heading text-2xl font-bold text-white">
                Sabi Return Gifts
              </span>
            </div>

            <p className="mt-4 text-xs leading-relaxed text-[#F8ECE8]/90 sm:text-sm">
              {storeInfo.aboutSummary}
            </p>

            <div className="mt-5 space-y-2 text-xs text-[#F8ECE8]/90">
              <div className="flex items-center gap-2">
                <MapPin className="size-3.5 shrink-0 text-[#FDE68A]" aria-hidden="true" />
                <span>{storeInfo.contact.location}</span>
              </div>
              <div className="flex items-center gap-2">
                <Phone className="size-3.5 shrink-0 text-[#FDE68A]" aria-hidden="true" />
                <span>+91 93634 38753</span>
              </div>
              <div className="flex items-center gap-2">
                <Mail className="size-3.5 shrink-0 text-[#FDE68A]" aria-hidden="true" />
                <span>{storeInfo.contact.email}</span>
              </div>
              <div className="flex items-center gap-2">
                <Truck className="size-3.5 shrink-0 text-[#FDE68A]" aria-hidden="true" />
                <span>{storeInfo.panIndiaDelivery}</span>
              </div>
            </div>

            <Button
              variant="whatsapp"
              size="sm"
              className="mt-5"
              onClick={() => onOpenWhatsApp("General Return Gift Inquiry")}
            >
              <MessageCircle className="size-4" />
              WhatsApp: +91 93634 38753
            </Button>
          </div>

          {/* All Gift Categories Column */}
          <div className="lg:col-span-5">
            <h3 className="font-heading text-base font-bold uppercase tracking-wider text-white">
              All Gift Categories
            </h3>
            <div className="mt-4 grid grid-cols-2 gap-x-4 gap-y-2 text-xs">
              {categories.map((cat) => (
                <button
                  key={cat.slug}
                  type="button"
                  onClick={() => onSelectCategory(cat.slug)}
                  className="cursor-pointer text-left text-[#F8ECE8]/90 transition-colors hover:text-[#FDE68A]"
                >
                  {cat.name}
                </button>
              ))}
            </div>
          </div>

          {/* Newsletter */}
          <div className="lg:col-span-3">
            <h3 className="font-heading text-base font-bold uppercase tracking-wider text-white">
              Seasonal &amp; Corporate Catalogs
            </h3>
            <p className="mt-3 text-xs leading-relaxed text-[#F8ECE8]/90">
              Receive new product launch sheets, festive hamper pricing, and 5% member offers.
            </p>
            <form onSubmit={handleSubscribe} className="mt-4 space-y-2.5">
              <Input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your email"
                aria-label="Email address for catalog updates"
                className="border-white/25 bg-white/10 text-white placeholder:text-white/65 focus:border-[#FDE68A]"
              />
              <Button
                type="submit"
                variant="gold"
                size="sm"
                className="w-full"
                disabled={submitting}
              >
                {submitting ? "Subscribing..." : "Subscribe to Updates"}
              </Button>
            </form>
            {statusMessage && (
              <p className="mt-2 text-xs text-[#FDE68A]">{statusMessage}</p>
            )}
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-3 border-t border-white/15 pt-6 text-xs text-[#F8ECE8]/80 sm:flex-row">
          <p>
            &copy; {new Date().getFullYear()} {storeInfo.brandName}. Established{" "}
            {storeInfo.established}.
          </p>
          <div className="flex items-center gap-4">
            <p className="font-medium text-[#FDE68A]">{storeInfo.closingStatement}</p>
            {onOpenAdmin && (
              <button
                type="button"
                onClick={onOpenAdmin}
                className="cursor-pointer rounded border border-white/30 px-2.5 py-1 text-[11px] font-semibold text-white transition-colors hover:bg-white/10"
              >
                Admin Portal
              </button>
            )}
          </div>
        </div>
      </div>
    </footer>
  );
}
