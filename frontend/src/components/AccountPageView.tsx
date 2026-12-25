import { useEffect, useState } from "react";
import {
  ArrowLeft,
  Heart,
  LogOut,
  Menu,
  MessageSquare,
  Package,
  ShoppingBag,
  Tag,
  User,
} from "lucide-react";
import type {
  AdminCustomerRecord,
  Cart,
  CustomerOrderRecord,
  CustomerUser,
  Product,
} from "@/types/catalog";
import { api } from "@/lib/api";
import { ProductVisual } from "@/components/ProductVisual";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { cn, formatINR, getMemberPrice } from "@/lib/utils";

type AccountTab = "orders" | "cart" | "inquiries" | "wishlist" | "profile";

interface AccountPageViewProps {
  customer: CustomerUser | null;
  cart: Cart | null;
  allProducts?: Product[];
  wishlistProducts: Product[];
  memberDiscountPercent: number;
  onBackHome: () => void;
  onOpenCart: () => void;
  onOpenProduct: (slug: string) => void;
  onToggleWishlist: (productId: string) => void;
  onOpenSignIn: () => void;
  onSignOut: () => void;
}

const STATUS_BADGE: Record<CustomerOrderRecord["status"], string> = {
  received: "bg-[#F9ECE8] text-[#593C3B] border-[#DEC9C2]",
  quoted: "bg-[#FEF6E7] text-[#945B0A] border-[#F0D3A0]",
  confirmed: "bg-[#EEF6F0] text-[#1A6B38] border-[#BBDAC5]",
  completed: "bg-[#593C3B] text-[#FFF5F2] border-[#593C3B]",
};

const SOURCE_LABEL: Record<CustomerOrderRecord["source"], string> = {
  "whatsapp-checkout": "Cart Checkout",
  "combo-builder": "Custom Combo",
  "bulk-inquiry": "Bulk Quote",
  "whatsapp-inquiry": "WhatsApp Inquiry",
};

