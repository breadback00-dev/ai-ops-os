"use client";

import { useTransition } from "react";
import { deleteCostItem } from "@/server/actions/costs";
import { getCostCategoryMeta, formatGBP } from "@/lib/cost-categories";
import type { CostItemRow } from "@/server/queries/costs";
import { Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export function CostItemRow({
  item,
  projectId,
}: {
  item: CostItemRow;
  projectId: string;
}) {
  const meta = getCostCategoryMeta(item.category);
  const Icon = meta.icon;
  const [deleting, startDelete] = useTransition();

  function handleDelete() {
    if (!confirm("Delete this cost item?")) return;
    startDelete(async () => {
      await deleteCostItem(item.id, projectId);
    });
  }

  return (
    <div
      className={cn(
        "flex items-start gap-3 py-3 border-b border-zinc-800 last:border-0",
        deleting && "opacity-40",
      )}
    >
      <div className={cn("rounded-lg p-1.5 mt-0.5 shrink-0", meta.bg)}>
        <Icon className={cn("h-3.5 w-3.5", meta.colour)} />
      </div>

      <div className="flex-1 min-w-0">
        <p className="text-sm text-zinc-200 leading-snug">{item.description}</p>
        <div className="flex items-center gap-2 mt-0.5 flex-wrap">
          <span className="text-xs text-zinc-500">
            {Number(item.quantity) % 1 === 0
              ? Number(item.quantity).toFixed(0)
              : Number(item.quantity).toFixed(2)}
            {item.unit ? ` ${item.unit}` : ""} ×{" "}
            {formatGBP(Number(item.unitCost))}
          </span>
          <span className="text-xs text-zinc-600">
            {item.date.toLocaleDateString("en-GB", {
              day: "numeric",
              month: "short",
              timeZone: "UTC",
            })}
          </span>
          {item.invoiceRef && (
            <span className="text-xs text-zinc-600 font-mono">
              {item.invoiceRef}
            </span>
          )}
        </div>
      </div>

      <div className="flex items-center gap-2 shrink-0">
        <span className="text-sm font-semibold text-white">
          {formatGBP(Number(item.total))}
        </span>
        <Button
          variant="ghost"
          size="icon"
          className="h-7 w-7 text-zinc-600 hover:text-red-400"
          onClick={handleDelete}
          disabled={deleting}
        >
          <Trash2 className="h-3.5 w-3.5" />
        </Button>
      </div>
    </div>
  );
}
