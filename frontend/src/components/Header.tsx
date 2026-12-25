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
  activeNav?: "home" | "categories" | "combo" | "about" | "support";
  onSearchChange: (q: string) => void;
  onGoHome: () => void;
  onSelectCategory: (categorySlug: string, subcategorySlug?: string) => void;
  onOpenComboPage: () => void;
  onOpenAboutPage: () => void;
  onOpenSupportPage: () => void;
  onNavigateTarget: (target: string) => void;
  onOpenCart: () => void;
  onOpenWishlist: () => void;
  onOpenSignIn: () => void;
  onOpenAccount: () => void;
  onSignOutCustomer: () => void;
  onOpenWhatsApp: (productTitle?: string) => void;
}

export function Header({
  categories,
  announcements,
  cartItemCount,
  wishlistCount,
  customer,
  memberDiscountPercent = 5,
  searchQuery,
  activeNav = "home",
  onSearchChange,
  onGoHome,
  onSelectCategory,
  onOpenComboPage,
  onOpenAboutPage,
  onOpenSupportPage,
  onNavigateTarget,
  onOpenCart,
  onOpenWishlist,
  onOpenSignIn,
  onOpenAccount,
  onOpenWhatsApp,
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
    <header className="sticky top-0 z-40 w-full overflow-x-clip bg-[#FFF5F2]/95 backdrop-blur-sm">
      {/* Slim Deep Cocoa Utility Ticker */}
      <div className="relative z-[4] overflow-hidden bg-[#593C3B] text-[#FFF5F2]">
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
              <span className="size-1 rounded-full bg-[#D9A69C]" aria-hidden="true" />
              <span className="whitespace-nowrap text-[#FFF5F2]/95">{item.text}</span>
              {item.ctaLabel && (
                <button
                  type="button"
                  onClick={() => item.linkTarget && onNavigateTarget(item.linkTarget)}
                  className="cursor-pointer text-[#D9A69C] underline underline-offset-2 transition-colors hover:text-white"
                >
                  {item.ctaLabel}
                </button>
              )}
            </div>
          ))}
        </Marquee>
      </div>

      {/* Single Clean Editorial Masthead */}
      <div className="border-b border-[#EBDCD7]">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:h-[72px] sm:px-6 lg:px-8">
          {/* Left: Mobile Trigger + Brand Mark */}
          <div className="flex min-w-0 items-center gap-2.5">
            <Sheet open={mobileMenuOpen} onOpenChange={setMobileMenuOpen}>
              <SheetTrigger asChild>
                <button
                  type="button"
                  aria-label="Open menu"
                  className="inline-flex size-9 shrink-0 cursor-pointer items-center justify-center rounded-sm text-[#332725] hover:bg-[#F9ECE8] lg:hidden"
                >
                  <Menu className="size-5" />
                </button>
              </SheetTrigger>
              <SheetContent side="left" className="w-[86vw] max-w-sm bg-[#FFF5F2] p-0">
                <SheetHeader className="border-b border-[#EBDCD7] bg-white px-5 py-4 text-left">
                  <SheetTitle className="font-heading text-lg font-semibold text-[#332725]">
                    Sabi Return Gifts
                  </SheetTitle>
                </SheetHeader>
                <div className="flex-1 overflow-y-auto px-4 py-4">
                  <div className="relative mb-4">
                    <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-[#6F5A56]" />
                    <Input
                      type="search"
                      value={searchQuery}
                      onChange={(e) => onSearchChange(e.target.value)}
                      placeholder="Search gifts..."
                      className="h-9 pl-9 text-xs"
                    />
                  </div>

                  <div className="space-y-1 border-b border-[#EBDCD7] pb-4 text-sm font-medium text-[#332725]">
                    <button
                      type="button"
                      onClick={() => handleCategoryClick("all")}
                      className={cn(
                        "block w-full cursor-pointer rounded-sm px-2.5 py-2 text-left hover:bg-[#F9ECE8]",
                        activeNav === "categories" && "bg-[#F9ECE8] font-semibold text-[#593C3B]"
                      )}
                    >
                      Categories
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setMobileMenuOpen(false);
                        onOpenComboPage();
                      }}
                      className={cn(
                        "block w-full cursor-pointer rounded-sm px-2.5 py-2 text-left hover:bg-[#F9ECE8]",
                        activeNav === "combo" && "bg-[#F9ECE8] font-semibold text-[#593C3B]"
                      )}
                    >
                      Build a Combo
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setMobileMenuOpen(false);
                        onOpenAboutPage();
                      }}
                      className={cn(
                        "block w-full cursor-pointer rounded-sm px-2.5 py-2 text-left hover:bg-[#F9ECE8]",
                        activeNav === "about" && "bg-[#F9ECE8] font-semibold text-[#593C3B]"
                      )}
                    >
                      About
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setMobileMenuOpen(false);
                        onOpenSupportPage();
                      }}
                      className={cn(
                        "block w-full cursor-pointer rounded-sm px-2.5 py-2 text-left hover:bg-[#F9ECE8]",
                        activeNav === "support" && "bg-[#F9ECE8] font-semibold text-[#593C3B]"
                      )}
                    >
                      Support
                    </button>
                  </div>

                  <div className="mt-4">
                    <div className="px-2.5 text-[11px] font-semibold tracking-wider text-[#6F5A56] uppercase">
                      Categories
                    </div>
                    <div className="mt-2 space-y-0.5">
                      {categories.map((cat) => (
                        <button
                          key={cat.slug}
                          type="button"
                          onClick={() => handleCategoryClick(cat.slug)}
                          className="flex w-full cursor-pointer items-center justify-between rounded-sm px-2.5 py-2 text-left text-sm text-[#332725] hover:bg-[#F9ECE8]"
                        >
                          <span className="truncate">{cat.name}</span>
                          <ChevronRight className="size-3.5 text-[#6F5A56]" />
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
              <div className="flex size-8 shrink-0 items-center justify-center overflow-hidden rounded-full border border-[#593C3B]/30 bg-[#0e0b09] p-0.5 sm:size-9">
                <img
                  src="/images/logo-sr-gold.webp"
                  alt="SR Monogram"
                  decoding="async"
                  className="h-full w-full rounded-full object-contain object-center"
                />
              </div>
              <div className="min-w-0">
                <span className="block truncate font-heading text-base font-semibold tracking-tight text-[#332725] sm:text-xl">
                  Sabi Return Gifts
                </span>
              </div>
            </button>
          </div>

          {/* Center: Clean 4-Item Primary Navigation (Desktop) */}
          <nav
            aria-label="Primary navigation"
            className="hidden items-center gap-8 text-[13px] font-medium text-[#332725] lg:flex"
          >
            <div
              className="relative"
              onMouseEnter={() => setMegaOpen(true)}
              onMouseLeave={() => setMegaOpen(false)}
            >
              <button
                type="button"
                onClick={() => handleCategoryClick("all")}
                className={cn(
                  "inline-flex cursor-pointer items-center gap-1 border-b-2 py-2 transition-colors hover:text-[#593C3B]",
                  activeNav === "categories"
                    ? "border-[#593C3B] font-semibold text-[#593C3B]"
                    : "border-transparent"
                )}
              >
                Categories
                <ChevronDown className={cn("size-3.5 transition-transform", megaOpen && "rotate-180")} />
              </button>

              {megaOpen && activeHoverCat && (
                <div className="absolute top-full left-1/2 z-50 w-[680px] -translate-x-1/2 pt-2">
                  <div className="grid grid-cols-12 overflow-hidden rounded-md border border-[#DEC9C2] bg-white shadow-[0_24px_60px_rgba(51,39,37,0.12)]">
                    <div className="col-span-5 border-r border-[#EBDCD7] bg-[#FFF5F2] p-3">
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
                                ? "bg-white font-semibold text-[#593C3B]"
                                : "text-[#332725] hover:bg-white/70"
                            )}
                          >
                            <span className="truncate">{cat.name}</span>
                            <ChevronRight className="size-3 shrink-0 text-[#6F5A56]" />
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="col-span-7 flex flex-col justify-between p-5">
                      <div>
                        <div className="flex items-start justify-between gap-2 border-b border-[#EBDCD7] pb-3">
                          <div>
                            <h4 className="font-heading text-lg font-semibold text-[#332725]">
                              {activeHoverCat.name}
                            </h4>
                            <p className="mt-0.5 text-xs text-[#6F5A56]">
                              {activeHoverCat.tagline}
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() => handleCategoryClick(activeHoverCat.slug)}
                            className="shrink-0 cursor-pointer text-xs font-semibold text-[#593C3B] underline underline-offset-4"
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
                              className="cursor-pointer truncate text-left text-xs text-[#332725] hover:text-[#593C3B] hover:underline"
                            >
                              {sub.name}
                            </button>
                          ))}
                          {activeHoverCat.subcategories.length === 0 && (
                            <p className="col-span-2 text-xs text-[#6F5A56]">
                              Browse all products in this collection.
                            </p>
                          )}
                        </div>
                      </div>

                      <div className="mt-4 flex items-center justify-between border-t border-[#EBDCD7] pt-3 text-xs">
                        <span className="text-[#6F5A56]">Need bulk pricing?</span>
                        <button
                          type="button"
                          onClick={() => {
                            setMegaOpen(false);
                            onOpenWhatsApp(activeHoverCat.name);
                          }}
                          className="cursor-pointer font-semibold text-[#593C3B] underline underline-offset-2"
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
              onClick={onOpenComboPage}
              className={cn(
                "cursor-pointer border-b-2 py-2 transition-colors hover:text-[#593C3B]",
                activeNav === "combo"
                  ? "border-[#593C3B] font-semibold text-[#593C3B]"
                  : "border-transparent"
              )}
            >
              Build a Combo
            </button>

            <button
              type="button"
              onClick={onOpenAboutPage}
              className={cn(
                "cursor-pointer border-b-2 py-2 transition-colors hover:text-[#593C3B]",
                activeNav === "about"
                  ? "border-[#593C3B] font-semibold text-[#593C3B]"
                  : "border-transparent"
              )}
            >
              About
            </button>

            <button
              type="button"
              onClick={onOpenSupportPage}
              className={cn(
                "cursor-pointer border-b-2 py-2 transition-colors hover:text-[#593C3B]",
                activeNav === "support"
                  ? "border-[#593C3B] font-semibold text-[#593C3B]"
                  : "border-transparent"
              )}
            >
              Support
            </button>
          </nav>

          {/* Right: Inline Search Bar + Minimal Utility Controls */}
          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2.5">
            {/* Desktop & Tablet Visible Search Bar */}
            <div className="relative hidden w-44 md:block lg:w-52 xl:w-64">
              <Search className="pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-[#6F5A56]" />
              <Input
                type="search"
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder="Search return gifts..."
                aria-label="Search return gifts"
                className="h-9 rounded-full border-[#DEC9C2] bg-white pr-7 pl-8 text-xs placeholder:text-[#8C7773] focus:border-[#593C3B]"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => onSearchChange("")}
                  aria-label="Clear search"
                  className="absolute top-1/2 right-2.5 -translate-y-1/2 cursor-pointer text-[#6F5A56] hover:text-[#332725]"
                >
                  <X className="size-3.5" />
                </button>
              )}
            </div>

            {/* Mobile Toggle Button */}
            <button
              type="button"
              onClick={() => setSearchOpen((prev) => !prev)}
              aria-label="Toggle search"
              className="inline-flex size-9 cursor-pointer items-center justify-center rounded-sm text-[#332725] transition-colors hover:bg-[#F9ECE8] hover:text-[#593C3B] md:hidden"
            >
              {searchOpen ? <X className="size-4" /> : <Search className="size-4" />}
            </button>

            {customer ? (
              <button
                type="button"
                data-no-choco="true"
                onClick={onOpenAccount}
                aria-label="Open My Account"
                title="My Account"
                className="inline-flex size-9 shrink-0 cursor-pointer items-center justify-center overflow-hidden rounded-full border border-[#D9A69C] bg-[#F9ECE8] text-[#593C3B] transition-colors hover:border-[#593C3B]"
              >
                {customer.avatarUrl ? (
                  <img
                    src={customer.avatarUrl}
                    alt="My Account"
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <User className="size-4" />
                )}
              </button>
            ) : (
              <button
                type="button"
                onClick={onOpenSignIn}
                aria-label="Sign In"
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-sm border border-[#DEC9C2] bg-white px-2.5 py-1.5 text-xs font-medium text-[#332725] transition-colors hover:border-[#593C3B] hover:text-[#593C3B] sm:px-3"
              >
                <User className="size-3.5" />
                <span className="hidden sm:inline">Sign In</span>
              </button>
            )}

            <button
              type="button"
              onClick={onOpenWishlist}
              aria-label="Wishlist"
              className="relative hidden size-9 cursor-pointer items-center justify-center rounded-sm text-[#332725] transition-colors hover:bg-[#F9ECE8] hover:text-[#593C3B] sm:inline-flex"
            >
              <Heart className="size-4" />
              {wishlistCount > 0 && (
                <span className="absolute top-1 right-1 flex size-4 items-center justify-center rounded-full bg-[#593C3B] text-[9px] font-bold text-white">
                  {wishlistCount}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={onOpenCart}
              aria-label="My Cart"
              className="relative inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-sm border border-[#DEC9C2] bg-white px-2.5 text-xs font-medium text-[#332725] transition-colors hover:border-[#593C3B] hover:text-[#593C3B] sm:px-3"
            >
              <ShoppingBag className="size-4 shrink-0" />
              <span className="hidden whitespace-nowrap sm:inline">My Cart</span>
              {cartItemCount > 0 && (
                <span className="inline-flex min-w-4.5 items-center justify-center rounded-full bg-[#593C3B] px-1 text-[9px] font-bold leading-4 text-[#FFF5F2]">
                  {cartItemCount}
                </span>
              )}
            </button>
          </div>
        </div>

        {/* Clean Collapsible Search Row */}
        {searchOpen && (
          <div className="border-t border-[#EBDCD7] bg-white px-4 py-3 sm:px-6 lg:px-8">
            <div className="relative mx-auto max-w-2xl">
              <Search className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-[#6F5A56]" />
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
                  className="absolute top-1/2 right-3 -translate-y-1/2 cursor-pointer text-[#6F5A56] hover:text-[#332725]"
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
