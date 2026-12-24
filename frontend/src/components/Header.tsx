import { useState } from "react";
import {
  ChevronDown,
  ChevronRight,
  Heart,
  Menu,
  MessageCircle,
  Search,
  ShoppingCart,
  Tag,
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
  const [hoveredCatSlug, setHoveredCatSlug] = useState<string>(
    categories[0]?.slug ?? "chocolates-sweets"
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
            text: "In-stock return gifts dispatched across India in 24–48 hrs",
            linkTarget: "#catalog",
            ctaLabel: "See why",
            displayOrder: 1,
            isActive: true,
          },
        ];

  return (
    <header className="sticky top-0 z-40 w-full bg-[#252525] shadow-[0_1px_4px_rgba(70,17,51,0.06)]">
      {/* Row 1: Brand Logo + Long Search Bar + Utility Actions */}
      <div className="border-b border-[#34302A] bg-[#111111]">
        <div className="mx-auto flex h-14 max-w-7xl items-center justify-between gap-2 px-2.5 sm:h-15 sm:gap-3 sm:px-6 lg:px-8">
          <div className="flex min-w-0 flex-1 items-center gap-1.5 sm:gap-2">
            <Sheet open={mobileMenuOpen} onOpenChange={setMobileMenuOpen}>
              <SheetTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon-sm"
                  className="shrink-0 lg:hidden"
                  aria-label="Open navigation menu"
                >
                  <Menu className="size-5 text-[#F7F4ED]" />
                </Button>
              </SheetTrigger>
              <SheetContent side="left" className="overflow-y-auto p-0">
                <SheetHeader>
                  <SheetTitle>All Gift Categories</SheetTitle>
                </SheetHeader>
                <div className="flex flex-col gap-1 p-4">
                  <button
                    type="button"
                    onClick={() => {
                      setMobileMenuOpen(false);
                      onGoHome();
                    }}
                    className="rounded-md px-3 py-2 text-left text-sm font-semibold text-[#D4AF6A] hover:bg-[#252525]"
                  >
                    Home Page
                  </button>
                  {categories.map((cat) => (
                    <button
                      key={cat.slug}
                      onClick={() => handleCategoryClick(cat.slug)}
                      className="flex items-center justify-between rounded-md px-3 py-2 text-left text-sm font-medium text-[#DDD8CE] transition-colors hover:bg-[#252525] hover:text-[#F7F4ED]"
                    >
                      <span className="flex items-center gap-2.5">
                        <CategoryIcon iconKey={cat.iconKey} className="size-4 text-[#D4AF6A]" />
                        {cat.name}
                      </span>
                      <ChevronRight className="size-4 text-[#A6A6A6]" />
                    </button>
                  ))}
                  <div className="mt-4 space-y-2 border-t border-[#34302A] pt-4">
                    <Button
                      variant="whatsapp"
                      className="w-full"
                      onClick={() => {
                        setMobileMenuOpen(false);
                        onOpenWhatsApp();
                      }}
                    >
                      <MessageCircle className="size-4" />
                      Chat on WhatsApp
                    </Button>
                    <Button
                      className="w-full"
                      onClick={() => {
                        setMobileMenuOpen(false);
                        if (onOpenComboBuilder) {
                          onOpenComboBuilder();
                        } else {
                          onOpenBulkQuote();
                        }
                      }}
                    >
                      Build a Combo
                    </Button>
                  </div>
                </div>
              </SheetContent>
            </Sheet>

            {/* Properly Circle-Fitted Gold SR Logo + Non-Overlapping Brand Name */}
            <button
              type="button"
              onClick={onGoHome}
              className="flex min-w-0 cursor-pointer items-center gap-1.5 text-left focus:outline-none sm:gap-2"
            >
              <div className="flex size-8 shrink-0 items-center justify-center overflow-hidden rounded-full border-2 border-[#D4AF6A] bg-[#0e0b09] p-0.5 shadow-xs sm:size-10">
                <img
                  src="/images/logo-sr-gold.jpg"
                  alt="SR Gold Monogram"
                  className="h-full w-full rounded-full object-contain object-center"
                />
              </div>
              <span className="truncate font-heading text-xs font-bold tracking-tight text-[#F7F4ED] min-[380px]:text-sm sm:text-xl lg:text-2xl">
                Sabi Return Gifts
              </span>
            </button>
          </div>

          {/* Long Search Bar (Desktop & Tablet) */}
          <div className="relative mx-2 hidden flex-1 md:block md:max-w-md lg:max-w-lg">
            <Search
              className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-[#D4AF6A]"
              aria-hidden="true"
            />
            <Input
              type="search"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Search photocover chocolates, tamboolam, kids gifts, hampers..."
              aria-label="Search return gifts"
              className="h-9.5 w-full rounded-full border-[#34302A] bg-[#252525] pr-9 pl-10 text-xs shadow-2xs"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => onSearchChange("")}
                aria-label="Clear search"
                className="absolute top-1/2 right-3 -translate-y-1/2 text-[#A6A6A6] hover:text-[#F7F4ED]"
              >
                <X className="size-3.5" />
              </button>
            )}
          </div>

          {/* Right Utility Actions */}
          <div className="flex shrink-0 items-center gap-1 sm:gap-2.5">
            {customer ? (
              <div className="flex items-center gap-1 rounded-md border border-[#D4AF6A]/50 bg-[#D4AF6A]/15 px-1.5 py-1 text-[10px] font-semibold text-[#E6C98E] sm:px-2.5 sm:text-xs">
                <User className="size-3 sm:size-3.5" />
                <span className="hidden sm:inline">
                  {customer.name.split(" ")[0]} • {memberDiscountPercent}% Off
                </span>
                <span className="sm:hidden">{memberDiscountPercent}%</span>
                <button
                  type="button"
                  onClick={onSignOutCustomer}
                  aria-label="Sign out"
                  className="ml-0.5 text-[#E6C98E]/70 hover:text-[#E6C98E]"
                >
                  <X className="size-3" />
                </button>
              </div>
            ) : (
              <Button
                variant="gold"
                size="sm"
                onClick={onOpenSignIn}
                className="relative h-7 px-2 text-[10px] sm:h-8 sm:px-3 sm:text-xs"
              >
                <span>Sign In</span>
                <span className="hidden rounded-sm bg-[#111111] px-1.5 py-0.5 text-[10px] font-bold text-[#D4AF6A] sm:inline">
                  {memberDiscountPercent}% OFF
                </span>
              </Button>
            )}

            <button
              type="button"
              onClick={onOpenWishlist}
              aria-label={`Shortlist (${wishlistCount})`}
              className="relative flex size-7 items-center justify-center rounded-full text-[#F7F4ED] transition-colors hover:bg-[#252525] sm:size-9"
            >
              <Heart className="size-4 sm:size-4.5" />
              <span className="absolute -top-0.5 -right-0.5 inline-flex size-3.5 items-center justify-center rounded-full bg-[#1A1814] text-[9px] font-bold text-white sm:size-4 sm:text-[10px]">
                {wishlistCount}
              </span>
            </button>

            <button
              type="button"
              onClick={onOpenCart}
              aria-label={`Cart (${cartItemCount})`}
              className="relative flex size-7 items-center justify-center rounded-full text-[#F7F4ED] transition-colors hover:bg-[#252525] sm:size-9"
            >
              <ShoppingCart className="size-4 sm:size-4.5" />
              <span className="absolute -top-0.5 -right-0.5 inline-flex size-3.5 items-center justify-center rounded-full bg-[#1A1814] text-[9px] font-bold text-white sm:size-4 sm:text-[10px]">
                {cartItemCount}
              </span>
            </button>

            <button
              type="button"
              onClick={() => onOpenWhatsApp()}
              aria-label="Chat on WhatsApp 9363438753"
              className="flex size-7 items-center justify-center rounded-full bg-[#1FA855] text-white shadow-xs transition-transform hover:scale-105 hover:bg-[#178E46] sm:size-9"
            >
              <MessageCircle className="size-3.5 sm:size-4.5" />
            </button>
          </div>
        </div>

        {/* Full-Width Search Bar on Mobile */}
        <div className="border-t border-[#34302A] bg-[#252525] px-3 py-2 md:hidden">
          <div className="relative">
            <Search
              className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-[#D4AF6A]"
              aria-hidden="true"
            />
            <Input
              type="search"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Search photocover chocolates, tamboolam, hampers..."
              aria-label="Search return gifts"
              className="h-9 w-full rounded-full border-[#34302A] bg-[#111111] pr-8 pl-9 text-xs"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => onSearchChange("")}
                aria-label="Clear search"
                className="absolute top-1/2 right-2.5 -translate-y-1/2 text-[#A6A6A6]"
              >
                <X className="size-3.5" />
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Row 2: Deep Plum Centered Navigation Bar */}
      <nav
        className="hidden bg-[#D4AF6A] text-[#111111] lg:block"
        aria-label="Primary categories navigation"
      >
        <div className="mx-auto flex h-10 max-w-7xl items-center justify-center gap-6 px-4 text-xs font-medium">
          <button
            type="button"
            onClick={onGoHome}
            className="cursor-pointer border-b-2 border-transparent py-2 text-white/95 transition-colors hover:border-[#D4AF6A] hover:text-white"
          >
            Home
          </button>

          <div
            className="relative"
            onMouseEnter={() => setMegaOpen(true)}
            onMouseLeave={() => setMegaOpen(false)}
          >
            <button
              type="button"
              onClick={() => setMegaOpen((prev) => !prev)}
              className="inline-flex cursor-pointer items-center gap-1 py-2 text-white/95 transition-colors hover:text-[#F7F4ED]"
              aria-expanded={megaOpen}
            >
              Shop
              <ChevronDown
                className={cn("size-3.5 transition-transform", megaOpen && "rotate-180")}
              />
            </button>

            {/* Mega Menu Dropdown for All 13 Categories (Opens Separate Category Page) */}
            {megaOpen && activeHoverCat && (
              <div className="absolute top-full left-1/2 z-50 grid w-[760px] -translate-x-1/2 grid-cols-12 overflow-hidden rounded-b-lg border border-[#34302A] bg-[#252525] text-[#DDD8CE] shadow-2xl">
                <div className="col-span-5 border-r border-[#34302A] bg-[#111111] p-2">
                  <div className="px-2.5 py-1.5 text-[11px] font-semibold tracking-wider text-[#A6A6A6] uppercase">
                    All Gift Categories
                  </div>
                  <div className="max-h-[420px] space-y-0.5 overflow-y-auto pr-1">
                    {categories.map((cat) => (
                      <button
                        key={cat.slug}
                        type="button"
                        onMouseEnter={() => setHoveredCatSlug(cat.slug)}
                        onClick={() => handleCategoryClick(cat.slug)}
                        className={cn(
                          "flex w-full cursor-pointer items-center justify-between rounded-md px-2.5 py-2 text-left text-xs font-medium transition-colors",
                          activeHoverCat.slug === cat.slug
                            ? "bg-[#252525] font-semibold text-[#F7F4ED]"
                            : "text-[#DDD8CE] hover:bg-[#1C1A16]"
                        )}
                      >
                        <span className="flex items-center gap-2 truncate">
                          <CategoryIcon
                            iconKey={cat.iconKey}
                            className="size-3.5 shrink-0 text-[#D4AF6A]"
                          />
                          <span className="truncate">{cat.name}</span>
                        </span>
                        <ChevronRight className="size-3.5 shrink-0 text-[#A6A6A6]" />
                      </button>
                    ))}
                  </div>
                </div>

                <div className="col-span-7 flex flex-col justify-between p-5">
                  <div>
                    <div className="flex items-center justify-between border-b border-[#34302A] pb-3">
                      <div>
                        <h4 className="font-heading text-lg font-bold text-[#F7F4ED]">
                          {activeHoverCat.name}
                        </h4>
                        <p className="mt-0.5 text-xs text-[#A6A6A6]">
                          {activeHoverCat.tagline}
                        </p>
                      </div>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleCategoryClick(activeHoverCat.slug)}
                      >
                        Open Collection
                      </Button>
                    </div>

                    <div className="mt-4 grid max-h-[290px] grid-cols-2 gap-x-4 gap-y-2 overflow-y-auto pr-1">
                      {activeHoverCat.subcategories.map((sub) => (
                        <div key={sub.slug} className="space-y-1">
                          <button
                            type="button"
                            onClick={() => handleCategoryClick(activeHoverCat.slug, sub.slug)}
                            className="cursor-pointer text-left text-xs font-semibold text-[#F7F4ED] hover:underline"
                          >
                            {sub.name}
                          </button>
                          {sub.children && (
                            <div className="flex flex-wrap gap-x-2 gap-y-0.5 border-l border-[#34302A] pl-2">
                              {sub.children.slice(0, 4).map((child) => (
                                <button
                                  key={child.slug}
                                  type="button"
                                  onClick={() =>
                                    handleCategoryClick(activeHoverCat.slug, child.slug)
                                  }
                                  className="cursor-pointer text-[11px] text-[#A6A6A6] hover:text-[#F7F4ED]"
                                >
                                  {child.name}
                                </button>
                              ))}
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="mt-4 flex items-center justify-between rounded-md bg-[#252525] px-3.5 py-2.5 text-xs">
                    <span className="font-medium text-[#F7F4ED]">
                      Need custom photocover or bulk pricing?
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setMegaOpen(false);
                        onOpenWhatsApp(activeHoverCat.name);
                      }}
                      className="cursor-pointer font-semibold text-[#1FA855] hover:underline"
                    >
                      Ask on WhatsApp
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={() => {
              if (onOpenComboBuilder) {
                onOpenComboBuilder();
              } else {
                handleCategoryClick("combo-sets");
              }
            }}
            className="cursor-pointer py-2 text-white/95 transition-colors hover:text-[#F7F4ED]"
          >
            Build a Combo
          </button>

          <button
            type="button"
            onClick={() => onNavigateTarget("#guides")}
            className="cursor-pointer py-2 text-white/95 transition-colors hover:text-[#F7F4ED]"
          >
            Guides
          </button>

          <button
            type="button"
            onClick={() => onOpenBulkQuote()}
            className="cursor-pointer py-2 text-white/95 transition-colors hover:text-[#F7F4ED]"
          >
            Contact
          </button>

          <button
            type="button"
            onClick={onOpenSignIn}
            aria-label={`${memberDiscountPercent}% Member Offer`}
            className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-[#D4AF6A]/45 bg-[#D4AF6A]/15 px-2.5 py-1 text-[11px] font-semibold text-[#E6C98E] transition-colors hover:bg-[#D4AF6A]/25"
          >
            <Tag className="size-3" />
            <span>{memberDiscountPercent}% Member Offer</span>
          </button>
        </div>
      </nav>

      {/* Row 3: Continuous Announcement Runner Strip (Admin Editable) */}
      <div className="overflow-hidden border-b border-[#34302A] bg-[#111111]">
        <Marquee
          pauseOnHover
          repeat={3}
          className="p-0 py-1.5 [--duration:36s] [--gap:2rem]"
        >
          {runnerItems.map((item) => {
            const isWhatsappAction =
              item.linkTarget === "action:whatsapp" ||
              item.ctaLabel?.toLowerCase().includes("whatsapp");
            return (
              <div
                key={item.id}
                className="inline-flex shrink-0 items-center gap-2 text-xs text-[#DDD8CE]"
              >
                <span className="font-medium whitespace-nowrap">{item.text}</span>
                {item.ctaLabel && (
                  <button
                    type="button"
                    onClick={() =>
                      item.linkTarget && onNavigateTarget(item.linkTarget)
                    }
                    className={cn(
                      "cursor-pointer rounded-full px-2.5 py-0.5 text-[11px] font-semibold text-white transition-colors",
                      isWhatsappAction
                        ? "bg-[#1FA855] hover:bg-[#178E46]"
                        : "bg-[#D4AF6A] text-[#111111] hover:bg-[#E5C689]"
                    )}
                  >
                    {item.ctaLabel}
                  </button>
                )}
              </div>
            );
          })}
        </Marquee>
      </div>
    </header>
  );
}
