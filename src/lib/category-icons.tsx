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
} from "lucide-react";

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
    default:
      return <Circle className={className} />;
  }
}