function formatDate(iso?: string): string {
  if (!iso) return "—";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

export function AccountPageView({
  customer,
  cart,
  allProducts = [],
  wishlistProducts,
  memberDiscountPercent,
  onBackHome,
  onOpenCart,
  onOpenProduct,
  onToggleWishlist,
  onOpenSignIn,
  onSignOut,
}: AccountPageViewProps) {
  const [activeTab, setActiveTab] = useState<AccountTab>("orders");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [profile, setProfile] = useState<AdminCustomerRecord | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!customer) {
      setProfile(null);
      return;
    }
    let cancelled = false;
    setLoading(true);
    setError(null);
    api
      .getCustomerProfile()
      .then((res) => {
        if (!cancelled) setProfile(res.profile);
      })
      .catch((err) => {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : "Could not load account history.");
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [customer]);

  if (!customer) {
    return (
      <div className="bg-[#FFF5F2] py-16">
        <div className="mx-auto max-w-lg rounded-lg border border-[#EBDCD7] bg-[#FFFFFF] px-6 py-12 text-center">
          <div className="mx-auto flex size-14 items-center justify-center rounded-full bg-[#F9ECE8] text-[#593C3B]">
            <User className="size-7" />
          </div>
          <h1 className="mt-4 font-heading text-2xl font-medium text-[#332725]">
            Sign in to view your account
          </h1>
          <p className="mt-2 text-xs leading-relaxed text-[#6F5A56] sm:text-sm">
            Access your saved cart, order history, custom combo requests, wishlist, and{" "}
            {memberDiscountPercent}% member savings.
          </p>
          <div className="mt-6 flex justify-center gap-3">
            <Button onClick={onOpenSignIn}>Sign In / Create Account</Button>
            <Button variant="outline" onClick={onBackHome}>
              Back Home
            </Button>
          </div>
        </div>
      </div>
    );
  }

  const allActivity = profile?.orders ?? [];
  const purchaseOrders = allActivity.filter(
    (o) => o.source === "whatsapp-checkout" || o.source === "combo-builder"
  );
  const inquiryOrders = allActivity.filter(
    (o) => o.source === "bulk-inquiry" || o.source === "whatsapp-inquiry"
  );

  const liveCartItems =
    cart && cart.items.length > 0 ? cart.items : profile?.activeCart.items ?? [];
  const liveCartCount =
    cart && cart.items.length > 0
      ? cart.totalItems
      : profile?.activeCart.totalItems ?? 0;
  const liveCartSubtotal =
    cart && cart.items.length > 0
      ? cart.subtotal
      : profile?.activeCart.subtotal ?? 0;

  const navItems: Array<{
    key: AccountTab;
    label: string;
    icon: typeof Package;
    count?: number;
  }> = [
    { key: "orders", label: "My Orders", icon: Package, count: purchaseOrders.length },
    { key: "cart", label: "My Cart", icon: ShoppingBag, count: liveCartCount },
    {
      key: "inquiries",
      label: "Inquiries & Quotes",
      icon: MessageSquare,
      count: inquiryOrders.length,
    },
    { key: "wishlist", label: "My Wishlist", icon: Heart, count: wishlistProducts.length },
    { key: "profile", label: "Profile Details", icon: User },
  ];

  const renderOrderList = (list: CustomerOrderRecord[], emptyText: string) => {
    if (loading) {
      return (
        <div className="rounded-lg border border-[#EBDCD7] bg-[#FFFFFF] px-6 py-12 text-center text-xs text-[#6F5A56]">
          Loading your activity...
        </div>
      );
    }
    if (error) {
      return (
        <div className="rounded-lg border border-[#F3CACA] bg-[#FDF2F2] px-6 py-8 text-center text-xs text-[#9B2C2C]">
          {error}
        </div>
      );
    }
    if (list.length === 0) {
      return (
        <div className="rounded-lg border border-[#EBDCD7] bg-[#FFFFFF] px-6 py-12 text-center">
          <Package className="mx-auto size-8 text-[#D9A69C]" />
          <p className="mt-3 text-sm font-medium text-[#332725]">{emptyText}</p>
          <Button variant="outline" size="sm" className="mt-4" onClick={onBackHome}>
            Explore Gifts
          </Button>
        </div>
      );
    }

    return (
      <div className="space-y-4">
        {list.map((order) => (
          <article
            key={order.orderId}
            className="rounded-lg border border-[#EBDCD7] bg-[#FFFFFF] p-4 sm:p-5"
          >
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#EBDCD7] pb-3">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-heading text-sm font-semibold text-[#332725]">
                    {order.orderId}
                  </span>
                  <span className="rounded-sm bg-[#F9ECE8] px-2 py-0.5 text-[10px] font-semibold text-[#593C3B]">
                    {SOURCE_LABEL[order.source] ?? order.source}
                  </span>
                </div>
                <p className="mt-0.5 text-[11px] text-[#6F5A56]">
                  Placed on {formatDate(order.createdAt)}
                  {order.occasion ? ` · ${order.occasion}` : ""}
                </p>
              </div>

              <span
                className={cn(
                  "rounded-full border px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide",
                  STATUS_BADGE[order.status] ?? STATUS_BADGE.received
                )}
              >
                {order.status}
              </span>
            </div>

            {order.items.length > 0 && (
              <div className="mt-3 space-y-2">
                {order.items.map((item, idx) => (
                  <div
                    key={`${order.orderId}-${item.productId}-${idx}`}
                    className="flex items-start justify-between gap-3 text-xs"
                  >
                    <div className="min-w-0">
                      <div className="font-medium text-[#332725]">{item.name}</div>
                      <div className="text-[11px] text-[#6F5A56]">
                        Qty: {item.quantity} × {formatINR(item.unitPrice)}
                        {item.customisationNote ? ` · ${item.customisationNote}` : ""}
                      </div>
                    </div>
                    <span className="shrink-0 font-semibold text-[#332725]">
                      {formatINR(item.lineTotal)}
                    </span>
                  </div>
                ))}
              </div>
            )}

            {order.notes && (
              <p className="mt-3 rounded-sm bg-[#FFF5F2] px-3 py-2 text-[11px] text-[#564441]">
                <strong>Note:</strong> {order.notes}
              </p>
            )}

            <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-[#EBDCD7] pt-3 text-xs">
              <span className="text-[#6F5A56]">
                {order.estimatedQuantity > 0
                  ? `Estimated Qty: ${order.estimatedQuantity} pcs`
                  : "Custom request"}
                {order.eventDate ? ` · Event: ${order.eventDate}` : ""}
              </span>
              {order.totalAmount > 0 && (
                <div className="text-right">
                  {order.discountAmount > 0 && (
                    <span className="mr-2 text-[11px] text-[#1A8744]">
                      Saved {formatINR(order.discountAmount)}
                    </span>
                  )}
                  <span className="font-heading text-sm font-semibold text-[#593C3B]">
                    Total: {formatINR(order.totalAmount)}
                  </span>
                </div>
              )}
            </div>
          </article>
        ))}
      </div>
    );
  };

  return (
    <div className="min-h-[70vh] bg-[#FFF5F2] py-6 sm:py-10">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <button
          type="button"
          onClick={onBackHome}
          className="inline-flex cursor-pointer items-center gap-1.5 text-xs font-medium text-[#6F5A56] transition-colors hover:text-[#593C3B]"
        >
          <ArrowLeft className="size-3.5" />
          Back to Storefront
        </button>

        {/* Mobile Compact Flipkart-style Hamburger Account Bar */}
        <div className="mt-4 flex items-center justify-between gap-3 rounded-lg border border-[#EBDCD7] bg-[#FFFFFF] p-3 lg:hidden">
          <div className="flex min-w-0 items-center gap-2.5">
            <Sheet open={mobileMenuOpen} onOpenChange={setMobileMenuOpen}>
              <SheetTrigger asChild>
                <button
                  type="button"
                  data-no-choco="true"
                  aria-label="Open account menu"
                  className="inline-flex size-9 shrink-0 cursor-pointer items-center justify-center rounded-md border border-[#DEC9C2] bg-[#FFF5F2] text-[#593C3B]"
                >
                  <Menu className="size-4.5" />
                </button>
              </SheetTrigger>
              <SheetContent side="left" className="w-[82vw] max-w-xs bg-[#FFF5F2] p-0">
                <SheetHeader className="border-b border-[#EBDCD7] bg-[#FFFFFF] px-4 py-4 text-left">
                  <div className="flex items-center gap-3">
                    {customer.avatarUrl ? (
                      <img
                        src={customer.avatarUrl}
                        alt={customer.name}
                        className="size-10 shrink-0 rounded-full border border-[#DEC9C2] object-cover"
                      />
                    ) : (
                      <div className="flex size-10 shrink-0 items-center justify-center rounded-full bg-[#593C3B] font-heading text-base font-semibold text-[#FFF5F2]">
                        {customer.name.charAt(0).toUpperCase()}
                      </div>
                    )}
                    <div className="min-w-0">
                      <SheetTitle className="truncate font-heading text-sm font-semibold text-[#332725]">
                        {customer.name}
                      </SheetTitle>
                      <span className="mt-0.5 inline-flex items-center gap-1 rounded-sm bg-[#F9ECE8] px-1.5 py-0.5 text-[10px] font-semibold text-[#593C3B]">
                        <Tag className="size-2.5" />
                        {memberDiscountPercent}% Member Off
                      </span>
                    </div>
                  </div>
                </SheetHeader>
                <nav
                  aria-label="Mobile account sections"
                  className="m-3 overflow-hidden rounded-lg border border-[#EBDCD7] bg-[#FFFFFF]"
                >
                  <div className="divide-y divide-[#EBDCD7]">
                    {navItems.map((item) => {
                      const Icon = item.icon;
                      const active = activeTab === item.key;
                      return (
                        <button
                          key={`mob-${item.key}`}
                          type="button"
                          data-no-choco="true"
                          onClick={() => {
                            setActiveTab(item.key);
                            setMobileMenuOpen(false);
                          }}
                          className={cn(
                            "flex w-full cursor-pointer items-center justify-between px-4 py-3.5 text-left text-sm font-medium transition-colors",
                            active
                              ? "bg-[#F9ECE8] font-semibold text-[#593C3B]"
                              : "text-[#332725] hover:bg-[#FFF5F2]"
                          )}
                        >
                          <span className="flex items-center gap-2.5">
                            <Icon className="size-4 shrink-0" />
                            <span>{item.label}</span>
                          </span>
                          {typeof item.count === "number" && (
                            <span className="rounded-full bg-[#EBDCD7]/80 px-2 py-0.5 text-[10px] font-semibold text-[#593C3B]">
                              {item.count}
                            </span>
                          )}
                        </button>
                      );
                    })}
                    <button
                      type="button"
                      data-no-choco="true"
                      onClick={() => {
                        setMobileMenuOpen(false);
                        onSignOut();
                      }}
                      className="flex w-full cursor-pointer items-center gap-2.5 px-4 py-3.5 text-left text-sm font-semibold text-[#B42318] transition-colors hover:bg-[#FDF2F2]"
                    >
                      <LogOut className="size-4 shrink-0" />
                      <span>Sign Out</span>
                    </button>
                  </div>
                </nav>
              </SheetContent>
            </Sheet>

            <div className="min-w-0">
              <div className="text-[10px] font-semibold tracking-wider text-[#6F5A56] uppercase">
                My Account
              </div>
              <div className="truncate font-heading text-sm font-semibold text-[#332725]">
                {navItems.find((n) => n.key === activeTab)?.label}
              </div>
            </div>
          </div>

          <span className="inline-flex shrink-0 items-center gap-1 rounded-sm bg-[#F9ECE8] px-2 py-1 text-[10px] font-semibold text-[#593C3B]">
            <Tag className="size-2.5" />
            {memberDiscountPercent}% Off
          </span>
        </div>

        {/* Flipkart-style 2-Column Account Layout */}
        <div className="mt-4 grid grid-cols-1 gap-5 lg:mt-5 lg:grid-cols-12">
          {/* Desktop Profile Sidebar (hidden on mobile — uses hamburger drawer above) */}
          <aside className="hidden space-y-4 lg:col-span-4 lg:block xl:col-span-3">
            {/* Greeting Card */}
            <div className="flex items-center gap-3 rounded-lg border border-[#EBDCD7] bg-[#FFFFFF] p-4">
              {customer.avatarUrl ? (
                <img
                  src={customer.avatarUrl}
                  alt={customer.name}
                  className="size-12 shrink-0 rounded-full border border-[#DEC9C2] object-cover"
                />
              ) : (
                <div className="flex size-12 shrink-0 items-center justify-center rounded-full bg-[#593C3B] font-heading text-lg font-semibold text-[#FFF5F2]">
                  {customer.name.charAt(0).toUpperCase()}
                </div>
              )}
              <div className="min-w-0">
                <p className="text-[11px] text-[#6F5A56]">Hello,</p>
                <h1 className="truncate font-heading text-base font-semibold text-[#332725]">
                  {customer.name}
                </h1>
                <span className="mt-0.5 inline-flex items-center gap-1 rounded-sm bg-[#F9ECE8] px-1.5 py-0.5 text-[10px] font-semibold text-[#593C3B]">
                  <Tag className="size-2.5" />
                  {memberDiscountPercent}% Member Off
                </span>
              </div>
            </div>

            {/* Navigation Menu */}
            <nav
              aria-label="Account sections"
              className="overflow-hidden rounded-lg border border-[#EBDCD7] bg-[#FFFFFF]"
            >
              <div className="divide-y divide-[#EBDCD7]">
                {navItems.map((item) => {
                  const Icon = item.icon;
                  const active = activeTab === item.key;
                  return (
                    <button
                      key={item.key}
                      type="button"
                      data-no-choco="true"
                      onClick={() => setActiveTab(item.key)}
                      className={cn(
                        "flex w-full cursor-pointer items-center justify-between px-4 py-3.5 text-left text-xs font-medium transition-colors sm:text-sm",
                        active
                          ? "bg-[#F9ECE8] font-semibold text-[#593C3B]"
                          : "text-[#332725] hover:bg-[#FFF5F2]"
                      )}
                    >
                      <span className="flex items-center gap-2.5">
                        <Icon className="size-4 shrink-0" />
                        <span>{item.label}</span>
                      </span>
                      {typeof item.count === "number" && (
                        <span className="rounded-full bg-[#EBDCD7]/80 px-2 py-0.5 text-[10px] font-semibold text-[#593C3B]">
                          {item.count}
                        </span>
                      )}
                    </button>
                  );
                })}

                <button
                  type="button"
                  data-no-choco="true"
                  onClick={onSignOut}
                  className="flex w-full cursor-pointer items-center gap-2.5 px-4 py-3.5 text-left text-xs font-semibold text-[#B42318] transition-colors hover:bg-[#FDF2F2] sm:text-sm"
                >
                  <LogOut className="size-4 shrink-0" />
                  <span>Sign Out</span>
                </button>
              </div>
            </nav>
          </aside>

          {/* Right Activity Panel */}
          <div className="space-y-5 lg:col-span-8 xl:col-span-9">
            {/* Compact KPI Overview Strip */}
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              <div className="rounded-lg border border-[#EBDCD7] bg-[#FFFFFF] p-4">
                <div className="text-[11px] font-medium text-[#6F5A56]">Total Orders</div>
                <div className="mt-1 font-heading text-xl font-semibold text-[#593C3B]">
                  {profile?.totalOrdersCount ?? 0}
                </div>
              </div>
              <div className="rounded-lg border border-[#EBDCD7] bg-[#FFFFFF] p-4">
                <div className="text-[11px] font-medium text-[#6F5A56]">Total Value</div>
                <div className="mt-1 font-heading text-xl font-semibold text-[#593C3B]">
                  {formatINR(profile?.totalPurchasedValue ?? 0)}
                </div>
              </div>
              <div className="rounded-lg border border-[#EBDCD7] bg-[#FFFFFF] p-4">
                <div className="text-[11px] font-medium text-[#6F5A56]">Items in Cart</div>
                <div className="mt-1 font-heading text-xl font-semibold text-[#593C3B]">
                  {liveCartCount}
                </div>
              </div>
              <div className="rounded-lg border border-[#EBDCD7] bg-[#FFFFFF] p-4">
                <div className="text-[11px] font-medium text-[#6F5A56]">Saved Wishlist</div>
                <div className="mt-1 font-heading text-xl font-semibold text-[#593C3B]">
                  {wishlistProducts.length}
                </div>
              </div>
            </div>

            {activeTab === "orders" && (
              <section aria-label="My Orders">
                <h2 className="mb-3 font-heading text-xl font-medium text-[#332725]">
                  My Orders &amp; Custom Combos
                </h2>
                {renderOrderList(
                  purchaseOrders,
                  "You haven't placed any orders yet."
                )}
              </section>
            )}

            {activeTab === "inquiries" && (
              <section aria-label="Inquiries and Quotes">
                <h2 className="mb-3 font-heading text-xl font-medium text-[#332725]">
                  My Inquiries &amp; WhatsApp Quotes
                </h2>
                {renderOrderList(
                  inquiryOrders,
                  "No bulk quotes or WhatsApp inquiries yet."
                )}
              </section>
            )}

            {activeTab === "cart" && (
              <section aria-label="Saved Cart">
                <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                  <h2 className="font-heading text-xl font-medium text-[#332725]">
                    My Cart ({liveCartCount} items)
                  </h2>
                  {liveCartItems.length > 0 && (
                    <Button size="sm" onClick={onOpenCart}>
                      Open Cart &amp; Checkout
                    </Button>
                  )}
                </div>

                {liveCartItems.length === 0 ? (
                  <div className="rounded-lg border border-[#EBDCD7] bg-[#FFFFFF] px-6 py-12 text-center">
                    <ShoppingBag className="mx-auto size-8 text-[#D9A69C]" />
                    <p className="mt-3 text-sm font-medium text-[#332725]">
                      Your cart is currently empty.
                    </p>
                    <Button variant="outline" size="sm" className="mt-4" onClick={onBackHome}>
                      Continue Shopping
                    </Button>
                  </div>
                ) : (
                  <div className="space-y-3 rounded-lg border border-[#EBDCD7] bg-[#FFFFFF] p-4 sm:p-5">
                    {liveCartItems.map((item) => {
                      const matchedProd = allProducts.find(
                        (p) => p.id === item.productId || p.slug === item.slug
                      );
                      return (
                      <div
                        key={item.id}
                        className="flex items-center justify-between gap-3 border-b border-[#EBDCD7] pb-3 last:border-b-0 last:pb-0"
                      >
                        <div className="flex min-w-0 items-center gap-3">
                          <div className="w-16 shrink-0 overflow-hidden rounded-sm border border-[#EBDCD7]">
                            <ProductVisual
                              imageUrl={matchedProd?.imageUrl}
                              alt={item.name}
                              className="aspect-square rounded-none border-0"
                            />
                          </div>
                          <div className="min-w-0">
                            <button
                              type="button"
                              onClick={() => onOpenProduct(item.slug)}
                              className="cursor-pointer truncate text-left text-xs font-semibold text-[#332725] hover:text-[#593C3B] sm:text-sm"
                            >
                              {item.name}
                            </button>
                            <div className="text-[11px] text-[#6F5A56]">
                              Qty: {item.quantity} × {formatINR(item.unitPrice)}
                              {item.customisationNote ? ` · ${item.customisationNote}` : ""}
                            </div>
                          </div>
                        </div>
                        <span className="shrink-0 font-heading text-sm font-semibold text-[#332725]">
                          {formatINR(item.unitPrice * item.quantity)}
                        </span>
                      </div>
                      );
                    })}
                    <div className="flex items-center justify-between border-t border-[#DEC9C2] pt-3 text-sm">
                      <span className="font-medium text-[#6F5A56]">Cart Subtotal</span>
                      <span className="font-heading text-base font-semibold text-[#593C3B]">
                        {formatINR(liveCartSubtotal)}
                      </span>
                    </div>
                  </div>
                )}
              </section>
            )}

            {activeTab === "wishlist" && (
              <section aria-label="My Wishlist">
                <h2 className="mb-3 font-heading text-xl font-medium text-[#332725]">
                  My Wishlist ({wishlistProducts.length})
                </h2>
                {wishlistProducts.length === 0 ? (
                  <div className="rounded-lg border border-[#EBDCD7] bg-[#FFFFFF] px-6 py-12 text-center">
                    <Heart className="mx-auto size-8 text-[#D9A69C]" />
                    <p className="mt-3 text-sm font-medium text-[#332725]">
                      No saved favourites yet.
                    </p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    {wishlistProducts.map((product) => (
                      <div
                        key={product.id}
                        className="flex flex-col justify-between rounded-lg border border-[#EBDCD7] bg-[#FFFFFF] p-3"
                      >
                        <button
                          type="button"
                          onClick={() => onOpenProduct(product.slug)}
                          className="cursor-pointer text-left"
                        >
                          <ProductVisual
                            imageUrl={product.imageUrl}
                            alt={product.name}
                            className="rounded-sm"
                          />
                          <div className="mt-2.5 line-clamp-2 font-heading text-sm font-medium text-[#332725]">
                            {product.name}
                          </div>
                          <div className="mt-1 flex items-baseline gap-2 text-xs">
                            <span className="font-semibold text-[#332725]">
                              {formatINR(product.price)}
                            </span>
                            <span className="text-[10px] font-semibold text-[#593C3B]">
                              Member {formatINR(getMemberPrice(product.price, memberDiscountPercent))}
                            </span>
                          </div>
                        </button>
                        <div className="mt-3 flex gap-2">
                          <Button
                            size="sm"
                            variant="outline"
                            className="flex-1 text-xs"
                            onClick={() => onOpenProduct(product.slug)}
                          >
                            View Product
                          </Button>
                          <Button
                            size="sm"
                            variant="ghost"
                            className="px-2 text-xs text-[#B42318]"
                            onClick={() => onToggleWishlist(product.id)}
                          >
                            Remove
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </section>
            )}

            {activeTab === "profile" && (
              <section
                aria-label="Profile Details"
                className="rounded-lg border border-[#EBDCD7] bg-[#FFFFFF] p-5 sm:p-6"
              >
                <h2 className="font-heading text-xl font-medium text-[#332725]">
                  Personal Information
                </h2>
                <div className="mt-5 grid grid-cols-1 gap-4 text-sm sm:grid-cols-2">
                  <div className="rounded-md bg-[#FFF5F2] p-3.5">
                    <div className="text-[11px] font-semibold tracking-wider text-[#6F5A56] uppercase">
                      Full Name
                    </div>
                    <div className="mt-1 font-medium text-[#332725]">{customer.name}</div>
                  </div>
                  <div className="rounded-md bg-[#FFF5F2] p-3.5">
                    <div className="text-[11px] font-semibold tracking-wider text-[#6F5A56] uppercase">
                      Email Address
                    </div>
                    <div className="mt-1 truncate font-medium text-[#332725]">
                      {customer.email}
                    </div>
                  </div>
                  <div className="rounded-md bg-[#FFF5F2] p-3.5">
                    <div className="text-[11px] font-semibold tracking-wider text-[#6F5A56] uppercase">
                      Phone / WhatsApp
                    </div>
                    <div className="mt-1 font-medium text-[#332725]">
                      {profile?.phone || customer.phone || "Not added yet"}
                    </div>
                  </div>
                  <div className="rounded-md bg-[#FFF5F2] p-3.5">
                    <div className="text-[11px] font-semibold tracking-wider text-[#6F5A56] uppercase">
                      Sign-In Method &amp; Member Since
                    </div>
                    <div className="mt-1 font-medium text-[#332725] capitalize">
                      {customer.authProvider || "email"} · {formatDate(customer.createdAt)}
                    </div>
                  </div>
                </div>
                <div className="mt-5 flex justify-end border-t border-[#EBDCD7] pt-4">
                  <Button variant="outline" onClick={onSignOut}>
                    <LogOut className="size-4" />
                    Sign Out of Account
                  </Button>
                </div>
              </section>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
