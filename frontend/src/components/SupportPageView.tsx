import { useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  ChevronDown,
  Clock,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  Truck,
} from "lucide-react";
import { motion } from "motion/react";
import type { CustomerUser, MainCategory, StoreInfo } from "@/types/catalog";
import { api } from "@/lib/api";
import { ChocolateMelt } from "@/components/ChocolateMelt";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

interface SupportPageViewProps {
  storeInfo: StoreInfo;
  categories: MainCategory[];
  customer: CustomerUser | null;
  memberDiscountPercent?: number;
  onBackHome: () => void;
  onSelectCategory: (slug: string) => void;
  onOpenWhatsApp: (context?: string) => void;
}

const DELIVERY_CITIES = [
  "Chennai",
  "Coimbatore",
  "Madurai",
  "Trichy",
  "Bengaluru",
  "Hyderabad",
  "Mumbai",
  "Pune",
  "Delhi NCR",
  "All India Courier",
];

export function SupportPageView({
  storeInfo,
  categories,
  customer,
  memberDiscountPercent = 5,
  onBackHome,
  onSelectCategory,
  onOpenWhatsApp,
}: SupportPageViewProps) {
  const [openFaq, setOpenFaq] = useState<number>(0);

  const [customerName, setCustomerName] = useState(customer?.name ?? "");
  const [phone, setPhone] = useState(customer?.phone ?? "");
  const [email, setEmail] = useState(customer?.email ?? "");
  const [occasion, setOccasion] = useState("Wedding / Muhurtham");
  const [quantity, setQuantity] = useState("100");
  const [budgetPerPiece, setBudgetPerPiece] = useState("Rs. 50 – Rs. 100");
  const [eventDate, setEventDate] = useState("");
  const [city, setCity] = useState("Chennai");
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  const [notes, setNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submittedRef, setSubmittedRef] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const faqs = [
    {
      q: "What is the minimum order quantity (MOQ)?",
      a: "Most customised return gifts start from 10–25 pieces, and larger photocover chocolate bars can be ordered in smaller counts. Orders of 50+, 100+, or 250+ pieces unlock direct wholesale pricing slabs.",
    },
    {
      q: "How does custom photocover design approval work?",
      a: "After you share your photo, name, and event date on WhatsApp, our design studio prepares a digital wrapper proof and sends it to you for confirmation. Printing begins only after you approve the artwork.",
    },
    {
      q: "How quickly do you dispatch across India?",
      a: "Once design artwork is approved, orders are printed, carefully packed in protective boxes, and dispatched within 2–4 business days across Tamil Nadu and India.",
    },
    {
      q: `How do I get the ${memberDiscountPercent}% member discount?`,
      a: `Simply sign in with Google or Email from the top bar. Your ${memberDiscountPercent}% discount applies automatically on every eligible item, and your cart stays synced across devices.`,
    },
    {
      q: "Do you provide GST invoices for corporate orders?",
      a: "Yes. We handle corporate onboarding kits, dealer meets, and festival hampers with custom logo branding and proper GST billing.",
    },
  ];

  const guides = [
    {
      index: "01",
      title: "Seemantham & Baby Shower Planning",
      summary:
        "Pair traditional brass kumkum sets and silk potlis with customised baby photocover chocolates for thoughtful tamboolam bags.",
      target: "traditional-and-religious-gifts",
    },
    {
      index: "02",
      title: "Photocover Photo Resolution Tips",
      summary:
        "Choose bright, well-framed portrait photos so names, borders, and celebration dates print sharp and vibrant on every wrapper.",
      target: "chocolates-sweets",
    },
    {
      index: "03",
      title: "Kids Birthday Return Gifts",
      summary:
        "Combine practical 7-in-1 stationery kits, DIY craft packs, and custom chocolate sleeves that both children and parents appreciate.",
      target: "kids-return-gifts",
    },
    {
      index: "04",
      title: "Corporate & Bulk Budgets",
      summary:
        "Structure quantities and per-piece tiers for conferences, festive gifts, and employee welcomes with custom logo packaging.",
      target: "premium-gift-hampers",
    },
  ];

  const toggleCategoryTag = (name: string) => {
    setSelectedCategories((prev) =>
      prev.includes(name) ? prev.filter((item) => item !== name) : [...prev, name]
    );
  };

  const handleSubmitQuote = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSubmitting(true);
    try {
      const res = await api.submitInquiry({
        name: customerName.trim(),
        phone: phone.trim(),
        email: email.trim(),
        occasion,
        categoryInterest: selectedCategories.join(", ") || "All Categories",
        estimatedQuantity: Number(quantity) || 50,
        eventDate: eventDate || undefined,
        budgetPerGift: budgetPerPiece,
        notes: [city.trim() ? `City: ${city.trim()}` : "", notes.trim()]
          .filter(Boolean)
          .join(" • "),
      });
      setSubmittedRef(res.inquiry.id);
      setNotes("");
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : "Could not submit your inquiry right now."
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-[#FFF5F2] pb-20">
      {/* Header */}
      <section className="border-b border-[#EBDCD7] bg-[#FFFFFF] py-12 sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <button
            type="button"
            onClick={onBackHome}
            className="inline-flex cursor-pointer items-center gap-1.5 text-xs font-medium text-[#6F5A56] transition-colors hover:text-[#593C3B]"
          >
            <ArrowLeft className="size-3.5" />
            Home / Support
          </button>

          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45 }}
            className="mt-5 flex flex-col justify-between gap-6 lg:flex-row lg:items-end"
          >
            <div className="max-w-2xl">
              <p className="text-[11px] font-semibold tracking-[0.2em] text-[#593C3B] uppercase">
                Customer Care &amp; Bulk Desk
              </p>
              <h1 className="mt-2 font-heading text-3xl font-semibold text-[#332725] sm:text-5xl">
                How can we help your celebration?
              </h1>
              <p className="mt-3 text-sm leading-relaxed text-[#564441] sm:text-base">
                Reach our team directly on WhatsApp, request a tailored bulk quote, or
                check answers on customization, timelines, and pan-India delivery.
              </p>
            </div>

            <Button
              variant="whatsapp"
              size="lg"
              className="w-fit shrink-0"
              onClick={() => onOpenWhatsApp("Support & Bulk Inquiry")}
            >
              <MessageCircle className="size-4" />
              WhatsApp: +91 93634 38753
            </Button>
          </motion.div>
        </div>
      </section>

      {/* Contact Strip + Bulk Quote Form */}
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
          {/* Left: Direct Studio Contacts */}
          <div className="space-y-8 lg:col-span-4">
            <div className="relative space-y-5 overflow-visible rounded-lg border border-[#EBDCD7] bg-[#FFFFFF] px-6 pt-12 pb-6">
              <ChocolateMelt
                drips={5}
                length={24}
                barHeight={12}
                cornerRadius={8}
                fallingDrops={true}
              />
              <h2 className="relative z-[3] font-heading text-xl font-medium text-[#332725]">
                Direct Contact
              </h2>

              <div className="relative z-[3] space-y-4 text-sm text-[#564441]">
                <div className="flex items-start gap-3">
                  <Phone className="mt-0.5 size-4 shrink-0 text-[#593C3B]" />
                  <div>
                    <div className="font-semibold text-[#332725]">Phone / WhatsApp</div>
                    <p>+91 93634 38753</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Mail className="mt-0.5 size-4 shrink-0 text-[#593C3B]" />
                  <div>
                    <div className="font-semibold text-[#332725]">Email</div>
                    <p>{storeInfo.contact.email}</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <MapPin className="mt-0.5 size-4 shrink-0 text-[#593C3B]" />
                  <div>
                    <div className="font-semibold text-[#332725]">Studio</div>
                    <p>{storeInfo.contact.location}</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Clock className="mt-0.5 size-4 shrink-0 text-[#593C3B]" />
                  <div>
                    <div className="font-semibold text-[#332725]">Support Hours</div>
                    <p>Mon – Sat, 9:30 AM – 8:00 PM IST</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Truck className="mt-0.5 size-4 shrink-0 text-[#593C3B]" />
                  <div>
                    <div className="font-semibold text-[#332725]">Shipping</div>
                    <p>{storeInfo.panIndiaDelivery}</p>
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-[#F9ECE8] p-6">
              <p className="text-[11px] font-semibold tracking-[0.16em] text-[#593C3B] uppercase">
                Delivery Coverage
              </p>
              <p className="mt-2.5 text-xs leading-relaxed text-[#564441]">
                {DELIVERY_CITIES.join("  ·  ")}
              </p>
            </div>
          </div>

          {/* Right: Bulk Quote & Custom Order Form */}
          <div className="relative overflow-visible rounded-lg border border-[#EBDCD7] bg-[#FFFFFF] px-6 pt-14 pb-6 sm:px-8 sm:pt-16 sm:pb-8 lg:col-span-8">
            <ChocolateMelt
              drips={10}
              length={28}
              barHeight={12}
              cornerRadius={8}
              fallingDrops={true}
            />
            <h2 className="relative z-[3] font-heading text-2xl font-medium text-[#332725]">
              Request a Bulk or Custom Quote
            </h2>
            <p className="relative z-[3] mt-1 text-xs text-[#6F5A56] sm:text-sm">
              Share your event details and guest count — our team replies with tailored
              options, mockups, and wholesale slabs.
            </p>

            {submittedRef ? (
              <div className="mt-6 border-l-2 border-[#593C3B] bg-[#F9ECE8] p-6">
                <div className="flex items-center gap-2 text-[#593C3B]">
                  <CheckCircle2 className="size-5" />
                  <span className="font-heading text-lg font-medium">
                    Inquiry Received
                  </span>
                </div>
                <p className="mt-2 text-sm text-[#332725]">
                  Reference: <strong>{submittedRef}</strong>. Our team will reach out
                  shortly on WhatsApp/phone with curated recommendations.
                </p>
                <div className="mt-4 flex flex-wrap gap-3">
                  <Button
                    variant="whatsapp"
                    size="sm"
                    onClick={() =>
                      onOpenWhatsApp(`Bulk Inquiry Ref: ${submittedRef} (${occasion})`)
                    }
                  >
                    <MessageCircle className="size-4" />
                    Follow Up on WhatsApp
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setSubmittedRef(null)}
                  >
                    Send Another Inquiry
                  </Button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmitQuote} className="mt-6 space-y-4">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="text-xs font-medium text-[#332725]">
                      Your Name *
                    </label>
                    <Input
                      required
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      placeholder="Full name"
                      className="mt-1"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-medium text-[#332725]">
                      WhatsApp / Phone Number *
                    </label>
                    <Input
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+91 98XXXXXXXX"
                      className="mt-1"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="text-xs font-medium text-[#332725]">Email</label>
                    <Input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@example.com"
                      className="mt-1"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-medium text-[#332725]">City</label>
                    <Input
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      placeholder="Chennai / Coimbatore / Bengaluru"
                      className="mt-1"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                  <div>
                    <label className="text-xs font-medium text-[#332725]">Occasion</label>
                    <select
                      value={occasion}
                      onChange={(e) => setOccasion(e.target.value)}
                      className="mt-1 h-10 w-full rounded-sm border border-[#DEC9C2] bg-white px-3 text-sm text-[#332725] focus:border-[#593C3B] focus:outline-none"
                    >
                      <option>Wedding / Muhurtham</option>
                      <option>Seemantham / Baby Shower</option>
                      <option>Birthday / Kids Event</option>
                      <option>Housewarming / Pooja</option>
                      <option>Corporate / Dealer Meet</option>
                      <option>Festival Gifting</option>
                      <option>Other Celebration</option>
                    </select>
                  </div>
                  <div>
                    <label className="text-xs font-medium text-[#332725]">
                      Approx. Quantity
                    </label>
                    <Input
                      type="number"
                      min={10}
                      value={quantity}
                      onChange={(e) => setQuantity(e.target.value)}
                      className="mt-1"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-medium text-[#332725]">
                      Event Date
                    </label>
                    <Input
                      type="date"
                      value={eventDate}
                      onChange={(e) => setEventDate(e.target.value)}
                      className="mt-1"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-xs font-medium text-[#332725]">
                    Preferred Budget per Piece
                  </label>
                  <select
                    value={budgetPerPiece}
                    onChange={(e) => setBudgetPerPiece(e.target.value)}
                    className="mt-1 h-10 w-full rounded-sm border border-[#DEC9C2] bg-white px-3 text-sm text-[#332725] focus:border-[#593C3B] focus:outline-none"
                  >
                    <option>Under Rs. 50</option>
                    <option>Rs. 50 – Rs. 100</option>
                    <option>Rs. 100 – Rs. 200</option>
                    <option>Rs. 200 – Rs. 500</option>
                    <option>Above Rs. 500</option>
                  </select>
                </div>

                {categories.length > 0 && (
                  <div>
                    <label className="text-xs font-medium text-[#332725]">
                      Interested Categories (Optional)
                    </label>
                    <div className="mt-2 flex flex-wrap gap-2">
                      {categories.slice(0, 10).map((cat) => {
                        const active = selectedCategories.includes(cat.name);
                        return (
                          <button
                            key={cat.slug}
                            type="button"
                            onClick={() => toggleCategoryTag(cat.name)}
                            className={cn(
                              "cursor-pointer rounded-sm border px-3 py-1 text-xs font-medium transition-colors",
                              active
                                ? "border-[#593C3B] bg-[#593C3B] text-[#FFF5F2]"
                                : "border-[#DEC9C2] bg-[#FFF5F2] text-[#332725] hover:border-[#593C3B]"
                            )}
                          >
                            {cat.name}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                <div>
                  <label className="text-xs font-medium text-[#332725]">
                    Additional Notes / Wrapper Ideas
                  </label>
                  <textarea
                    rows={3}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Share theme colours, photo print requirements, or custom text ideas..."
                    className="mt-1 w-full rounded-sm border border-[#DEC9C2] bg-white px-3 py-2 text-sm text-[#332725] placeholder:text-[#8C7773] focus:border-[#593C3B] focus:outline-none"
                  />
                </div>

                {errorMsg && (
                  <p className="text-xs font-medium text-red-700">{errorMsg}</p>
                )}

                <div className="flex flex-wrap items-center gap-3 pt-1">
                  <Button type="submit" disabled={submitting} size="lg">
                    {submitting ? "Submitting..." : "Submit Bulk Inquiry"}
                  </Button>
                  <span className="text-xs text-[#6F5A56]">
                    Average response time: under 2 hours during business hours
                  </span>
                </div>
              </form>
            )}
          </div>
        </div>
      </section>

      {/* FAQ Accordion */}
      <section className="border-t border-[#EBDCD7] bg-[#FFFFFF] py-14 sm:py-18">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <p className="text-[11px] font-semibold tracking-[0.18em] text-[#593C3B] uppercase">
              Questions
            </p>
            <h2 className="mt-1.5 font-heading text-2xl font-medium text-[#332725] sm:text-3xl">
              Frequently Asked Questions
            </h2>
          </div>

          <div className="mt-8 divide-y divide-[#EBDCD7] border-y border-[#EBDCD7]">
            {faqs.map((faq, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div key={faq.q}>
                  <button
                    type="button"
                    onClick={() => setOpenFaq(isOpen ? -1 : idx)}
                    className="flex w-full cursor-pointer items-center justify-between gap-4 py-4.5 text-left"
                  >
                    <span className="font-heading text-base font-medium text-[#332725] sm:text-lg">
                      {faq.q}
                    </span>
                    <ChevronDown
                      className={cn(
                        "size-4 shrink-0 text-[#593C3B] transition-transform duration-200",
                        isOpen && "rotate-180"
                      )}
                    />
                  </button>
                  {isOpen && (
                    <p className="pb-5 text-sm leading-relaxed text-[#564441]">
                      {faq.a}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Buying Guides */}
      <section className="border-t border-[#EBDCD7] bg-[#F9ECE8] py-14 sm:py-18">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-2 border-b border-[#D9C0B8] pb-5 sm:flex-row sm:items-end">
            <div>
              <p className="text-[11px] font-semibold tracking-[0.18em] text-[#593C3B] uppercase">
                Planning Guides
              </p>
              <h2 className="mt-1.5 font-heading text-2xl font-medium text-[#332725] sm:text-3xl">
                Helpful Resources for Hosts
              </h2>
            </div>
          </div>

          <div className="mt-9 grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {guides.map((g) => (
              <div
                key={g.title}
                className="flex flex-col justify-between border-t border-[#593C3B]/35 pt-4"
              >
                <div>
                  <span className="font-heading text-2xl font-light tabular-nums text-[#593C3B]">
                    {g.index}
                  </span>
                  <h3 className="mt-2 font-heading text-lg font-medium text-[#332725]">
                    {g.title}
                  </h3>
                  <p className="mt-2 text-xs leading-relaxed text-[#564441]">
                    {g.summary}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onSelectCategory(g.target)}
                  className="mt-4 inline-flex w-fit cursor-pointer items-center gap-1.5 text-xs font-semibold text-[#593C3B] hover:opacity-75"
                >
                  Explore collection
                  <ArrowRight className="size-3.5" />
                </button>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
