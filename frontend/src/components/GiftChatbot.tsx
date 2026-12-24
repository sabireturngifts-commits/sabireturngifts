import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import {
  ArrowLeft,
  ArrowRight,
  MessageCircle,
  RotateCcw,
  X,
} from "lucide-react";
import { ChocolateMelt } from "@/components/ChocolateMelt";
import { cn } from "@/lib/utils";

interface GiftChatbotProps {
  memberDiscountPercent?: number;
  onOpenCategoryPage: (slug: string) => void;
  onSelectBudget: (key: string, min?: number, max?: number) => void;
  onOpenComboBuilder: () => void;
  onOpenSupportPage: () => void;
  onOpenWhatsApp: (context?: string) => void;
}

interface TreeOption {
  label: string;
  nextNodeId?: string;
  action?:
    | { type: "category"; slug: string }
    | { type: "budget"; key: string; min?: number; max?: number }
    | { type: "combo" }
    | { type: "support" }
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
        "Welcome to Sabi Return Gifts. Choose a quick topic below or connect directly on WhatsApp above.",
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
        "For Weddings & Muhurthams, couples love our Customised Photocover Chocolates, Silk Potli Bags, Brass Tamboolam Sets, and Engraved Keepsakes with free name & date design proofs.",
      options: [
        { label: "Browse Gift Categories", action: { type: "category", slug: "all" } },
        { label: "Open Bulk Support Form", action: { type: "support" } },
        { label: "Chat on WhatsApp", action: { type: "whatsapp", context: "Wedding / Muhurtham Return Gifts" } },
      ],
    },
    occ_baby: {
      id: "occ_baby",
      message:
        "For Seemantham & Baby Showers, our top picks are Baby Photo Cover Chocolates, Velvet Potlis, Brass Kumkum Holders, and Personalised Magnets.",
      options: [
        { label: "Browse Gift Categories", action: { type: "category", slug: "all" } },
        { label: "Chat on WhatsApp", action: { type: "whatsapp", context: "Seemantham / Baby Shower Return Gifts" } },
      ],
    },
    occ_birthday: {
      id: "occ_birthday",
      message:
        "For 1st Birthdays & Kids Events, parents love Photo Cover Dairy Milk / KitKat Bars, 7-in-1 Stationery Kits, and Custom Kids Combo Boxes.",
      options: [
        { label: "Explore Categories", action: { type: "category", slug: "all" } },
        { label: "Build Kids Combo Box", action: { type: "combo" } },
        { label: "WhatsApp Birthday Quote", action: { type: "whatsapp", context: "Birthday / Kids Return Gifts" } },
      ],
    },
    occ_housewarming: {
      id: "occ_housewarming",
      message:
        "For Housewarmings & Festivals, stainless steel utility sets, brass diyas, pooja favours, and custom thank-you photo chocolates are perennial favourites.",
      options: [
        { label: "Browse All Collections", action: { type: "category", slug: "all" } },
        { label: "Chat on WhatsApp", action: { type: "whatsapp", context: "Housewarming / Festival Return Gifts" } },
      ],
    },
    occ_corporate: {
      id: "occ_corporate",
      message:
        "For Corporate Events & Dealer Meets, we offer branded logo chocolates, curated gift hampers, custom stationery, and GST billing.",
      options: [
        { label: "Open Bulk Support Form", action: { type: "support" } },
        { label: "Build Custom Hamper", action: { type: "combo" } },
        { label: "WhatsApp Corporate Team", action: { type: "whatsapp", context: "Corporate / Branded Bulk Gifting" } },
      ],
    },
    photocover: {
      id: "photocover",
      message:
        "Our signature Choco Photocover bars wrap genuine chocolates with high-resolution personalised photo sleeves. Which bar style interests you?",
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
        "Every Photocover order includes a digital artwork proof sent to your WhatsApp for approval before printing, with pan-India protective packaging.",
      options: [
        { label: "View Photocover Collection", action: { type: "category", slug: "all" } },
        { label: "Order on WhatsApp", action: { type: "whatsapp", context: "Choco Photocover Chocolate Bars Order" } },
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
        "We dispatch across India within 2–4 business days after design approval, carefully packed so every gift arrives event-ready.",
      options: [
        { label: "Confirm Delivery on WhatsApp", action: { type: "whatsapp", context: "Pan-India Delivery Timeline Inquiry" } },
        { label: "Visit Support Page", action: { type: "support" } },
      ],
    },
    info_moq: {
      id: "info_moq",
      message:
        "Most customised return gifts start from 10–25 pieces (and larger chocolate bars from fewer pcs). Ordering 50+ or 200+ unlocks wholesale slab rates.",
      options: [
        { label: "Request Wholesale Quote", action: { type: "support" } },
        { label: "Ask on WhatsApp", action: { type: "whatsapp", context: "MOQ & Wholesale Rates Inquiry" } },
      ],
    },
    info_photo: {
      id: "info_photo",
      message:
        "1. Pick your gift or chocolate bar\n2. Share photo, name & date on WhatsApp\n3. Approve your digital proof\n4. We print, pack & dispatch across India.",
      options: [
        { label: "Start Design on WhatsApp", action: { type: "whatsapp", context: "Custom Photo Wrapper Design Proof" } },
        { label: "Build a Combo Box", action: { type: "combo" } },
      ],
    },
    info_member: {
      id: "info_member",
      message: `Sign in with Google or Email to automatically save ${memberDiscountPercent}% on every order, sync your cart across devices, and track quotes.`,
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
  onOpenSupportPage,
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
    }, 260);
  };

  const handleSelectOption = (option: TreeOption) => {
    setEntries((prev) => [
      ...prev,
      { id: `usr-${Date.now()}`, sender: "user", text: option.label },
    ]);

    if (option.action) {
      setOpen(false);
      if (option.action.type === "category") onOpenCategoryPage(option.action.slug);
      else if (option.action.type === "budget")
        onSelectBudget(option.action.key, option.action.min, option.action.max);
      else if (option.action.type === "combo") onOpenComboBuilder();
      else if (option.action.type === "support") onOpenSupportPage();
      else if (option.action.type === "whatsapp") onOpenWhatsApp(option.action.context);
      return;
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
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 18, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 14, scale: 0.96 }}
            transition={{ duration: 0.22, ease: "easeOut" }}
            className="fixed right-4 bottom-20 z-50 flex h-[520px] max-h-[76vh] w-[356px] max-w-[calc(100vw-2rem)] flex-col overflow-hidden rounded-md border border-[#DEC9C2] bg-[#FFFFFF] text-[#332725] shadow-2xl sm:right-5"
            role="dialog"
            aria-label="Sabi Return Gifts Concierge and WhatsApp"
          >
            {/* Header */}
            <div className="flex items-center justify-between bg-[#593C3B] px-4 py-3 text-[#FFF5F2]">
              <div>
                <div className="font-heading text-sm font-medium leading-tight">
                  Chat &amp; WhatsApp Help
                </div>
                <div className="text-[10px] text-[#D9A69C]">
                  Guided assistant · Direct team support
                </div>
              </div>

              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={handleRestart}
                  title="Start Over"
                  aria-label="Restart chat"
                  className="cursor-pointer rounded p-1.5 text-[#D9A69C] transition-colors hover:bg-[#432C2B] hover:text-[#FFFFFF]"
                >
                  <RotateCcw className="size-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  aria-label="Close chat"
                  className="cursor-pointer rounded p-1.5 text-[#D9A69C] transition-colors hover:bg-[#432C2B] hover:text-[#FFFFFF]"
                >
                  <X className="size-4" />
                </button>
              </div>
            </div>

            {/* Direct WhatsApp Quick-Connect Strip */}
            <button
              type="button"
              onClick={() => {
                setOpen(false);
                onOpenWhatsApp("Quick Return Gift Chat");
              }}
              className="flex cursor-pointer items-center justify-between border-b border-[#EBDCD7] bg-[#F3FAF6] px-4 py-2.5 text-left transition-colors hover:bg-[#E7F5EE]"
            >
              <div className="flex items-center gap-2.5">
                <span className="flex size-7 items-center justify-center rounded-full bg-[#1A8744] text-white">
                  <MessageCircle className="size-3.5" />
                </span>
                <div>
                  <div className="text-xs font-semibold text-[#185B32]">
                    Chat directly on WhatsApp
                  </div>
                  <div className="text-[10px] text-[#3B6E4E]">
                    +91 93634 38753 · Fast studio reply
                  </div>
                </div>
              </div>
              <ArrowRight className="size-3.5 text-[#185B32]" />
            </button>

            {/* Decision-Tree Conversation */}
            <div className="flex-1 space-y-3 overflow-y-auto bg-[#FFF5F2] px-4 py-4">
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
                      initial={{ opacity: 0, y: 5 }}
                      animate={{ opacity: 1, y: 0 }}
                      className={cn(
                        "max-w-[88%] rounded-sm px-3.5 py-2.5 text-xs leading-relaxed whitespace-pre-line",
                        entry.sender === "user"
                          ? "bg-[#593C3B] font-medium text-[#FFF5F2]"
                          : "border border-[#EBDCD7] bg-[#FFFFFF] text-[#332725]"
                      )}
                    >
                      {entry.text}
                    </motion.div>

                    {isLatestBot && entry.options && (
                      <motion.div
                        initial={{ opacity: 0, y: 5 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.06 }}
                        className="mt-2.5 flex w-full flex-col gap-1.5"
                      >
                        {entry.options.map((opt) => (
                          <button
                            key={opt.label}
                            type="button"
                            onClick={() => handleSelectOption(opt)}
                            className="group flex w-full cursor-pointer items-center justify-between rounded-sm border border-[#DEC9C2] bg-[#FFFFFF] px-3 py-2 text-left text-xs font-medium text-[#332725] transition-colors hover:border-[#593C3B] hover:bg-[#F9ECE8] hover:text-[#593C3B]"
                          >
                            <span>{opt.label}</span>
                            <ArrowRight className="size-3.5 shrink-0 text-[#593C3B] transition-transform group-hover:translate-x-0.5" />
                          </button>
                        ))}
                      </motion.div>
                    )}
                  </div>
                );
              })}

              {typing && (
                <div className="flex items-start">
                  <div className="inline-flex items-center gap-1 rounded-sm border border-[#EBDCD7] bg-[#FFFFFF] px-3.5 py-2.5">
                    <span className="size-1.5 animate-bounce rounded-full bg-[#593C3B]" />
                    <span className="size-1.5 animate-bounce rounded-full bg-[#593C3B] [animation-delay:120ms]" />
                    <span className="size-1.5 animate-bounce rounded-full bg-[#593C3B] [animation-delay:240ms]" />
                  </div>
                </div>
              )}

              <div ref={endRef} />
            </div>

            {/* Footer Controls */}
            <div className="flex items-center justify-between border-t border-[#EBDCD7] bg-[#FFFFFF] px-3.5 py-2.5">
              <button
                type="button"
                disabled={historyStack.length <= 1}
                onClick={handleBack}
                className="inline-flex cursor-pointer items-center gap-1 rounded px-2 py-1 text-[11px] font-medium text-[#6F5A56] transition-colors hover:bg-[#F9ECE8] hover:text-[#593C3B] disabled:cursor-not-allowed disabled:opacity-40"
              >
                <ArrowLeft className="size-3" />
                Back
              </button>

              <button
                type="button"
                onClick={() => {
                  setOpen(false);
                  onOpenSupportPage();
                }}
                className="cursor-pointer text-[11px] font-semibold text-[#593C3B] underline underline-offset-2 hover:opacity-75"
              >
                Full Support Desk
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Single Unified Floating Launcher (Chatbot + WhatsApp) */}
      <motion.button
        type="button"
        whileHover={{ scale: 1.04 }}
        whileTap={{ scale: 0.96 }}
        onClick={() => setOpen((prev) => !prev)}
        aria-label="Open Chat & WhatsApp Support"
        className={cn(
          "relative flex h-12 cursor-pointer items-center gap-2 overflow-visible rounded-full bg-[#593C3B] px-4 pt-1 text-[#FFF5F2] shadow-lg transition-colors hover:bg-[#432C2B]",
          open && "w-12 justify-center px-0 pt-0"
        )}
      >
        {!open && (
          <span
            aria-hidden="true"
            className="pointer-events-none absolute top-0 right-3.5 left-3.5 z-[2]"
          >
            <ChocolateMelt
              variant="mixed"
              drips={3}
              length={9}
              barHeight={7}
              cornerRadius={6}
              fallingDrops={false}
            />
          </span>
        )}
        {!open && (
          <span
            data-choco-keep-color="true"
            className="absolute -top-0.5 -right-0.5 z-[4] flex size-3"
          >
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#1A8744] opacity-75" />
            <span className="relative inline-flex size-3 rounded-full border-2 border-[#FFF5F2] bg-[#1A8744]" />
          </span>
        )}
        {open ? (
          <X className="relative z-[3] size-5" />
        ) : (
          <>
            <MessageCircle className="relative z-[3] size-4.5" />
            <span className="relative z-[3] text-xs font-medium tracking-wide">Chat</span>
          </>
        )}
      </motion.button>
    </>
  );
}
