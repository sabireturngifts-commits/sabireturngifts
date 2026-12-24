import { useState } from "react";
import {
  ChevronDown,
  ChevronRight,
  Heart,
  Menu,
  MessageCircle,
  Search,
  ShoppingBag,
  User,
  X,
} from "lucide-react";
import type { AnnouncementItem, CustomerUser, MainCategory } from "@/types/catalog";
import { CategoryIcon } from "@/components/CategoryIcon";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Marquee } from "@/components/ui/marquee";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { cn } from "@/lib/utils";

interface HeaderProps {
  categories: MainCategory[];
  announcements: AnnouncementItem[];
  cartItemCount: number;
  wishlistCount: number;
  customer: CustomerUser | null;
  memberDiscountPercent?: number;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  onGoHome: () => void;
  onSelectCategory: (categorySlug: string, subcategorySlug?: string) => void;
  onNavigateTarget: (target: string) => void;
  onOpenCart: () => void;
  onOpenWishlist: () => void;
  onOpenSignIn: () => void;
  onSignOutCustomer: () => void;
  onOpenWhatsApp: (productTitle?: string) => void;
  onOpenBulkQuote: (prefillOccasion?: string) => void;
  onOpenComboBuilder?: () => void;
}

export function Header({
  categories,
  announcements,
  cartItemCount,
  wishlistCount,
  customer,
  memberDiscountPercent = 5,
  searchQuery,
  onSearchChange,
  onGoHome,
  onSelectCategory,
  onNavigateTarget,
  onOpenCart,
  onOpenWishlist,
  onOpenSignIn,
  onSignOutCustomer,
  onOpenWhatsApp,
  onOpenBulkQuote,
  onOpenComboBuilder,
}: HeaderProps) {
  const [megaOpen, setMegaOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [hoveredCatSlug, setHoveredCatSlug] = useState<string>(
    categories[0]?.slug ?? ""
  );
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const activeHoverCat =
    categories.find((c) => c.slug === hoveredCatSlug) ?? categories[0];

  const handleCategoryClick = (categorySlug: string, subcategorySlug?: string) => {
    onSelectCategory(categorySlug, subcategorySlug);
    setMegaOpen(false);
    setMobileMenuOpen(false);
  };

  const runnerItems =
    announcements.length > 0
      ? announcements
      : [
          {
            id: "fallback-ann",
            text: "Customised return gifts dispatched across India within 2–4 business days",
            linkTarget: "#catalog",
            ctaLabel: "Shop Now",
            displayOrder: 1,
            isActive: true,
          },
          {
            id: "fallback-member",
            text: `Sign in to save ${memberDiscountPercent}% on every celebration order`,
            linkTarget: "action:signin",
            displayOrder: 2,
            isActive: true,
          },
        ];

  return (
    <header className="sticky top-0 z-40 w-full bg-[#F8F7F0]/95 backdrop-blur-sm">
      {/* Slim Deep Emerald Utility Ticker */}
      <div className="overflow-hidden bg-[#064E3B] text-[#F8F7F0]">
        <Marquee
          pauseOnHover
          repeat={3}
          className="p-0 py-1.5 [--duration:38s] [--gap:2.5rem]"
        >
          {runnerItems.map((item) => (
            <div
              key={item.id}
              className="inline-flex shrink-0 items-center gap-2.5 text-[11px] font-medium tracking-wide"
            >
              <span className="size-1 rounded-full bg-[#B6C9A8]" aria-hidden="true" />
              <span className="whitespace-nowrap text-[#F8F7F0]/95">{item.text}</span>
              {item.ctaLabel && (
                <button
                  type="button"
                  onClick={() => item.linkTarget && onNavigateTarget(item.linkTarget)}
                  className="cursor-pointer text-[#B6C9A8] underline underline-offset-2 transition-colors hover:text-white"
                >
                  {item.ctaLabel}
                </button>
              )}
            </div>
          ))}
        </Marquee>
      </div>

      {/* Single Clean Editorial Masthead */}
      <div className="border-b border-[#E3E6DC]">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:h-[72px] sm:px-6 lg:px-8">
          {/* Left: Mobile Trigger + Brand Mark */}
          <div className="flex min-w-0 items-center gap-2.5">
            <Sheet open={mobileMenuOpen} onOpenChange={setMobileMenuOpen}>
              <SheetTrigger asChild>
                <button
                  type="button"
                  aria-label="Open menu"
                  className="inline-flex size-9 shrink-0 cursor-pointer items-center justify-center rounded-sm text-[#202820] hover:bg-[#EFF3EA] lg:hidden"
                >
                  <Menu className="size-5" />
                </button>
              </SheetTrigger>
              <SheetContent side="left" className="w-[86vw] max-w-sm bg-[#F8F7F0] p-0">
                <SheetHeader className="border-b border-[#E3E6DC] bg-white px-5 py-4 text-left">
                  <SheetTitle className="font-heading text-lg font-semibold text-[#202820]">
                    Sabi Return Gifts
                  </SheetTitle>
                </SheetHeader>
                <div className="flex-1 overflow-y-auto px-4 py-4">
                  <div className="relative mb-4">
                    <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-[#5B655B]" />
                    <Input
                      type="search"
                      value={searchQuery}
                      onChange={(e) => onSearchChange(e.target.value)}
                      placeholder="Search gifts..."
                      className="h-9 pl-9 text-xs"
                    />
                  </div>

                  <div className="space-y-1 border-b border-[#E3E6DC] pb-4 text-sm font-medium text-[#202820]">
                    <button
                      type="button"
                      onClick={() => {
                        onGoHome();
                        setMobileMenuOpen(false);
                      }}
                      className="block w-full cursor-pointer rounded-sm px-2.5 py-2 text-left hover:bg-[#EFF3EA]"
                    >
                      Home
                    </button>
                    <button
                      type="button"
                      onClick={() => handleCategoryClick("all")}
                      className="block w-full cursor-pointer rounded-sm px-2.5 py-2 text-left hover:bg-[#EFF3EA]"
                    >
                      All Collections
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setMobileMenuOpen(false);
                        onNavigateTarget("#choco-photocover");
                      }}
                      className="block w-full cursor-pointer rounded-sm px-2.5 py-2 text-left hover:bg-[#EFF3EA]"
                    >
                      Choco Photocover
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setMobileMenuOpen(false);
                        if (onOpenComboBuilder) onOpenComboBuilder();
                        else handleCategoryClick("combo-sets");
                      }}
                      className="block w-full cursor-pointer rounded-sm px-2.5 py-2 text-left hover:bg-[#EFF3EA]"
                    >
                      Build a Combo
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setMobileMenuOpen(false);
                        onOpenBulkQuote();
                      }}
                      className="block w-full cursor-pointer rounded-sm px-2.5 py-2 text-left hover:bg-[#EFF3EA]"
                    >
                      Bulk Orders &amp; Contact
                    </button>
                  </div>

                  <div className="mt-4">
                    <div className="px-2.5 text-[11px] font-semibold tracking-wider text-[#5B655B] uppercase">
                      Categories
                    </div>
                    <div className="mt-2 space-y-0.5">
                      {categories.map((cat) => (
                        <button
                          key={cat.slug}
                          type="button"
                          onClick={() => handleCategoryClick(cat.slug)}
                          className="flex w-full cursor-pointer items-center justify-between rounded-sm px-2.5 py-2 text-left text-sm text-[#202820] hover:bg-[#EFF3EA]"
                        >
                          <span className="truncate">{cat.name}</span>
                          <ChevronRight className="size-3.5 text-[#5B655B]" />
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </SheetContent>
            </Sheet>

            <button
              type="button"
              onClick={onGoHome}
              className="flex min-w-0 cursor-pointer items-center gap-2.5 text-left focus:outline-none"
            >
              <div className="flex size-8 shrink-0 items-center justify-center overflow-hidden rounded-full border border-[#064E3B]/30 bg-[#0e0b09] p-0.5 sm:size-9">
                <img
                  src="/images/logo-sr-gold.jpg"
                  alt="SR Monogram"
                  className="h-full w-full rounded-full object-contain object-center"
                />
              </div>
              <div className="min-w-0">
                <span className="block truncate font-heading text-base font-semibold tracking-tight text-[#202820] sm:text-xl">
                  Sabi Return Gifts
                </span>
              </div>
            </button>
          </div>

          {/* Center: Spacious Editorial Primary Navigation (Desktop) */}
          <nav
            aria-label="Primary navigation"
            className="hidden items-center gap-7 text-[13px] font-medium text-[#202820] lg:flex"
          >
            <div
              className="relative"
              onMouseEnter={() => setMegaOpen(true)}
              onMouseLeave={() => setMegaOpen(false)}
            >
              <button
                type="button"
                onClick={() => handleCategoryClick("all")}
                className="inline-flex cursor-pointer items-center gap-1 py-2 transition-colors hover:text-[#064E3B]"
              >
                Shop All
                <ChevronDown className={cn("size-3.5 transition-transform", megaOpen && "rotate-180")} />
              </button>

              {megaOpen && activeHoverCat && (
                <div className="absolute top-full left-1/2 z-50 w-[680px] -translate-x-1/2 pt-2">
                  <div className="grid grid-cols-12 overflow-hidden rounded-md border border-[#D6DCCF] bg-white shadow-[0_24px_60px_rgba(32,40,32,0.12)]">
                    <div className="col-span-5 border-r border-[#E3E6DC] bg-[#F8F7F0] p-3">
                      <div className="max-h-[340px] space-y-0.5 overflow-y-auto">
                        {categories.map((cat) => (
                          <button
                            key={cat.slug}
                            type="button"
                            onMouseEnter={() => setHoveredCatSlug(cat.slug)}
                            onClick={() => handleCategoryClick(cat.slug)}
                            className={cn(
                              "flex w-full cursor-pointer items-center justify-between rounded-sm px-3 py-2 text-left text-xs transition-colors",
                              activeHoverCat.slug === cat.slug
                                ? "bg-white font-semibold text-[#064E3B]"
                                : "text-[#202820] hover:bg-white/70"
                            )}
                          >
                            <span className="inline-flex items-center gap-2 truncate">
                              <CategoryIcon iconKey={cat.iconKey} className="size-3.5 text-[#064E3B]" />
                              <span className="truncate">{cat.name}</span>
                            </span>
                            <ChevronRight className="size-3 shrink-0 text-[#5B655B]" />
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="col-span-7 flex flex-col justify-between p-5">
                      <div>
                        <div className="flex items-start justify-between gap-2 border-b border-[#E3E6DC] pb-3">
                          <div>
                            <h4 className="font-heading text-lg font-semibold text-[#202820]">
                              {activeHoverCat.name}
                            </h4>
                            <p className="mt-0.5 text-xs text-[#5B655B]">
                              {activeHoverCat.tagline}
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() => handleCategoryClick(activeHoverCat.slug)}
                            className="shrink-0 cursor-pointer text-xs font-semibold text-[#064E3B] underline underline-offset-4"
                          >
                            View all
                          </button>
                        </div>

                        <div className="mt-4 grid max-h-[220px] grid-cols-2 gap-x-4 gap-y-2 overflow-y-auto">
                          {activeHoverCat.subcategories.map((sub) => (
                            <button
                              key={sub.slug}
                              type="button"
                              onClick={() => handleCategoryClick(activeHoverCat.slug, sub.slug)}
                              className="cursor-pointer truncate text-left text-xs text-[#202820] hover:text-[#064E3B] hover:underline"
                            >
                              {sub.name}
                            </button>
                          ))}
                          {activeHoverCat.subcategories.length === 0 && (
                            <p className="col-span-2 text-xs text-[#5B655B]">
                              Browse all products in this collection.
                            </p>
                          )}
                        </div>
                      </div>

                      <div className="mt-4 flex items-center justify-between border-t border-[#E3E6DC] pt-3 text-xs">
                        <span className="text-[#5B655B]">Need bulk pricing?</span>
                        <button
                          type="button"
                          onClick={() => {
                            setMegaOpen(false);
                            onOpenWhatsApp(activeHoverCat.name);
                          }}
                          className="cursor-pointer font-semibold text-[#064E3B] underline underline-offset-2"
                        >
                          Ask on WhatsApp
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={() => onNavigateTarget("#choco-photocover")}
              className="cursor-pointer py-2 transition-colors hover:text-[#064E3B]"
            >
              Photocover
            </button>

            <button
              type="button"
              onClick={() => {
                if (onOpenComboBuilder) onOpenComboBuilder();
                else handleCategoryClick("combo-sets");
              }}
              className="cursor-pointer py-2 transition-colors hover:text-[#064E3B]"
            >
              Build a Combo
            </button>

            <button
              type="button"
              onClick={() => onNavigateTarget("#guides")}
              className="cursor-pointer py-2 transition-colors hover:text-[#064E3B]"
            >
              How It Works
            </button>

            <button
              type="button"
              onClick={() => onOpenBulkQuote()}
              className="cursor-pointer py-2 transition-colors hover:text-[#064E3B]"
            >
              Bulk Orders
            </button>
          </nav>

          {/* Right: Quiet, Minimal Utility Controls */}
          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
            <button
              type="button"
              onClick={() => setSearchOpen((prev) => !prev)}
              aria-label="Toggle search"
              className="inline-flex size-9 cursor-pointer items-center justify-center rounded-sm text-[#202820] transition-colors hover:bg-[#EFF3EA] hover:text-[#064E3B]"
            >
              {searchOpen ? <X className="size-4" /> : <Search className="size-4" />}
            </button>

            {customer ? (
              <div className="hidden items-center gap-1.5 rounded-sm border border-[#B6C9A8] bg-[#EFF3EA] px-2.5 py-1 text-xs font-medium text-[#064E3B] sm:inline-flex">
                <User className="size-3.5" />
                <span>{customer.name.split(" ")[0]}</span>
                <button
                  type="button"
                  onClick={onSignOutCustomer}
                  aria-label="Sign out"
                  className="ml-0.5 cursor-pointer text-[#064E3B]/70 hover:text-[#064E3B]"
                >
                  <X className="size-3" />
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={onOpenSignIn}
                className="hidden cursor-pointer items-center gap-1.5 rounded-sm border border-[#D6DCCF] bg-white px-3 py-1.5 text-xs font-medium text-[#202820] transition-colors hover:border-[#064E3B] hover:text-[#064E3B] sm:inline-flex"
              >
                <User className="size-3.5" />
                <span>Sign In</span>
              </button>
            )}

            <button
              type="button"
              onClick={onOpenWishlist}
              aria-label="Wishlist"
              className="relative hidden size-9 cursor-pointer items-center justify-center rounded-sm text-[#202820] transition-colors hover:bg-[#EFF3EA] hover:text-[#064E3B] sm:inline-flex"
            >
              <Heart className="size-4" />
              {wishlistCount > 0 && (
                <span className="absolute top-1 right-1 flex size-4 items-center justify-center rounded-full bg-[#064E3B] text-[9px] font-bold text-white">
                  {wishlistCount}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={onOpenCart}
              aria-label="Open cart"
              className="relative inline-flex size-9 cursor-pointer items-center justify-center rounded-sm text-[#202820] transition-colors hover:bg-[#EFF3EA] hover:text-[#064E3B]"
            >
              <ShoppingBag className="size-4" />
              {cartItemCount > 0 && (
                <span className="absolute top-1 right-1 flex size-4 items-center justify-center rounded-full bg-[#064E3B] text-[9px] font-bold text-white">
                  {cartItemCount}
                </span>
              )}
            </button>

            <Button
              type="button"
              variant="whatsapp"
              size="sm"
              onClick={() => onOpenWhatsApp()}
              className="hidden h-8.5 px-3 text-xs xl:inline-flex"
            >
              <MessageCircle className="size-3.5" />
              Enquire
            </Button>
          </div>
        </div>

        {/* Clean Collapsible Search Row */}
        {searchOpen && (
          <div className="border-t border-[#E3E6DC] bg-white px-4 py-3 sm:px-6 lg:px-8">
            <div className="relative mx-auto max-w-2xl">
              <Search className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-[#5B655B]" />
              <Input
                autoFocus
                type="search"
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder="Search photocover chocolates, tamboolam sets, kids return gifts..."
                className="h-10 rounded-sm pr-10 pl-10 text-sm"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => onSearchChange("")}
                  aria-label="Clear search"
                  className="absolute top-1/2 right-3 -translate-y-1/2 cursor-pointer text-[#5B655B] hover:text-[#202820]"
                >
                  <X className="size-4" />
                </button>
              )}
            </div>
          </div>
        )}
      </div>
    </header>
  );
}
