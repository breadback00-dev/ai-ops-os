"use client";

import { useRef, useState, useTransition } from "react";
import { addCostItem } from "@/server/actions/costs";
import { COST_CATEGORIES } from "@/lib/cost-categories";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Plus, X, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

export function AddCostForm({ projectId }: { projectId: string }) {
  const [open, setOpen] = useState(false);
  const [category, setCategory] = useState("");
  const [qty, setQty] = useState("");
  const [unitCost, setUnitCost] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  const formRef = useRef<HTMLFormElement>(null);

  const total =
    qty && unitCost && !isNaN(+qty) && !isNaN(+unitCost)
      ? (parseFloat(qty) * parseFloat(unitCost)).toFixed(2)
      : null;

  const today = new Date().toISOString().slice(0, 10);

  function reset() {
    formRef.current?.reset();
    setCategory("");
    setQty("");
    setUnitCost("");
    setError(null);
  }

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    const data = new FormData(e.currentTarget);
    data.set("projectId", projectId);
    data.set("category", category);

    startTransition(async () => {
      const result = await addCostItem(data);
      if (result?.error) {
        setError(result.error);
        return;
      }
      reset();
      setOpen(false);
    });
  }

  if (!open) {
    return (
      <div className="border-t border-zinc-800 bg-zinc-950 px-4 py-3 md:px-6">
        <div className="max-w-3xl mx-auto">
          <Button
            onClick={() => setOpen(true)}
            className="w-full h-11 bg-amber-500 hover:bg-amber-400 text-zinc-950 font-semibold"
          >
            <Plus className="h-4 w-4 mr-2" />
            Add cost item
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="border-t border-zinc-800 bg-zinc-950 px-4 py-4 md:px-6">
      <form
        ref={formRef}
        onSubmit={handleSubmit}
        className="max-w-3xl mx-auto space-y-3"
      >
        {/* Description */}
        <div className="space-y-1.5">
          <Label className="text-zinc-400 text-xs">
            Description <span className="text-amber-500">*</span>
          </Label>
          <Input
            name="description"
            required
            placeholder="e.g. Groundworks labour, 2 men"
            autoFocus
            className="bg-zinc-900 border-zinc-800 text-white placeholder:text-zinc-600 focus-visible:ring-amber-500 h-11"
          />
        </div>

        {/* Category + Date */}
        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-1.5">
            <Label className="text-zinc-400 text-xs">
              Category <span className="text-amber-500">*</span>
            </Label>
            <Select value={category} onValueChange={setCategory} required>
              <SelectTrigger className="bg-zinc-900 border-zinc-800 text-white focus:ring-amber-500 h-11">
                <SelectValue placeholder="Select…" />
              </SelectTrigger>
              <SelectContent className="bg-zinc-900 border-zinc-800">
                {COST_CATEGORIES.map(({ value, label, icon: Icon, colour }) => (
                  <SelectItem
                    key={value}
                    value={value}
                    className="text-zinc-200 focus:bg-zinc-800"
                  >
                    <span className="flex items-center gap-2">
                      <Icon className={cn("h-3.5 w-3.5", colour)} />
                      {label}
                    </span>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-1.5">
            <Label className="text-zinc-400 text-xs">
              Date <span className="text-amber-500">*</span>
            </Label>
            <Input
              name="date"
              type="date"
              required
              defaultValue={today}
              max={today}
              className="bg-zinc-900 border-zinc-800 text-white focus-visible:ring-amber-500 h-11 [color-scheme:dark]"
            />
          </div>
        </div>

        {/* Qty + Unit + Unit cost */}
        <div className="grid grid-cols-3 gap-3">
          <div className="space-y-1.5">
            <Label className="text-zinc-400 text-xs">
              Quantity <span className="text-amber-500">*</span>
            </Label>
            <Input
              name="quantity"
              type="number"
              step="0.01"
              min="0.01"
              required
              placeholder="1"
              value={qty}
              onChange={(e) => setQty(e.target.value)}
              className="bg-zinc-900 border-zinc-800 text-white placeholder:text-zinc-600 focus-visible:ring-amber-500 h-11"
            />
          </div>
          <div className="space-y-1.5">
            <Label className="text-zinc-400 text-xs">Unit</Label>
            <Input
              name="unit"
              placeholder="hrs"
              className="bg-zinc-900 border-zinc-800 text-white placeholder:text-zinc-600 focus-visible:ring-amber-500 h-11"
            />
          </div>
          <div className="space-y-1.5">
            <Label className="text-zinc-400 text-xs">
              Unit cost £ <span className="text-amber-500">*</span>
            </Label>
            <Input
              name="unitCost"
              type="number"
              step="0.01"
              min="0"
              required
              placeholder="0.00"
              value={unitCost}
              onChange={(e) => setUnitCost(e.target.value)}
              className="bg-zinc-900 border-zinc-800 text-white placeholder:text-zinc-600 focus-visible:ring-amber-500 h-11"
            />
          </div>
        </div>

        {/* Live total */}
        {total && (
          <div className="flex items-center justify-end gap-2 py-1">
            <span className="text-xs text-zinc-500">Total:</span>
            <span className="text-base font-bold text-white">£{total}</span>
          </div>
        )}

        {/* Invoice ref */}
        <div className="space-y-1.5">
          <Label className="text-zinc-400 text-xs">
            Invoice / ref <span className="text-zinc-600">(optional)</span>
          </Label>
          <Input
            name="invoiceRef"
            placeholder="e.g. INV-0042"
            className="bg-zinc-900 border-zinc-800 text-white placeholder:text-zinc-600 focus-visible:ring-amber-500 h-11"
          />
        </div>

        {error && <p className="text-xs text-red-400">{error}</p>}

        <div className="flex gap-2 pt-1">
          <Button
            type="button"
            variant="ghost"
            className="flex-1 text-zinc-400 hover:text-white border border-zinc-800"
            onClick={() => {
              reset();
              setOpen(false);
            }}
            disabled={pending}
          >
            <X className="h-4 w-4 mr-1.5" />
            Cancel
          </Button>
          <Button
            type="submit"
            className="flex-1 bg-amber-500 hover:bg-amber-400 text-zinc-950 font-semibold"
            disabled={pending || !category}
          >
            {pending ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              "Add item"
            )}
          </Button>
        </div>
      </form>
    </div>
  );
}
