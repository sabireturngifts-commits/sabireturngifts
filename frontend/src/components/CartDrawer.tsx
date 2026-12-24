import { MessageCircle, Minus, Plus, ShoppingBag, Tag, Trash2 } from "lucide-react";
import type { Cart, CustomerUser } from "@/types/catalog";
import { api } from "@/lib/api";
import { ProductVisual } from "@/components/ProductVisual";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { buildWhatsAppUrl, formatINR } from "@/lib/utils";

interface CartDrawerProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  cart: Cart | null;
  customer: CustomerUser | null;
  memberDiscountPercent?: number;
  onUpdateQuantity: (itemId: string, quantity: number) => Promise<void>;
  onRemoveItem: (itemId: string) => Promise<void>;
  onOpenSignIn: () => void;
  onProceedToBulkQuote: () => void;
}

export function CartDrawer({
  open,
  onOpenChange,
  cart,
  customer,
  memberDiscountPercent = 5,
  onUpdateQuantity,
  onRemoveItem,
  onOpenSignIn,
  onProceedToBulkQuote,
}: CartDrawerProps) {
  const items = cart?.items ?? [];
  const rawSubtotal = cart?.subtotal ?? 0;
  const memberDiscount = customer
    ? Math.round(rawSubtotal * (memberDiscountPercent / 100))
    : 0;
  const finalTotal = rawSubtotal - memberDiscount;

  const handleSendCartToWhatsApp = () => {
    if (!customer) {
      onOpenChange(false);
      onOpenSignIn();
      return;
    }
    const lines = [
      "Hello Sabi Return Gifts, here is my shortlisted gift order:",
      `Customer: ${customer.name} (${customer.email})${customer.phone ? ` • ${customer.phone}` : ""}`,
      ...items.map(
        (i) =>
          `• ${i.name} x ${i.quantity} pcs (${formatINR(i.unitPrice * i.quantity)})${
            i.customisationNote ? ` [${i.customisationNote}]` : ""
          }`
      ),
      `Total: ${formatINR(finalTotal)} (Includes ${memberDiscountPercent}% Member Discount)`,
    ];
    void api
      .recordCartCheckout({
        name: customer.name,
        email: customer.email,
        phone: customer.phone,
        notes: "WhatsApp Cart Checkout",
      })
      .catch(() => {});
    window.open(buildWhatsAppUrl(lines.join("\n")), "_blank", "noopener,noreferrer");
  };

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="right" className="flex flex-col justify-between p-0">
        <SheetHeader>
          <SheetTitle>Your Return Gift Cart ({cart?.totalItems ?? 0})</SheetTitle>
        </SheetHeader>

        <div className="flex-1 overflow-y-auto px-6 py-4">
          {!customer && items.length > 0 && (
            <div className="mb-4 flex items-center justify-between gap-2 rounded-lg border border-[#593C3B]/35 bg-[#593C3B]/15 px-3.5 py-2.5 text-xs text-[#593C3B]">
              <span className="flex items-center gap-1.5 font-semibold">
                <Tag className="size-3.5" />
                Sign in to save {memberDiscountPercent}% (
                {formatINR(Math.round(rawSubtotal * (memberDiscountPercent / 100)))})
              </span>
              <button
                type="button"
                onClick={() => {
                  onOpenChange(false);
                  onOpenSignIn();
                }}
                className="cursor-pointer font-bold underline"
              >
                Sign In
              </button>
            </div>
          )}

          {items.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center py-12 text-center">
              <div className="flex size-12 items-center justify-center rounded-full bg-[#FFFFFF] text-[#593C3B]">
                <ShoppingBag className="size-6" />
              </div>
              <h3 className="mt-4 font-heading text-lg font-bold text-[#332725]">
                Your gift cart is empty
              </h3>
              <p className="mt-1 max-w-xs text-xs text-[#6F5A56]">
                Browse our photocover chocolates, traditional tamboolam sets, or personalised gifts
                to build your celebration order.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {items.map((item) => (
                <div
                  key={item.id}
                  className="flex gap-3.5 rounded-lg border border-[#EBDCD7] bg-[#FFFFFF] p-3.5"
                >
                  <div className="w-20 shrink-0">
                    <ProductVisual
                      visualType={item.visualType}
                      className="aspect-square p-1.5"
                    />
                  </div>
                  <div className="flex flex-1 flex-col justify-between">
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <h4 className="font-heading text-sm font-bold leading-snug text-[#332725]">
                          {item.name}
                        </h4>
                        <button
                          type="button"
                          onClick={() => void onRemoveItem(item.id)}
                          aria-label={`Remove ${item.name}`}
                          className="text-[#6F5A56] transition-colors hover:text-[#B42318]"
                        >
                          <Trash2 className="size-3.5" />
                        </button>
                      </div>
                      <div className="mt-0.5 text-[11px] text-[#6F5A56]">
                        {formatINR(item.unitPrice)} {item.unitLabel}
                      </div>
                      {item.customisationNote && (
                        <div className="mt-1.5 rounded-sm bg-[#FFFFFF] px-2 py-1 text-[11px] font-medium text-[#332725]">
                          {item.customisationNote}
                        </div>
                      )}
                    </div>

                    <div className="mt-3 flex items-center justify-between">
                      <div className="inline-flex items-center rounded-md border border-[#EBDCD7] bg-[#FFF5F2]">
                        <button
                          type="button"
                          onClick={() => void onUpdateQuantity(item.id, item.quantity - 5)}
                          aria-label="Decrease quantity"
                          className="p-1.5 text-[#564441] hover:bg-[#FFFFFF]"
                        >
                          <Minus className="size-3" />
                        </button>
                        <span className="min-w-9 text-center text-xs font-semibold text-[#332725]">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => void onUpdateQuantity(item.id, item.quantity + 5)}
                          aria-label="Increase quantity"
                          className="p-1.5 text-[#564441] hover:bg-[#FFFFFF]"
                        >
                          <Plus className="size-3" />
                        </button>
                      </div>
                      <span className="font-heading text-base font-bold text-[#332725]">
                        {formatINR(item.unitPrice * item.quantity)}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {items.length > 0 && (
          <div className="space-y-3 border-t border-[#EBDCD7] bg-[#FFFFFF] p-6">
            <div className="space-y-1.5 text-xs">
              <div className="flex items-center justify-between text-[#6F5A56]">
                <span>Subtotal</span>
                <span>{formatINR(rawSubtotal)}</span>
              </div>
              {customer && (
                <div className="flex items-center justify-between font-semibold text-[#593C3B]">
                  <span>{memberDiscountPercent}% Member Discount</span>
                  <span>- {formatINR(memberDiscount)}</span>
                </div>
              )}
              <div className="flex items-center justify-between border-t border-[#EBDCD7] pt-2 text-sm">
                <span className="font-semibold text-[#332725]">Estimated Total</span>
                <span className="font-heading text-xl font-bold text-[#332725]">
                  {formatINR(finalTotal)}
                </span>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-2">
              {!customer ? (
                <Button
                  className="w-full"
                  onClick={() => {
                    onOpenChange(false);
                    onOpenSignIn();
                  }}
                >
                  Sign In to Send Order &amp; Save {memberDiscountPercent}%
                </Button>
              ) : (
                <>
                  <Button variant="whatsapp" className="w-full" onClick={handleSendCartToWhatsApp}>
                    <MessageCircle className="size-4" />
                    Send Order on WhatsApp (9363438753)
                  </Button>
                  <Button
                    variant="outline"
                    className="w-full"
                    onClick={() => {
                      onOpenChange(false);
                      onProceedToBulkQuote();
                    }}
                  >
                    Request Custom Proof &amp; Invoice
                  </Button>
                </>
              )}
            </div>
          </div>
        )}
      </SheetContent>
    </Sheet>
  );
}
