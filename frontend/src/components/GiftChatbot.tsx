import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import {
  ArrowLeft,
  ArrowRight,
  Gift,
  MessageCircle,
  RotateCcw,
  Sparkles,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";

interface GiftChatbotProps {
  memberDiscountPercent?: number;
  onOpenCategoryPage: (slug: string) => void;
  onSelectBudget: (key: string, min?: number, max?: number) => void;
  onOpenComboBuilder: () => void;
  onOpenBulkQuote: (occasion?: string) => void;
  onOpenWhatsApp: (context?: string) => void;
}

interface TreeOption {
  label: string;
  nextNodeId?: string;
  action?:
    | { type: "category"; slug: string }
    | { type: "budget"; key: string; min?: number; max?: number }
    | { type: "combo" }
    | { type: "quote"; occasion?: string }
    | { type: "whatsapp"; context: string };
}

interface TreeNode {
  id: string;
  message: string;
  options: TreeOption[];
}

interface ChatEntry {
  id: string;
  sender: "bot" | "user";
  text: string;
  options?: TreeOption[];
}

function buildDecisionTree(memberDiscountPercent: number): Record<string, TreeNode> {
  return {
    root: {
      id: "root",
      message:
        "Welcome to Sabi Return Gifts! I'm your personal Gift Concierge. How can I help you plan your celebration today?",
      options: [
        { label: "Find Gifts by Occasion", nextNodeId: "occasion" },
        { label: "Choco Photocover Pricing", nextNodeId: "photocover" },
        { label: "Shop by Budget per Gift", nextNodeId: "budget" },
        { label: "Build a Custom Combo Box", action: { type: "combo" } },
        { label: "Delivery, MOQ & Member Offer", nextNodeId: "info" },
      ],
    },
    occasion: {
      id: "occasion",
      message: "Which special occasion are you planning return gifts for?",
      options: [
        { label: "Wedding / Muhurtham", nextNodeId: "occ_wedding" },
        { label: "Seemantham / Baby Shower", nextNodeId: "occ_baby" },
        { label: "Birthday / Kids Return Gifts", nextNodeId: "occ_birthday" },
        { label: "Housewarming / Pooja", nextNodeId: "occ_housewarming" },
        { label: "Corporate / Dealer Meet", nextNodeId: "occ_corporate" },
      ],
    },
    occ_wedding: {
      id: "occ_wedding",
      message:
        "For Weddings & Muhurthams, couples love our Customised Photocover Chocolates, Silk Potli Bags, Brass Tamboolam Sets, and Engraved Keepsakes. We include free name & date design proofs!",
      options: [
        { label: "Browse Gift Categories", action: { type: "category", slug: "all" } },
        { label: "Request Wedding Bulk Quote", action: { type: "quote", occasion: "Wedding Return Gifts" } },
        {
          label: "Chat on WhatsApp",
          action: { type: "whatsapp", context: "Wedding / Muhurtham Return Gifts" },
        },
        { label: "Build Custom Combo", action: { type: "combo" } },
      ],
    },
    occ_baby: {
      id: "occ_baby",
      message:
        "For Seemantham & Baby Showers, our top picks are Baby Photo Cover Chocolates, Velvet Potlis, Brass Kumkum Holders, and Personalised Magnets with custom baby/family prints.",
      options: [
        { label: "Browse Gift Categories", action: { type: "category", slug: "all" } },
        { label: "Request Seemantham Quote", action: { type: "quote", occasion: "Seemantham / Baby Shower" } },
        {
          label: "Chat on WhatsApp",
          action: { type: "whatsapp", context: "Seemantham / Baby Shower Return Gifts" },
        },
      ],
    },
    occ_birthday: {
      id: "occ_birthday",
      message:
        "For 1st Birthdays & Kids Events, parents love Photo Cover Dairy Milk / KitKat Bars, 7-in-1 Stationery Kits, and Custom Kids Combo Boxes — bright, fun, and kid-safe!",
      options: [
        { label: "Explore Photocover & Gifts", action: { type: "category", slug: "all" } },
        { label: "Build Kids Combo Box", action: { type: "combo" } },
        {
          label: "WhatsApp Birthday Quote",
          action: { type: "whatsapp", context: "Birthday / Kids Return Gifts" },
        },
      ],
    },
    occ_housewarming: {
      id: "occ_housewarming",
      message:
        "For Housewarmings & Festivals, our stainless steel utility sets, brass diyas, pooja favours, and custom thank-you photo chocolates are perennial guest favourites.",
      options: [
        { label: "Browse All Collections", action: { type: "category", slug: "all" } },
        { label: "Get Bulk Quote", action: { type: "quote", occasion: "Housewarming / Pooja" } },
        {
          label: "Chat on WhatsApp",
          action: { type: "whatsapp", context: "Housewarming / Festival Return Gifts" },
        },
      ],
    },
    occ_corporate: {
      id: "occ_corporate",
      message:
        "For Corporate Events & Dealer Meets, we offer branded logo chocolates, curated gift hampers, custom pens/notebooks, and GST billing for bulk orders.",
      options: [
        { label: "Request Corporate Quote", action: { type: "quote", occasion: "Corporate / Dealer Meet" } },
        { label: "Build Custom Hamper", action: { type: "combo" } },
        {
          label: "WhatsApp Corporate Team",
          action: { type: "whatsapp", context: "Corporate / Branded Bulk Gifting" },
        },
      ],
    },
    photocover: {
      id: "photocover",
      message:
        "Our signature Choco Photocover bars wrap genuine chocolates with high-resolution personalised photo sleeves (name, event date & theme). Which bar style interests you?",
      options: [
        { label: "Dairy Milk (₹10 to ₹200 bars)", nextNodeId: "pc_details" },
        { label: "KitKat, 5 Star & Milkybar", nextNodeId: "pc_details" },
        { label: "Peanut Chikki & Assorted Packs", nextNodeId: "pc_details" },
        { label: "How Photo Proofing Works", nextNodeId: "info_photo" },
      ],
    },
    pc_details: {
      id: "pc_details",
      message:
        "Every Photocover order includes custom design artwork sent to your WhatsApp for approval BEFORE printing. Orders start at low minimums with express pan-India packaging!",
      options: [
        { label: "View Photocover Collection", action: { type: "category", slug: "all" } },
        {
          label: "Order Photocover on WhatsApp",
          action: { type: "whatsapp", context: "Choco Photocover Chocolate Bars Order" },
        },
        { label: "Request Bulk Pricing", action: { type: "quote", occasion: "Choco Photocover Bulk Order" } },
      ],
    },
    budget: {
      id: "budget",
      message: "Choose your comfortable budget per return gift:",
      options: [
        { label: "Under ₹50 / pc", action: { type: "budget", key: "under-50", max: 50 } },
        { label: "₹50 – ₹100 / pc", action: { type: "budget", key: "50-100", min: 50, max: 100 } },
        { label: "₹100 – ₹200 / pc", action: { type: "budget", key: "100-200", min: 100, max: 200 } },
        { label: "₹200 – ₹500 / pc", action: { type: "budget", key: "200-500", min: 200, max: 500 } },
        { label: "Luxury ₹500+ / pc", action: { type: "budget", key: "500-1000", min: 500, max: 1000 } },
      ],
    },
    info: {
      id: "info",
      message: "What quick detail would you like to know?",
      options: [
        { label: "Pan-India Delivery & Timeline", nextNodeId: "info_delivery" },
        { label: "Minimum Order Quantity (MOQ)", nextNodeId: "info_moq" },
        { label: "How Photo Approval Works", nextNodeId: "info_photo" },
        { label: `${memberDiscountPercent}% Member Discount`, nextNodeId: "info_member" },
      ],
    },
    info_delivery: {
      id: "info_delivery",
      message:
        "We dispatch across India within 2–4 business days after design approval, packed carefully in protective boxes so gifts arrive event-ready.",
      options: [
        { label: "Confirm Delivery for My Date", action: { type: "quote", occasion: "Delivery Date Check" } },
        {
          label: "Ask on WhatsApp",
          action: { type: "whatsapp", context: "Pan-India Delivery Timeline Inquiry" },
        },
      ],
    },
    info_moq: {
      id: "info_moq",
      message:
        "Most customised return gifts start from 10–25 pieces (and larger ₹100/₹200 chocolate bars from even fewer pcs!). Ordering 50+ or 200+ unlocks wholesale slab rates.",
      options: [
        { label: "Get Wholesale Slab Quote", action: { type: "quote", occasion: "Wholesale Bulk Order" } },
        {
          label: "Ask on WhatsApp",
          action: { type: "whatsapp", context: "MOQ & Wholesale Rates Inquiry" },
        },
      ],
    },
    info_photo: {
      id: "info_photo",
      message:
        "1) Pick your gift or chocolate bar\n2) Share photo, name & date on WhatsApp\n3) Review & approve your digital proof\n4) We print, pack & dispatch across India!",
      options: [
        {
          label: "Start Custom Design on WhatsApp",
          action: { type: "whatsapp", context: "Custom Photo Wrapper Design Proof" },
        },
        { label: "Build a Combo Box", action: { type: "combo" } },
      ],
    },
    info_member: {
      id: "info_member",
      message: `Sign in with Google or Email to automatically save ${memberDiscountPercent}% on every order, sync your cart across devices, and track quotes & orders under your account.`,
      options: [
        { label: "Browse All Gifts", action: { type: "category", slug: "all" } },
        { label: "Chat on WhatsApp", action: { type: "whatsapp", context: "Member Offer Inquiry" } },
      ],
    },
  };
}

export function GiftChatbot({
  memberDiscountPercent = 5,
  onOpenCategoryPage,
  onSelectBudget,
  onOpenComboBuilder,
  onOpenBulkQuote,
  onOpenWhatsApp,
}: GiftChatbotProps) {
  const tree = buildDecisionTree(memberDiscountPercent);
  const [open, setOpen] = useState(false);
  const [historyStack, setHistoryStack] = useState<string[]>(["root"]);
  const [entries, setEntries] = useState<ChatEntry[]>([
    {
      id: "welcome",
      sender: "bot",
      text: tree.root.message,
      options: tree.root.options,
    },
  ]);
  const [typing, setTyping] = useState(false);
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (open) {
      endRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [entries, typing, open]);

  const pushBotNode = (nodeId: string) => {
    const node = tree[nodeId] ?? tree.root;
    setTyping(true);
    setTimeout(() => {
      setEntries((prev) => [
        ...prev,
        {
          id: `bot-${Date.now()}`,
          sender: "bot",
          text: node.message,
          options: node.options,
        },
      ]);
      setTyping(false);
    }, 320);
  };

  const handleSelectOption = (option: TreeOption) => {
    setEntries((prev) => [
      ...prev,
      { id: `usr-${Date.now()}`, sender: "user", text: option.label },
    ]);

    if (option.action) {
      if (option.action.type === "category") {
        setOpen(false);
        onOpenCategoryPage(option.action.slug);
        return;
      }
      if (option.action.type === "budget") {
        setOpen(false);
        onSelectBudget(option.action.key, option.action.min, option.action.max);
        return;
      }
      if (option.action.type === "combo") {
        setOpen(false);
        onOpenComboBuilder();
        return;
      }
      if (option.action.type === "quote") {
        setOpen(false);
        onOpenBulkQuote(option.action.occasion);
        return;
      }
      if (option.action.type === "whatsapp") {
        setOpen(false);
        onOpenWhatsApp(option.action.context);
        return;
      }
    }

    if (option.nextNodeId) {
      setHistoryStack((prev) => [...prev, option.nextNodeId!]);
      pushBotNode(option.nextNodeId);
    }
  };

  const handleBack = () => {
    if (historyStack.length <= 1) return;
    const nextStack = historyStack.slice(0, -1);
    const prevNodeId = nextStack[nextStack.length - 1];
    setHistoryStack(nextStack);
    pushBotNode(prevNodeId);
  };

  const handleRestart = () => {
    setHistoryStack(["root"]);
    setEntries([
      {
        id: `restart-${Date.now()}`,
        sender: "bot",
        text: tree.root.message,
        options: tree.root.options,
      },
    ]);
  };

  return (
    <>
      {/* Chat Panel */}
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.96 }}
            transition={{ duration: 0.22, ease: "easeOut" }}
            className="fixed right-4 bottom-24 z-50 flex h-[500px] max-h-[72vh] w-[356px] max-w-[calc(100vw-2rem)] flex-col overflow-hidden rounded-2xl border border-[#D4AF6A]/45 bg-[#181818] text-[#F7F4ED] shadow-[0_24px_70px_rgba(0,0,0,0.75)] sm:right-5"
            role="dialog"
            aria-label="Sabi Return Gifts Concierge Chatbot"
          >
            {/* Header */}
            <div className="flex items-center justify-between border-b border-[#D4AF6A]/25 bg-gradient-to-r from-[#1E1B16] to-[#252525] px-4 py-3">
              <div className="flex items-center gap-2.5">
                <div className="relative flex size-9 items-center justify-center rounded-full border border-[#D4AF6A] bg-[#111111] text-[#D4AF6A]">
                  <Gift className="size-4" />
                  <span className="absolute -right-0.5 -bottom-0.5 size-2.5 rounded-full border-2 border-[#1E1B16] bg-[#22C55E]" />
                </div>
                <div>
                  <div className="font-heading text-sm font-bold text-[#F7F4ED]">
                    Gift Concierge
                  </div>
                  <div className="flex items-center gap-1 text-[10px] text-[#D4AF6A]">
                    <Sparkles className="size-2.5" />
                    Guided Decision Assistant
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={handleRestart}
                  title="Start Over"
                  aria-label="Restart chat"
                  className="cursor-pointer rounded-md p-1.5 text-[#A6A6A6] transition-colors hover:bg-[#33302A] hover:text-[#D4AF6A]"
                >
                  <RotateCcw className="size-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  aria-label="Close Gift Concierge"
                  className="cursor-pointer rounded-md p-1.5 text-[#A6A6A6] transition-colors hover:bg-[#33302A] hover:text-[#F7F4ED]"
                >
                  <X className="size-4" />
                </button>
              </div>
            </div>

            {/* Messages Thread */}
            <div className="flex-1 space-y-3 overflow-y-auto px-4 py-3.5">
              {entries.map((entry, idx) => {
                const isLatestBot =
                  entry.sender === "bot" && idx === entries.length - 1 && !typing;
                return (
                  <div
                    key={entry.id}
                    className={cn(
                      "flex flex-col",
                      entry.sender === "user" ? "items-end" : "items-start"
                    )}
                  >
                    <motion.div
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      className={cn(
                        "max-w-[88%] rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed whitespace-pre-line",
                        entry.sender === "user"
                          ? "rounded-br-sm bg-[#D4AF6A] font-semibold text-[#111111]"
                          : "rounded-bl-sm border border-[#34302A] bg-[#252525] text-[#F7F4ED]"
                      )}
                    >
                      {entry.text}
                    </motion.div>

                    {isLatestBot && entry.options && (
                      <motion.div
                        initial={{ opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.08 }}
                        className="mt-2.5 flex w-full flex-col gap-1.5"
                      >
                        {entry.options.map((opt) => (
                          <button
                            key={opt.label}
                            type="button"
                            onClick={() => handleSelectOption(opt)}
                            className="group flex w-full cursor-pointer items-center justify-between rounded-lg border border-[#D4AF6A]/30 bg-[#1F1E1B] px-3 py-2 text-left text-xs font-medium text-[#F7F4ED] transition-all hover:border-[#D4AF6A] hover:bg-[#2A261E] hover:text-[#E6C98E]"
                          >
                            <span>{opt.label}</span>
                            <ArrowRight className="size-3.5 shrink-0 text-[#D4AF6A] transition-transform group-hover:translate-x-0.5" />
                          </button>
                        ))}
                      </motion.div>
                    )}
                  </div>
                );
              })}

              {typing && (
                <div className="flex items-start">
                  <div className="inline-flex items-center gap-1 rounded-2xl rounded-bl-sm border border-[#34302A] bg-[#252525] px-3.5 py-2.5">
                    <span className="size-1.5 animate-bounce rounded-full bg-[#D4AF6A]" />
                    <span className="size-1.5 animate-bounce rounded-full bg-[#D4AF6A] [animation-delay:120ms]" />
                    <span className="size-1.5 animate-bounce rounded-full bg-[#D4AF6A] [animation-delay:240ms]" />
                  </div>
                </div>
              )}

              <div ref={endRef} />
            </div>

            {/* Footer Controls */}
            <div className="flex items-center justify-between border-t border-[#34302A] bg-[#141414] px-3.5 py-2.5">
              <button
                type="button"
                disabled={historyStack.length <= 1}
                onClick={handleBack}
                className="inline-flex cursor-pointer items-center gap-1 rounded px-2 py-1 text-[11px] font-semibold text-[#A6A6A6] transition-colors hover:bg-[#252525] hover:text-[#F7F4ED] disabled:cursor-not-allowed disabled:opacity-40"
              >
                <ArrowLeft className="size-3" />
                Back
              </button>

              <button
                type="button"
                onClick={() => {
                  setOpen(false);
                  onOpenWhatsApp("Gift Concierge Direct Inquiry");
                }}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-[#1FA855] px-3 py-1.5 text-[11px] font-semibold text-white transition-colors hover:bg-[#178E46]"
              >
                <MessageCircle className="size-3" />
                Human WhatsApp
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Floating Launcher Button */}
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-label="Open Gift Concierge Chatbot"
        className={cn(
          "group relative flex size-12 cursor-pointer items-center justify-center rounded-full border-2 border-[#D4AF6A] bg-[#1B1B1B] text-[#D4AF6A] shadow-[0_8px_28px_rgba(212,175,106,0.28)] transition-all hover:scale-105 hover:bg-[#D4AF6A] hover:text-[#111111]",
          open && "bg-[#D4AF6A] text-[#111111]"
        )}
      >
        {!open && (
          <span className="pointer-events-none absolute -top-0.5 -right-0.5 size-3 rounded-full border-2 border-[#111111] bg-[#22C55E]" />
        )}
        {open ? <X className="size-5" /> : <Sparkles className="size-5" />}
      </button>
    </>
  );
}
