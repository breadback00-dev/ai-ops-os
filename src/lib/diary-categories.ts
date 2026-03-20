import {
  HardHat,
  Wrench,
  Truck,
  ShieldAlert,
  Users,
  Clock,
  ClipboardList,
  MoreHorizontal,
} from "lucide-react";
import type { DiaryCategory } from "@prisma/client";

export const CATEGORIES: {
  value: DiaryCategory;
  label: string;
  icon: React.ElementType;
  colour: string;
}[] = [
  {
    value: "WORK_CARRIED_OUT",
    label: "Work carried out",
    icon: HardHat,
    colour: "text-amber-400",
  },
  {
    value: "PLANT_AND_EQUIPMENT",
    label: "Plant & equipment",
    icon: Wrench,
    colour: "text-blue-400",
  },
  {
    value: "DELIVERIES",
    label: "Deliveries",
    icon: Truck,
    colour: "text-emerald-400",
  },
  {
    value: "HEALTH_AND_SAFETY",
    label: "Health & safety",
    icon: ShieldAlert,
    colour: "text-red-400",
  },
  {
    value: "VISITORS",
    label: "Visitors",
    icon: Users,
    colour: "text-purple-400",
  },
  { value: "DELAYS", label: "Delays", icon: Clock, colour: "text-orange-400" },
  {
    value: "INSTRUCTIONS_RECEIVED",
    label: "Instructions received",
    icon: ClipboardList,
    colour: "text-cyan-400",
  },
  {
    value: "OTHER",
    label: "Other",
    icon: MoreHorizontal,
    colour: "text-zinc-400",
  },
];

export function getCategoryMeta(value: DiaryCategory) {
  return (
    CATEGORIES.find((c) => c.value === value) ??
    CATEGORIES[CATEGORIES.length - 1]
  );
}
