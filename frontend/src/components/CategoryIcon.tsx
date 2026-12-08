import {
  BadgePercent,
  Box,
  CalendarHeart,
  Flame,
  Frame,
  Gem,
  Gift,
  Layers,
  PackageCheck,
  Palette,
  PenTool,
  Puzzle,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Truck,
  Utensils,
  type LucideProps,
} from "lucide-react";

const ICON_MAP: Record<string, React.ComponentType<LucideProps>> = {
  Gift,
  Frame,
  Puzzle,
  PenTool,
  ShoppingBag,
  Utensils,
  Flame,
  Palette,
  Gem,
  PackageCheck,
  Layers,
  Box,
  CalendarHeart,
  ShieldCheck,
  Sparkles,
  BadgePercent,
  Truck,
};

export function CategoryIcon({
  iconKey,
  className = "size-5",
}: {
  iconKey: string;
  className?: string;
}) {
  const Icon = ICON_MAP[iconKey] ?? Gift;
  return <Icon className={className} aria-hidden="true" />;
}
