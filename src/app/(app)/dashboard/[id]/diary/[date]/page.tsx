import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { notFound } from "next/navigation";
import { getDiaryWithEntries, type DiaryEntry } from "@/server/queries/diary";
import { EntryCard } from "@/components/diary/entry-card";
import { AddEntryForm } from "@/components/diary/add-entry-form";
import { DiaryDateNav } from "@/components/diary/diary-date-nav";
import { ArrowLeft, BookOpen, Download } from "lucide-react";
import Link from "next/link";
import { WeatherAutoFill } from "@/components/diary/weather-auto-fill";

export default async function DiaryPage({
  params,
}: {
  params: Promise<{ id: string; date: string }>;
}) {
  const { id: projectId, date } = await params;

  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) notFound();

  const session = await auth();

  const project = await prisma.project.findFirst({
    where: { id: projectId, organisationId: session!.user.organisationId! },
    select: { id: true, name: true, siteAddress: true },
  });
  if (!project) notFound();

  const diary = await getDiaryWithEntries(
    projectId,
    session!.user.organisationId!,
    date,
  );

  const grouped = (diary?.entries ?? []).reduce<Record<string, DiaryEntry[]>>(
    (acc, entry) => {
      if (!acc[entry.category]) acc[entry.category] = [];
      acc[entry.category].push(entry);
      return acc;
    },
    {},
  );

  const totalEntries = diary?.entries.length ?? 0;

  return (
    <div className="flex flex-col min-h-full">
      {/* Header */}
      <header className="sticky top-0 z-10 bg-zinc-950/80 backdrop-blur border-b border-zinc-800 px-4 py-3 md:px-6">
        <div className="max-w-3xl mx-auto space-y-2">
          {/* Row 1: back + project name + PDF */}
          <div className="flex items-center gap-2">
            <Link
              href={`/dashboard/${projectId}`}
              className="text-zinc-400 hover:text-white transition-colors p-1 -ml-1 shrink-0"
            >
              <ArrowLeft className="h-5 w-5" />
            </Link>
            <p className="flex-1 text-sm text-zinc-400 truncate font-medium">
              {project.name}
            </p>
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

          {/* Row 2: date navigation + weather */}
          <div className="flex items-center justify-between gap-2 pl-6">
            <DiaryDateNav projectId={projectId} date={date} />
            <WeatherAutoFill
              diaryId={diary?.id ?? null}
              currentWeather={diary?.weather ?? null}
              projectId={projectId}
              date={date}
              siteAddress={project.siteAddress ?? null}
            />
          </div>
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
                  {category
                    .replace(/_/g, " ")
                    .toLowerCase()
                    .replace(/\b\w/g, (c) => c.toUpperCase())}
                </h2>
                {entries.map((entry) => (
                  <EntryCard
                    key={entry.id}
                    entry={entry}
                    projectId={projectId}
                    date={date}
                  />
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
          Tap &quot;Add entry&quot; below to start recording today&apos;s site
          activity.
        </p>
      </div>
    </div>
  );
}
