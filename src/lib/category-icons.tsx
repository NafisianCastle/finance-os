import {
  Utensils,
  Car,
  ShoppingBag,
  Smartphone,
  Gamepad2,
  Receipt,
  Users,
  GraduationCap,
  HeartPulse,
  PiggyBank,
  TrendingUp,
  Wallet,
  Circle,
  House,
  Coffee,
  Gift,
  Plane,
  Bus,
  Shirt,
  Wrench,
  PawPrint,
  Baby,
} from "lucide-react";

/** Icons a user can pick for a custom category. */
export const CATEGORY_ICON_KEYS = [
  "utensils",
  "coffee",
  "car",
  "bus",
  "shopping-bag",
  "shirt",
  "house",
  "receipt",
  "wrench",
  "users",
  "baby",
  "paw-print",
  "graduation-cap",
  "heart-pulse",
  "gamepad-2",
  "gift",
  "plane",
  "smartphone",
  "wallet",
  "circle",
] as const;

/** Renders the lucide icon for a `SYSTEM_CATEGORIES[].icon` name (Circle when unknown). */
export function CategoryGlyph({ iconKey, className }: { iconKey?: string | null; className?: string }) {
  switch (iconKey) {
    case "utensils":
      return <Utensils className={className} />;
    case "car":
      return <Car className={className} />;
    case "shopping-bag":
      return <ShoppingBag className={className} />;
    case "smartphone":
      return <Smartphone className={className} />;
    case "gamepad-2":
      return <Gamepad2 className={className} />;
    case "receipt":
      return <Receipt className={className} />;
    case "users":
      return <Users className={className} />;
    case "graduation-cap":
      return <GraduationCap className={className} />;
    case "heart-pulse":
      return <HeartPulse className={className} />;
    case "piggy-bank":
      return <PiggyBank className={className} />;
    case "trending-up":
      return <TrendingUp className={className} />;
    case "wallet":
      return <Wallet className={className} />;
    case "house":
      return <House className={className} />;
    case "coffee":
      return <Coffee className={className} />;
    case "gift":
      return <Gift className={className} />;
    case "plane":
      return <Plane className={className} />;
    case "bus":
      return <Bus className={className} />;
    case "shirt":
      return <Shirt className={className} />;
    case "wrench":
      return <Wrench className={className} />;
    case "paw-print":
      return <PawPrint className={className} />;
    case "baby":
      return <Baby className={className} />;
    default:
      return <Circle className={className} />;
  }
}
