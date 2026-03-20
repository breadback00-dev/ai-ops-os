"use client";

import { useRef, useState, useTransition } from "react";
import { addDiaryEntry } from "@/server/actions/diary";
import { CATEGORIES } from "@/lib/diary-categories";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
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

export function AddEntryForm({
  projectId,
  date,
}: {
  projectId: string;
  date: string;
}) {
  const [open, setOpen] = useState(false);
  const [category, setCategory] = useState<string>("");
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  const formRef = useRef<HTMLFormElement>(null);

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);

    const data = new FormData(e.currentTarget);
    data.set("projectId", projectId);
    data.set("date", date);
    data.set("category", category);

    startTransition(async () => {
      const result = await addDiaryEntry(data);
      if (result?.error) {
        setError(result.error);
        return;
      }
      formRef.current?.reset();
      setCategory("");
      setOpen(false);
    });
  }

  return (
    <div className="border-t border-zinc-800 bg-zinc-950 px-4 py-3 md:px-6">
      {open ? (
        <form
          ref={formRef}
          onSubmit={handleSubmit}
          className="space-y-3 max-w-3xl mx-auto"
        >
          {/* Category */}
          <div className="space-y-1.5">
            <Label className="text-zinc-400 text-xs">Category</Label>
            <Select value={category} onValueChange={setCategory} required>
              <SelectTrigger className="bg-zinc-900 border-zinc-800 text-white focus:ring-amber-500 h-11">
                <SelectValue placeholder="Select category…" />
              </SelectTrigger>
              <SelectContent className="bg-zinc-900 border-zinc-800">
                {CATEGORIES.map(({ value, label, icon: Icon, colour }) => (
                  <SelectItem
                    key={value}
                    value={value}
                    className="text-zinc-200 focus:bg-zinc-800 focus:text-white"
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

          {/* Notes */}
          <div className="space-y-1.5">
            <Label className="text-zinc-400 text-xs">
              Site notes{" "}
              <span className="text-zinc-600">
                (brief is fine — AI will expand)
              </span>
            </Label>
            <Textarea
              name="notes"
              placeholder="e.g. drilled 3 holes lintel back wall, 2 operatives"
              required
              rows={3}
              className="bg-zinc-900 border-zinc-800 text-white placeholder:text-zinc-600 focus-visible:ring-amber-500 resize-none"
              autoFocus
            />
          </div>

          {error && <p className="text-xs text-red-400">{error}</p>}

          {/* Actions */}
          <div className="flex gap-2">
            <Button
              type="button"
              variant="ghost"
              className="flex-1 text-zinc-400 hover:text-white border border-zinc-800"
              onClick={() => {
                setOpen(false);
                setError(null);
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
                "Add entry"
              )}
            </Button>
          </div>
        </form>
      ) : (
        <div className="max-w-3xl mx-auto">
          <Button
            onClick={() => setOpen(true)}
            className="w-full h-11 bg-amber-500 hover:bg-amber-400 text-zinc-950 font-semibold"
          >
            <Plus className="h-4 w-4 mr-2" />
            Add entry
          </Button>
        </div>
      )}
    </div>
  );
}
