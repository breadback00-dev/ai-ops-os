"use client";

import { useRouter } from "next/navigation";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";

function offsetDate(date: string, days: number): string {
  const d = new Date(`${date}T00:00:00.000Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

export function DiaryDateNav({
  projectId,
  date,
}: {
  projectId: string;
  date: string;
}) {
  const router = useRouter();
  const today = new Date().toISOString().slice(0, 10);
  const isToday = date === today;

  const prevDate = offsetDate(date, -1);
  const nextDate = offsetDate(date, 1);

  function go(target: string) {
    router.push(`/dashboard/${projectId}/diary/${target}`);
  }

  return (
    <div className="flex items-center gap-1">
      {/* Previous day */}
      <button
        onClick={() => go(prevDate)}
        className="p-1.5 rounded-lg text-zinc-400 hover:text-white hover:bg-zinc-800 transition-colors"
        aria-label="Previous day"
      >
        <ChevronLeft className="h-4 w-4" />
      </button>

      {/* Jump to date */}
      <input
        type="date"
        value={date}
        max={today}
        onChange={(e) => {
          if (e.target.value) go(e.target.value);
        }}
        className={cn(
          "bg-transparent text-xs font-medium border-none outline-none cursor-pointer",
          "[color-scheme:dark]",
          // Hide the native date picker icon on most browsers, keep it tappable
          "w-[6.5rem]",
          isToday ? "text-amber-400" : "text-zinc-300",
        )}
        aria-label="Jump to date"
      />

      {/* Next day — hidden when on today */}
      <button
        onClick={() => go(nextDate)}
        disabled={isToday}
        className={cn(
          "p-1.5 rounded-lg transition-colors",
          isToday
            ? "text-zinc-700 cursor-not-allowed"
            : "text-zinc-400 hover:text-white hover:bg-zinc-800",
        )}
        aria-label="Next day"
      >
        <ChevronRight className="h-4 w-4" />
      </button>
    </div>
  );
}
