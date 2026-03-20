import {
  Wrench,
  Package,
  Truck,
  Users,
  Building2,
  MoreHorizontal,
} from "lucide-react";
import type { CostCategory } from "@prisma/client";

export const COST_CATEGORIES: {
  value: CostCategory;
  label: string;
  icon: React.ElementType;
  colour: string;
  bg: string;
}[] = [
  {
    value: "LABOUR",
    label: "Labour",
    icon: Wrench,
    colour: "text-blue-400",
    bg: "bg-blue-500/10",
  },
  {
    value: "MATERIALS",
    label: "Materials",
    icon: Package,
    colour: "text-emerald-400",
    bg: "bg-emerald-500/10",
  },
  {
    value: "PLANT",
    label: "Plant",
    icon: Truck,
    colour: "text-orange-400",
    bg: "bg-orange-500/10",
  },
  {
    value: "SUBCONTRACTOR",
    label: "Subcontractor",
    icon: Users,
    colour: "text-purple-400",
    bg: "bg-purple-500/10",
  },
  {
    value: "OVERHEAD",
    label: "Overhead",
    icon: Building2,
    colour: "text-zinc-400",
    bg: "bg-zinc-500/10",
  },
  {
    value: "OTHER",
    label: "Other",
    icon: MoreHorizontal,
    colour: "text-zinc-500",
    bg: "bg-zinc-800",
  },
];

export function getCostCategoryMeta(value: CostCategory) {
  return (
    COST_CATEGORIES.find((c) => c.value === value) ??
    COST_CATEGORIES[COST_CATEGORIES.length - 1]
  );
}

export function formatGBP(amount: number) {
  return new Intl.NumberFormat("en-GB", {
    style: "currency",
    currency: "GBP",
    minimumFractionDigits: 2,
  }).format(amount);
}
