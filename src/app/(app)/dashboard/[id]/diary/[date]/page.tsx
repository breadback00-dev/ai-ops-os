import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { notFound } from "next/navigation";
import { getDiaryWithEntries } from "@/server/queries/diary";
import { EntryCard } from "@/components/diary/entry-card";
import { AddEntryForm } from "@/components/diary/add-entry-form";
import { ArrowLeft, Cloud, BookOpen, Download } from "lucide-react";
import Link from "next/link";

function formatDate(dateStr: string) {
  const d = new Date(`${dateStr}T00:00:00.000Z`);
  const today = new Date().toISOString().slice(0, 10);
  const yesterday = new Date(Date.now() - 864e5).toISOString().slice(0, 10);

  const formatted = d.toLocaleDateString("en-GB", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });

  if (dateStr === today) return `Today — ${formatted}`;
  if (dateStr === yesterday) return `Yesterday — ${formatted}`;
  return formatted;
}

export default async function DiaryPage({
  params,
}: {
  params: Promise<{ id: string; date: string }>;
}) {
  const { id: projectId, date } = await params;

  // Validate date format
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) notFound();

  const session = await auth();

  const project = await prisma.project.findFirst({
    where: { id: projectId, organisationId: session!.user.organisationId! },
    select: { id: true, name: true },
  });
  if (!project) notFound();

  const diary = await getDiaryWithEntries(projectId, session!.user.organisationId!, date);

  // Group entries by category for display
  const grouped = diary?.entries.reduce(
    (acc, entry) => {
      if (!acc[entry.category]) acc[entry.category] = [];
      acc[entry.category].push(entry);
      return acc;
    },
    {} as Record<string, typeof diary.entries>
  ) ?? {};

  const totalEntries = diary?.entries.length ?? 0;

  return (
    <div className="flex flex-col min-h-full">
      {/* Header */}
      <header className="sticky top-0 z-10 bg-zinc-950/80 backdrop-blur border-b border-zinc-800 px-4 py-4 md:px-6">
        <div className="max-w-3xl mx-auto space-y-0.5">
          <div className="flex items-center gap-2">
            <Link
              href={`/dashboard/${projectId}`}
              className="text-zinc-400 hover:text-white transition-colors p-1 -ml-1"
            >
              <ArrowLeft className="h-5 w-5" />
            </Link>
            <div className="flex-1 min-w-0">
              <p className="text-xs text-zinc-500 truncate">{project.name}</p>
              <h1 className="text-sm font-semibold text-white leading-tight">
                {formatDate(date)}
              </h1>
            </div>
            {diary && totalEntries > 0 && (
              <a
                href={`/api/pdf/diary/${diary.id}`}
                download
                className="flex items-center gap-1.5 text-xs text-zinc-400 hover:text-white bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 rounded-lg px-3 py-1.5 transition-colors shrink-0"
                title="Download PDF"
              >
                <Download className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">PDF</span>
              </a>
            )}
          </div>

          {/* Weather row */}
          {diary && (
            <div className="flex items-center gap-1.5 pl-6 pt-1">
              <Cloud className="h-3.5 w-3.5 text-zinc-500" />
              <span className="text-xs text-zinc-500">
                {diary.weather ?? "No weather recorded"}
              </span>
            </div>
          )}
        </div>
      </header>

      {/* Entry list */}
      <div className="flex-1 px-4 py-4 md:px-6 pb-2">
        <div className="max-w-3xl mx-auto space-y-6">
          {totalEntries === 0 ? (
            <EmptyDiary />
          ) : (
            Object.entries(grouped).map(([category, entries]) => (
              <section key={category} className="space-y-2">
                <h2 className="text-xs font-semibold text-zinc-500 uppercase tracking-wider px-1">
                  {category.replace(/_/g, " ").toLowerCase().replace(/\b\w/g, (c) => c.toUpperCase())}
                </h2>
                {entries.map((entry) => (
                  <EntryCard key={entry.id} entry={entry} projectId={projectId} date={date} />
                ))}
              </section>
            ))
          )}
        </div>
      </div>

      {/* Sticky add entry form */}
      <AddEntryForm projectId={projectId} date={date} />
    </div>
  );
}

function EmptyDiary() {
  return (
    <div className="flex flex-col items-center justify-center py-16 text-center gap-4">
      <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-5">
        <BookOpen className="h-8 w-8 text-zinc-600" />
      </div>
      <div className="space-y-1">
        <p className="text-white font-medium">No entries yet</p>
        <p className="text-zinc-500 text-sm max-w-xs">
          Tap "Add entry" below to start recording today's site activity.
        </p>
      </div>
    </div>
  );
}
