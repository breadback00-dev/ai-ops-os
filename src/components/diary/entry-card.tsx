"use client";

import { useState, useTransition } from "react";
import { getCategoryMeta } from "@/lib/diary-categories";
import { enhanceEntry } from "@/server/actions/ai";
import { deleteEntry } from "@/server/actions/diary";
import type { DiaryEntry } from "@/server/queries/diary";
import { Button } from "@/components/ui/button";
import {
  Sparkles,
  Trash2,
  ChevronDown,
  ChevronUp,
  Loader2,
} from "lucide-react";
import { cn } from "@/lib/utils";

export function EntryCard({
  entry,
  projectId,
  date,
}: {
  entry: DiaryEntry;
  projectId: string;
  date: string;
}) {
  const meta = getCategoryMeta(entry.category);
  const Icon = meta.icon;

  const [expanded, setExpanded] = useState(false);
  const [enhancing, startEnhance] = useTransition();
  const [deleting, startDelete] = useTransition();
  const [enhanced, setEnhanced] = useState(entry.aiEnhanced ?? null);

  function handleEnhance() {
    startEnhance(async () => {
      const result = await enhanceEntry(entry.id, projectId, date);
      if ("aiEnhanced" in result && result.aiEnhanced)
        setEnhanced(result.aiEnhanced);
    });
  }

  function handleDelete() {
    if (!confirm("Delete this entry?")) return;
    startDelete(async () => {
      await deleteEntry(entry.id, projectId, date);
    });
  }

  return (
    <div
      className={cn(
        "bg-zinc-900 border border-zinc-800 rounded-xl p-4 space-y-3",
        deleting && "opacity-50",
      )}
    >
      {/* Category + actions */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Icon className={cn("h-4 w-4 shrink-0", meta.colour)} />
          <span className="text-xs font-medium text-zinc-400">
            {meta.label}
          </span>
          {entry.worker && (
            <span className="text-xs text-zinc-600">· {entry.worker.name}</span>
          )}
        </div>
        <div className="flex items-center gap-1">
          {!enhanced && (
            <Button
              variant="ghost"
              size="icon"
              className="h-7 w-7 text-zinc-500 hover:text-amber-400"
              onClick={handleEnhance}
              disabled={enhancing}
              title="Enhance with AI"
            >
              {enhancing ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Sparkles className="h-3.5 w-3.5" />
              )}
            </Button>
          )}
          <Button
            variant="ghost"
            size="icon"
            className="h-7 w-7 text-zinc-500 hover:text-red-400"
            onClick={handleDelete}
            disabled={deleting}
            title="Delete entry"
          >
            <Trash2 className="h-3.5 w-3.5" />
          </Button>
        </div>
      </div>

      {/* Raw notes */}
      <p className="text-sm text-zinc-200 leading-relaxed">{entry.notes}</p>

      {/* AI enhanced */}
      {enhanced && (
        <div className="border-t border-zinc-800 pt-3 space-y-2">
          <button
            onClick={() => setExpanded((v) => !v)}
            className="flex items-center gap-1.5 text-xs text-amber-500 hover:text-amber-400 transition-colors"
          >
            <Sparkles className="h-3 w-3" />
            AI enhanced
            {expanded ? (
              <ChevronUp className="h-3 w-3" />
            ) : (
              <ChevronDown className="h-3 w-3" />
            )}
          </button>
          {expanded && (
            <p className="text-sm text-zinc-300 leading-relaxed italic">
              {enhanced}
            </p>
          )}
        </div>
      )}
    </div>
  );
}
