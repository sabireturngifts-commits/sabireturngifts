import { useState } from "react";
import { ChevronDown, ChevronUp, MessageCircle } from "lucide-react";
import type { CustomerUser } from "@/types/catalog";
import { api } from "@/lib/api";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { buildWhatsAppUrl, cn } from "@/lib/utils";

interface WhatsAppModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  contextLabel?: string;
  customer?: CustomerUser | null;
  onRequireAuth?: (reason: string, pendingAction: () => void) => void;
}

const OCCASION_OPTIONS = [
  "Wedding",
  "Baby shower",
  "Housewarming",
  "Birthday",
  "Corporate",
  "Pooja / festival",
  "Other",
];

const QUANTITY_OPTIONS = [
  "25 to 50",
  "50 to 100",
  "100 to 300",
  "300 to 500",
  "500+",
];

export function WhatsAppModal({
  open,
  onOpenChange,
  contextLabel,
  customer,
  onRequireAuth,
}: WhatsAppModalProps) {
  const [occasion, setOccasion] = useState("Wedding");
  const [quantity, setQuantity] = useState("50 to 100");
  const [city, setCity] = useState("");
  const [eventDate, setEventDate] = useState("");
  const [extraNote, setExtraNote] = useState("");
  const [showPreview, setShowPreview] = useState(false);

  const builtMessage = [
    "Hello Sabi Return Gifts,",
    customer
      ? `Customer: ${customer.name} (${customer.email})${customer.phone ? ` • ${customer.phone}` : ""}`
      : null,
    contextLabel ? `I am looking at: ${contextLabel}` : "I would like a return gift quote.",
    `Occasion: ${occasion}`,
    `Quantity: ${quantity} pcs`,
    city.trim() ? `Delivery city / pincode: ${city.trim()}` : null,
    eventDate ? `Event date: ${eventDate}` : null,
    extraNote.trim() ? `Note: ${extraNote.trim()}` : null,
  ]
    .filter(Boolean)
    .join("\n");

  const dispatchWhatsAppInquiry = () => {
    void api
      .submitWhatsAppInquiry({
        name: customer?.name,
        email: customer?.email,
        phone: customer?.phone,
        occasion,
        quantityText: quantity,
        city: city.trim(),
        eventDate: eventDate || undefined,
        contextLabel,
        notes: extraNote.trim() || undefined,
      })
      .catch(() => {});
    const url = buildWhatsAppUrl(builtMessage);
    window.open(url, "_blank", "noopener,noreferrer");
    onOpenChange(false);
  };

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customer && onRequireAuth) {
      onOpenChange(false);
      onRequireAuth(
        "Sign in or create an account to send your WhatsApp gift inquiry and save it to your profile.",
        dispatchWhatsAppInquiry
      );
      return;
    }
    dispatchWhatsAppInquiry();
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg">
        <DialogTitle className="font-heading text-2xl font-bold text-[#332725]">
          Chat with us on WhatsApp
        </DialogTitle>
        <DialogDescription className="mt-1 text-xs text-[#6F5A56]">
          3 quick taps so we reply with the right gift options (+91 93634 38753)
        </DialogDescription>

        {contextLabel && (
          <div className="mt-3 rounded-md border border-[#EBDCD7] bg-[#FFFFFF] px-3.5 py-2 text-xs font-medium text-[#332725]">
            You are looking at: <strong className="font-semibold">{contextLabel}</strong>
          </div>
        )}

        <form onSubmit={handleSend} className="mt-4 space-y-4">
          <div>
            <div className="text-xs font-semibold text-[#332725]">Occasion *</div>
            <div className="mt-2 flex flex-wrap gap-2">
              {OCCASION_OPTIONS.map((opt) => (
                <button
                  key={opt}
                  type="button"
                  onClick={() => setOccasion(opt)}
                  className={cn(
                    "cursor-pointer rounded-full border px-3 py-1 text-xs font-medium transition-colors",
                    occasion === opt
                      ? "border-[#593C3B] bg-[#593C3B] text-[#FFF5F2]"
                      : "border-[#EBDCD7] bg-[#FFFFFF] text-[#564441] hover:border-[#593C3B]/35 hover:bg-[#FFFFFF]"
                  )}
                >
                  {opt}
                </button>
              ))}
            </div>
          </div>

          <div>
            <div className="text-xs font-semibold text-[#332725]">
              Quantity * <span className="font-normal text-[#6F5A56]">(minimum 25)</span>
            </div>
            <div className="mt-2 flex flex-wrap gap-2">
              {QUANTITY_OPTIONS.map((opt) => (
                <button
                  key={opt}
                  type="button"
                  onClick={() => setQuantity(opt)}
                  className={cn(
                    "cursor-pointer rounded-full border px-3 py-1 text-xs font-medium transition-colors",
                    quantity === opt
                      ? "border-[#593C3B] bg-[#593C3B] text-[#FFF5F2]"
                      : "border-[#EBDCD7] bg-[#FFFFFF] text-[#564441] hover:border-[#593C3B]/35 hover:bg-[#FFFFFF]"
                  )}
                >
                  {opt}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label htmlFor="wa-city" className="block text-xs font-semibold text-[#332725]">
              Delivery city or pincode *{" "}
              <span className="font-normal text-[#6F5A56]">(date optional)</span>
            </label>
            <div className="mt-2 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              <Input
                id="wa-city"
                required
                value={city}
                onChange={(e) => setCity(e.target.value)}
                placeholder="City or pincode"
              />
              <Input
                type="date"
                aria-label="Event date"
                value={eventDate}
                onChange={(e) => setEventDate(e.target.value)}
              />
            </div>
          </div>

          <div>
            <Input
              value={extraNote}
              onChange={(e) => setExtraNote(e.target.value)}
              placeholder="Anything else? (custom photo wrapper, tag text, etc.)"
              aria-label="Additional WhatsApp inquiry note"
            />
          </div>

          <div>
            <button
              type="button"
              onClick={() => setShowPreview((p) => !p)}
              className="inline-flex cursor-pointer items-center gap-1 text-xs font-semibold text-[#332725] hover:underline"
            >
              {showPreview ? (
                <ChevronUp className="size-3.5" />
              ) : (
                <ChevronDown className="size-3.5" />
              )}
              Preview your WhatsApp message
            </button>
            {showPreview && (
              <pre className="mt-2 rounded-md border border-[#EBDCD7] bg-[#FFF5F2] p-3 font-sans text-xs whitespace-pre-wrap text-[#564441]">
                {builtMessage}
              </pre>
            )}
          </div>

          <Button type="submit" variant="whatsapp" size="lg" className="w-full">
            <MessageCircle className="size-4" />
            Send on WhatsApp
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
