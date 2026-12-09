import {
  Baby,
  Briefcase,
  Camera,
  Car,
  Dumbbell,
  Gavel,
  GraduationCap,
  HardHat,
  House,
  Landmark,
  Laptop,
  Music,
  Palette,
  PartyPopper,
  Plane,
  Scissors,
  ShoppingBag,
  Sparkles,
  Sprout,
  Stethoscope,
  Truck,
  UtensilsCrossed,
  Wrench,
  type LucideIcon,
} from "lucide-react";

// First match wins, so more specific words come first.
const ICONS: [RegExp, LucideIcon][] = [
  [/food|restaurant|cater|cafe|bakery|kitchen|drink/i, UtensilsCrossed],
  [/auto|car|vehicle|motor|mechanic/i, Car],
  [/health|doctor|medic|clinic|pharm|hospital/i, Stethoscope],
  [/legal|law|attorney|court/i, Gavel],
  [/real estate|property|housing|estate|rent/i, House],
  [/construct|contractor|build|engineer|architect/i, HardHat],
  [/school|educat|train|tutor|lesson|academy/i, GraduationCap],
  [/tech|software|computer|\bit\b|web|digital|phone|electronic/i, Laptop],
  [/hair|salon|beauty|spa|barber|makeup|cosmetic/i, Sparkles],
  [/tailor|fashion|cloth|textile|shoe|sewing/i, Scissors],
  [/shop|retail|store|market|trade|sales/i, ShoppingBag],
  [/event|party|entertain|wedding|dj/i, PartyPopper],
  [/music|studio|band|sound/i, Music],
  [/photo|video|film|camera|media/i, Camera],
  [/art|design|graphic|creative|print/i, Palette],
  [/financ|bank|account|insur|loan|invest/i, Landmark],
  [/travel|hotel|tour|flight|hospitality/i, Plane],
  [/agric|farm|garden|plant/i, Sprout],
  [/transport|logistic|deliver|haul|shipping|courier/i, Truck],
  [/fitness|sport|gym|health club|training/i, Dumbbell],
  [/repair|maintenance|plumb|electric|handyman|clean/i, Wrench],
  [/baby|kid|child|toy/i, Baby],
];

/** A picture for a category, picked from its name. Falls back to a briefcase. */
export function categoryIcon(name: string): LucideIcon {
  return ICONS.find(([pattern]) => pattern.test(name))?.[1] ?? Briefcase;
}
