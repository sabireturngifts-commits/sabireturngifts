import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import {
  Check,
  Gift,
  MessageCircle,
  Minus,
  PackageCheck,
  Plus,
  Sparkles,
  Trash2,
} from "lucide-react";
import type { ComboElementItem, ComboPreset, CustomerUser } from "@/types/catalog";
import { api } from "@/lib/api";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { buildWhatsAppUrl, cn, formatINR, resolveMediaUrl } from "@/lib/utils";

interface ComboBuilderStudioProps {
  comboPresets: ComboPreset[];
  customer: CustomerUser | null;
  active?: boolean;
  isDialog?: boolean;
  onSubmitted?: () => void;
  onRequireAuth?: (reason: string, pendingAction: () => void) => boolean;
}

interface SelectedComboItem {
  element: ComboElementItem;
  quantity: number;
}

export function ComboBuilderStudio({
  comboPresets,
  customer,
  active = true,
  isDialog = false,
  onSubmitted,
  onRequireAuth,
}: ComboBuilderStudioProps) {
  const [selectedComboId, setSelectedComboId] = useState<string>(
    comboPresets[0]?.id ?? ""
  );
  const [boxItems, setBoxItems] = useState<SelectedComboItem[]>([]);
  const [boxQuantity, setBoxQuantity] = useState<number>(25);
  const [pulseCount, setPulseCount] = useState(0);
  const [flyingLabel, setFlyingLabel] = useState<string | null>(null);

  const [step, setStep] = useState<"build" | "contact">("build");
  const [buyerName, setBuyerName] = useState(customer?.name ?? "");
  const [buyerPhone, setBuyerPhone] = useState(customer?.phone ?? "");
  const [notes, setNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sentNotice, setSentNotice] = useState(false);

  const activeCombo =
    comboPresets.find((c) => c.id === selectedComboId) ?? comboPresets[0] ?? null;

  useEffect(() => {
    if (!active) return;
    if (customer) {
      setBuyerName((prev) => prev || customer.name);
      setBuyerPhone((prev) => prev || customer.phone || "");
    }
    if (comboPresets.length > 0 && !comboPresets.some((c) => c.id === selectedComboId)) {
      setSelectedComboId(comboPresets[0].id);
      setBoxQuantity(comboPresets[0].minBoxQty || 20);
    }
  }, [active, comboPresets, customer, selectedComboId]);

  const handleSelectPreset = (combo: ComboPreset) => {
    setSelectedComboId(combo.id);
    setBoxItems([]);
    setBoxQuantity(combo.minBoxQty || 20);
    setStep("build");
    setError(null);
    setSentNotice(false);
  };

  const handleAddElement = (el: ComboElementItem) => {
    setBoxItems((prev) => {
      const existing = prev.find((i) => i.element.id === el.id);
      if (existing) {
        return prev.map((i) =>
          i.element.id === el.id ? { ...i, quantity: i.quantity + 1 } : i
        );
      }
      return [...prev, { element: el, quantity: 1 }];
    });
    setPulseCount((c) => c + 1);
    setFlyingLabel(el.name);
    setSentNotice(false);
    setTimeout(() => setFlyingLabel(null), 900);
  };

  const handleUpdateQty = (elementId: string, delta: number) => {
    setBoxItems((prev) =>
      prev
        .map((item) =>
          item.element.id === elementId
            ? { ...item, quantity: item.quantity + delta }
            : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  const perBoxPrice = boxItems.reduce(
    (sum, i) => sum + i.element.price * i.quantity,
    0
  );
  const totalEstimate = perBoxPrice * Math.max(1, boxQuantity);
  const totalPiecesPerBox = boxItems.reduce((sum, i) => sum + i.quantity, 0);

  const handleSendComboToWhatsApp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!customer && onRequireAuth) {
      onRequireAuth(
        "Sign in or create an account to save your custom gift combo and send it via WhatsApp.",
        () => setStep("contact")
      );
      return;
    }
    if (!buyerName.trim() || !buyerPhone.trim()) {
      setError("Please enter your Name and Mobile Number to send this combo.");
      return;
    }
    if (boxItems.length === 0) {
      setError("Please add at least 1 gift item into your custom combo box.");
      return;
    }

    setError(null);
    setSubmitting(true);
    const comboTitle = activeCombo?.title ?? "Custom Return Gift Combo";

    const lines = [
      `Hello Sabi Return Gifts! I built a custom combo on your website:`,
      `Customer Name: ${buyerName.trim()}`,
      ...(customer?.email ? [`Customer Email: ${customer.email}`] : []),
      `Mobile Number: ${buyerPhone.trim()}`,
      `Combo Box Category: ${comboTitle}`,
      `Number of Boxes: ${boxQuantity} boxes`,
      ``,
      `Items Inside Each Box:`,
      ...boxItems.map(
        (i) =>
          `• ${i.element.name} × ${i.quantity} (${formatINR(i.element.price * i.quantity)})`
      ),
      ``,
      `Per Box Estimate: ${formatINR(perBoxPrice)}`,
      `Total Estimated Value (${boxQuantity} boxes): ${formatINR(totalEstimate)}`,
      ...(notes.trim() ? [`Notes: ${notes.trim()}`] : []),
    ];

    window.open(buildWhatsAppUrl(lines.join("\n")), "_blank", "noopener,noreferrer");

    try {
      await api.submitComboOrder({
        name: buyerName.trim(),
        email: customer?.email,
        phone: buyerPhone.trim(),
        comboTitle,
        boxQuantity,
        items: boxItems.map((i) => ({
          productId: i.element.id,
          name: i.element.name,
          quantity: i.quantity,
          unitPrice: i.element.price,
        })),
        notes: notes.trim() || undefined,
      });
    } catch {
      // Ignore logging error since WhatsApp message already opened
    } finally {
      setSubmitting(false);
      setSentNotice(true);
      setStep("build");
      onSubmitted?.();
    }
  };

  return (
    <div>
      <div className={cn("flex flex-wrap items-center justify-between gap-2", isDialog && "pr-8")}>
        <div>
          <Badge variant="gold" className="gap-1">
            <Sparkles className="size-3" />
            Build Your Own Return Gift Combo
          </Badge>
          {isDialog ? (
            <>
              <DialogTitle className="mt-2 font-heading text-xl font-bold text-[#F7F4ED] sm:text-2xl">
                Custom Gift Box Studio
              </DialogTitle>
              <DialogDescription className="mt-0.5 text-xs">
                Choose a combo box category below, click gift items to pack them into your box,
                and send your custom combo straight to our WhatsApp.
              </DialogDescription>
            </>
          ) : (
            <>
              <h2 className="mt-2 font-heading text-xl font-bold text-[#F7F4ED] sm:text-2xl">
                Custom Gift Box Studio
              </h2>
              <p className="mt-0.5 text-xs text-[#A6A6A6]">
                Choose a combo box category below, click gift items to pack them into your box,
                and send your custom combo straight to our WhatsApp.
              </p>
            </>
          )}
        </div>
      </div>

      {comboPresets.length > 0 ? (
        <>
          <div className="mt-3 flex gap-2 overflow-x-auto pb-1">
            {comboPresets.map((combo) => {
              const isSelected = activeCombo?.id === combo.id;
              return (
                <button
                  key={combo.id}
                  type="button"
                  onClick={() => handleSelectPreset(combo)}
                  className={cn(
                    "shrink-0 cursor-pointer rounded-full border px-3.5 py-2 text-xs font-semibold transition-all",
                    isSelected
                      ? "border-[#D4AF6A] bg-[#D4AF6A] text-[#111111] shadow-xs"
                      : "border-[#34302A] bg-[#111111] text-[#F7F4ED] hover:bg-[#252525]"
                  )}
                >
                  {combo.title}
                </button>
              );
            })}
          </div>

          {activeCombo && (
            <div className="mt-4 grid grid-cols-1 gap-5 lg:grid-cols-12">
              {/* Left: Selectable Combo Items */}
              <div className="space-y-3 lg:col-span-7">
                <div className="rounded-lg border border-[#34302A] bg-[#111111] px-4 py-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="font-heading text-base font-bold text-[#F7F4ED]">
                      {activeCombo.title}
                    </h3>
                    <Badge variant="outline">Min {activeCombo.minBoxQty} boxes</Badge>
                  </div>
                  {activeCombo.subtitle && (
                    <p className="mt-1 text-xs text-[#A6A6A6]">{activeCombo.subtitle}</p>
                  )}
                </div>

                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                  {activeCombo.elements.map((el) => {
                    const inBox = boxItems.find((b) => b.element.id === el.id);
                    return (
                      <motion.button
                        key={el.id}
                        type="button"
                        whileTap={{ scale: 0.94 }}
                        whileHover={{ y: -2 }}
                        onClick={() => handleAddElement(el)}
                        className={cn(
                          "group relative flex cursor-pointer flex-col justify-between rounded-xl border bg-[#252525] p-2.5 text-left shadow-xs transition-colors",
                          inBox
                            ? "border-[#D4AF6A] ring-1 ring-[#D4AF6A]/30"
                            : "border-[#34302A] hover:border-[#D4AF6A]/50"
                        )}
                      >
                        {inBox && (
                          <span className="absolute top-2 right-2 z-10 inline-flex items-center gap-0.5 rounded-full bg-[#1A1814] px-1.5 py-0.5 text-[10px] font-bold text-white shadow-xs">
                            <Check className="size-2.5" />
                            ×{inBox.quantity}
                          </span>
                        )}

                        <div>
                          <div className="aspect-[4/3] w-full overflow-hidden rounded-md border border-[#34302A] bg-[#111111]">
                            {el.imageUrl ? (
                              <img
                                src={resolveMediaUrl(el.imageUrl)}
                                alt={el.name}
                                className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                              />
                            ) : (
                              <div className="flex h-full items-center justify-center bg-gradient-to-br from-[#221F19] to-[#111111] text-[#D4AF6A]">
                                <Gift className="size-7 opacity-75" />
                              </div>
                            )}
                          </div>

                          <div className="mt-2 font-heading text-xs font-bold leading-snug text-[#F7F4ED]">
                            {el.name}
                          </div>
                          {el.description && (
                            <p className="mt-0.5 line-clamp-2 text-[10px] text-[#A6A6A6]">
                              {el.description}
                            </p>
                          )}
                        </div>

                        <div className="mt-2 flex items-center justify-between border-t border-[#2D2A24] pt-2">
                          <span className="text-xs font-bold text-[#F7F4ED]">
                            {formatINR(el.price)}
                          </span>
                          <span className="inline-flex items-center gap-1 rounded bg-[#1A1814] px-2 py-0.5 text-[10px] font-semibold text-white group-hover:bg-[#E5C689]">
                            <Plus className="size-2.5" />
                            Add
                          </span>
                        </div>
                      </motion.button>
                    );
                  })}
                </div>
              </div>

              {/* Right: Animated Live Gift Box Panel */}
              <div className="lg:col-span-5">
                <motion.div
                  key={`box-pulse-${pulseCount}`}
                  initial={pulseCount > 0 ? { scale: 0.98 } : false}
                  animate={{ scale: 1 }}
                  transition={{ type: "spring", stiffness: 420, damping: 24 }}
                  className="sticky top-4 flex flex-col justify-between rounded-xl border-2 border-[#D4AF6A]/70 bg-gradient-to-b from-[#1A1A1A] to-[#1E1E1E] p-4 shadow-sm"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 border-b border-[#34302A] pb-3">
                      <div className="flex items-center gap-2">
                        <motion.div
                          animate={
                            pulseCount > 0
                              ? { rotate: [0, -8, 8, -4, 0], scale: [1, 1.15, 1] }
                              : {}
                          }
                          transition={{ duration: 0.45 }}
                          className="flex size-9 items-center justify-center rounded-lg bg-[#1A1814] text-[#D4AF6A]"
                        >
                          <PackageCheck className="size-5" />
                        </motion.div>
                        <div>
                          <h4 className="font-heading text-sm font-bold text-[#F7F4ED]">
                            Your Gift Box
                          </h4>
                          <p className="text-[11px] text-[#A6A6A6]">
                            {totalPiecesPerBox} item{totalPiecesPerBox === 1 ? "" : "s"} per box
                          </p>
                        </div>
                      </div>

                      <Badge variant="gold">{formatINR(perBoxPrice)} / box</Badge>
                    </div>

                    <AnimatePresence>
                      {flyingLabel && (
                        <motion.div
                          initial={{ opacity: 0, y: -12, scale: 0.9 }}
                          animate={{ opacity: 1, y: 0, scale: 1 }}
                          exit={{ opacity: 0, y: 8 }}
                          className="mt-2.5 rounded-md bg-[#12261C] px-2.5 py-1.5 text-center text-[11px] font-semibold text-[#4ADE80]"
                        >
                          Added “{flyingLabel}” to your gift box!
                        </motion.div>
                      )}
                    </AnimatePresence>

                    {sentNotice && (
                      <div className="mt-2.5 rounded-md border border-[#178E46]/30 bg-[#12261C] px-2.5 py-1.5 text-center text-[11px] font-semibold text-[#4ADE80]">
                        Custom combo saved &amp; opened in WhatsApp!
                      </div>
                    )}

                    {/* Items Inside Gift Box */}
                    <div className="mt-3 max-h-60 space-y-2 overflow-y-auto pr-1">
                      {boxItems.length === 0 ? (
                        <div className="rounded-lg border border-dashed border-[#D4AF6A]/45 bg-[#1D1C19] px-4 py-8 text-center">
                          <Gift className="mx-auto size-7 text-[#D4AF6A]/50" />
                          <p className="mt-2 text-xs font-medium text-[#F7F4ED]">
                            Your gift box is empty
                          </p>
                          <p className="mt-0.5 text-[11px] text-[#A6A6A6]">
                            Tap any gift item on the left to pack it inside this box!
                          </p>
                        </div>
                      ) : (
                        <AnimatePresence initial={false}>
                          {boxItems.map(({ element, quantity }) => (
                            <motion.div
                              key={element.id}
                              layout
                              initial={{ opacity: 0, scale: 0.8, y: -16 }}
                              animate={{ opacity: 1, scale: 1, y: 0 }}
                              exit={{ opacity: 0, scale: 0.8, x: 24 }}
                              transition={{ type: "spring", stiffness: 360, damping: 26 }}
                              className="flex items-center justify-between gap-2 rounded-lg border border-[#34302A] bg-[#252525] p-2 shadow-2xs"
                            >
                              <div className="flex min-w-0 items-center gap-2">
                                <div className="size-9 shrink-0 overflow-hidden rounded border border-[#34302A] bg-[#111111]">
                                  {element.imageUrl ? (
                                    <img
                                      src={resolveMediaUrl(element.imageUrl)}
                                      alt={element.name}
                                      className="h-full w-full object-cover"
                                    />
                                  ) : (
                                    <div className="flex h-full items-center justify-center text-[#D4AF6A]">
                                      <Gift className="size-4" />
                                    </div>
                                  )}
                                </div>
                                <div className="min-w-0">
                                  <div className="truncate text-xs font-semibold text-[#F7F4ED]">
                                    {element.name}
                                  </div>
                                  <div className="text-[10px] text-[#A6A6A6]">
                                    {formatINR(element.price)} each
                                  </div>
                                </div>
                              </div>

                              <div className="flex shrink-0 items-center gap-1">
                                <button
                                  type="button"
                                  onClick={() => handleUpdateQty(element.id, -1)}
                                  className="rounded border border-[#34302A] p-1 text-[#F7F4ED] hover:bg-[#252525]"
                                  aria-label={`Decrease ${element.name}`}
                                >
                                  <Minus className="size-2.5" />
                                </button>
                                <span className="min-w-5 text-center text-xs font-bold">
                                  {quantity}
                                </span>
                                <button
                                  type="button"
                                  onClick={() => handleUpdateQty(element.id, 1)}
                                  className="rounded border border-[#34302A] p-1 text-[#F7F4ED] hover:bg-[#252525]"
                                  aria-label={`Increase ${element.name}`}
                                >
                                  <Plus className="size-2.5" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleUpdateQty(element.id, -quantity)}
                                  className="ml-0.5 rounded p-1 text-red-400 hover:bg-[#2A1515]"
                                  aria-label={`Remove ${element.name}`}
                                >
                                  <Trash2 className="size-3" />
                                </button>
                              </div>
                            </motion.div>
                          ))}
                        </AnimatePresence>
                      )}
                    </div>
                  </div>

                  {/* Quantity + Totals + Name/Mobile WhatsApp Checkout */}
                  <div className="mt-4 space-y-3 border-t border-[#34302A] pt-3">
                    <div className="flex items-center justify-between gap-3 text-xs">
                      <label htmlFor="combo-boxes-qty" className="font-semibold text-[#F7F4ED]">
                        Number of Combo Boxes:
                      </label>
                      <Input
                        id="combo-boxes-qty"
                        type="number"
                        min={1}
                        value={boxQuantity}
                        onChange={(e) =>
                          setBoxQuantity(Math.max(1, Number(e.target.value) || 1))
                        }
                        className="h-8 w-24 text-center font-bold"
                      />
                    </div>

                    <div className="rounded-lg bg-[#1C1A16] px-3 py-2 text-xs">
                      <div className="flex items-center justify-between text-[#A6A6A6]">
                        <span>Per Box Cost</span>
                        <span>{formatINR(perBoxPrice)}</span>
                      </div>
                      <div className="mt-1 flex items-center justify-between font-heading text-base font-bold text-[#F7F4ED]">
                        <span>Total ({boxQuantity} boxes)</span>
                        <span>{formatINR(totalEstimate)}</span>
                      </div>
                    </div>

                    {step === "build" ? (
                      <Button
                        type="button"
                        variant="whatsapp"
                        className="w-full"
                        disabled={boxItems.length === 0}
                        onClick={() => {
                          setError(null);
                          if (!customer && onRequireAuth) {
                            onRequireAuth(
                              "Sign in or create an account to save & send your custom combo box on WhatsApp.",
                              () => setStep("contact")
                            );
                            return;
                          }
                          setStep("contact");
                        }}
                      >
                        <MessageCircle className="size-4" />
                        Send Combo on WhatsApp
                      </Button>
                    ) : (
                      <form onSubmit={handleSendComboToWhatsApp} className="space-y-2.5">
                        <div className="text-[11px] font-semibold text-[#F7F4ED]">
                          Enter your Name &amp; Mobile Number to send this custom combo:
                        </div>
                        <Input
                          required
                          value={buyerName}
                          onChange={(e) => setBuyerName(e.target.value)}
                          placeholder="Your Full Name *"
                          className="h-9 text-xs"
                        />
                        <Input
                          required
                          value={buyerPhone}
                          onChange={(e) => setBuyerPhone(e.target.value)}
                          placeholder="Mobile / WhatsApp Number *"
                          className="h-9 text-xs"
                        />
                        <Input
                          value={notes}
                          onChange={(e) => setNotes(e.target.value)}
                          placeholder="Occasion / ribbon color or note (optional)"
                          className="h-9 text-xs"
                        />

                        {error && (
                          <div className="rounded bg-[#2A1515] px-2.5 py-1.5 text-[11px] text-red-300">
                            {error}
                          </div>
                        )}

                        <div className="flex gap-2">
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={() => setStep("build")}
                          >
                            Back
                          </Button>
                          <Button
                            type="submit"
                            variant="whatsapp"
                            className="flex-1"
                            disabled={submitting}
                          >
                            <MessageCircle className="size-4" />
                            {submitting ? "Sending..." : "Confirm & Open WhatsApp"}
                          </Button>
                        </div>
                      </form>
                    )}
                  </div>
                </motion.div>
              </div>
            </div>
          )}
        </>
      ) : (
        <div className="py-10 text-center text-xs text-[#A6A6A6]">
          No combo sets configured yet. Add combo sets in Admin → Build a Combo.
        </div>
      )}
    </div>
  );
}
