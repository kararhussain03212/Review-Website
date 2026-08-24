import {
  Building2,
  Coffee,
  Cross,
  Dumbbell,
  GraduationCap,
  Hotel,
  Laptop,
  Pill,
  Scissors,
  Store,
  ShoppingBag,
  Stethoscope,
  UtensilsCrossed,
  Wrench,
  type LucideIcon,
} from "lucide-react";

export const CATEGORY_ICONS: Record<string, LucideIcon> = {
  Restaurant: UtensilsCrossed,
  Cafe: Coffee,
  Hotel: Hotel,
  "Retail Store": Store,
  "Clothing Store": ShoppingBag,
  Pharmacy: Pill,
  Salon: Scissors,
  Gym: Dumbbell,
  Hospital: Cross,
  Clinic: Stethoscope,
  "Electronics Store": Laptop,
  "Repair Service": Wrench,
  Education: GraduationCap,
  Other: Building2,
};

export function getCategoryIcon(category: string): LucideIcon {
  return CATEGORY_ICONS[category] ?? Store;
}
