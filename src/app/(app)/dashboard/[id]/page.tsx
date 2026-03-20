import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { notFound } from "next/navigation";
import { getRecentDiaries } from "@/server/queries/diary";
import {
  ArrowLeft,
  MapPin,
  User,
  Calendar,
  Hash,
  BookOpen,
  ChevronRight,
  Cloud,
  Receipt,
  HardHat,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import Link from "next/link";

const statusColour: Record<string, string> = {
  ACTIVE: "bg-emerald-500/10 text-emerald-400 border-emerald-500/20",
  ON_HOLD: "bg-amber-500/10 text-amber-400 border-amber-500/20",
  COMPLETED: "bg-zinc-500/10 text-zinc-400 border-zinc-700",
  ARCHIVED: "bg-zinc-800 text-zinc-500 border-zinc-700",
};

export default async function ProjectPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const session = await auth();

  const [project, recentDiaries] = await Promise.all([
    prisma.project.findFirst({
      where: { id, organisationId: session!.user.organisationId! },
      include: { _count: { select: { diaries: true, costItems: true } } },
    }),
    getRecentDiaries(id, session!.user.organisationId!),
  ]);

  if (!project) notFound();

  return (
    <div className="flex flex-col min-h-full">
      <header className="sticky top-0 z-10 bg-zinc-950/80 backdrop-blur border-b border-zinc-800 px-4 py-4 md:px-6">
        <div className="flex items-center gap-3 max-w-3xl mx-auto">
          <Link
            href="/dashboard"
            className="text-zinc-400 hover:text-white transition-colors p-1 -ml-1"
          >
            <ArrowLeft className="h-5 w-5" />
          </Link>
          <div className="flex-1 min-w-0">
            <h1 className="text-lg font-semibold text-white truncate">
              {project.name}
            </h1>
          </div>
          <Badge
            variant="outline"
            className={`shrink-0 text-xs capitalize ${statusColour[project.status] ?? ""}`}
          >
            {project.status.toLowerCase().replace("_", " ")}
          </Badge>
        </div>
      </header>

      <div className="flex-1 px-4 py-6 md:px-6">
        <div className="max-w-3xl mx-auto space-y-6">
          <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-4 space-y-3">
            {project.reference && (
              <Detail
                icon={Hash}
                label="Job number"
                value={project.reference}
              />
            )}
            {project.clientName && (
              <Detail icon={User} label="Client" value={project.clientName} />
            )}
            {project.siteAddress && (
              <Detail
                icon={MapPin}
                label="Site address"
                value={project.siteAddress}
              />
            )}
            {project.startDate && (
              <Detail
                icon={Calendar}
                label="Start date"
                value={project.startDate.toLocaleDateString("en-GB", {
                  day: "numeric",
                  month: "long",
                  year: "numeric",
                })}
              />
            )}
          </div>

          <div className="grid grid-cols-2 gap-3">
            <Button
              render={<Link href={`/dashboard/${id}/diary/today`} />}
              nativeButton={false}
              className="h-12 bg-amber-500 hover:bg-amber-400 text-zinc-950 font-semibold"
            >
              Today&apos;s diary
            </Button>
            <Button
              render={<Link href={`/dashboard/${id}/costs`} />}
              nativeButton={false}
              variant="outline"
              className="h-12 border-zinc-700 bg-zinc-900 text-zinc-200 hover:bg-zinc-800 hover:text-white"
            >
              <Receipt className="h-4 w-4 mr-2" />
              Job costs
            </Button>
            <Button
              render={<Link href={`/dashboard/${id}/documents`} />}
              nativeButton={false}
              variant="outline"
              className="h-12 col-span-2 border-zinc-700 bg-zinc-900 text-zinc-200 hover:bg-zinc-800 hover:text-white"
            >
              <HardHat className="h-4 w-4 mr-2" />
              CDM documents
            </Button>
          </div>

          {recentDiaries.length > 0 && (
            <section className="space-y-2">
              <h2 className="text-xs font-semibold text-zinc-500 uppercase tracking-wider px-1">
                Past diaries
              </h2>
              <ul className="space-y-1.5">
                {recentDiaries.map((diary) => {
                  const dateStr = diary.date.toISOString().slice(0, 10);
                  const formatted = diary.date.toLocaleDateString("en-GB", {
                    weekday: "short",
                    day: "numeric",
                    month: "short",
                    year: "numeric",
                    timeZone: "UTC",
                  });
                  return (
                    <li key={diary.id}>
                      <Link
                        href={`/dashboard/${id}/diary/${dateStr}`}
                        className="flex items-center gap-3 bg-zinc-900 border border-zinc-800 hover:border-zinc-700 rounded-xl px-4 py-3 transition-colors group"
                      >
                        <BookOpen className="h-4 w-4 text-zinc-600 group-hover:text-amber-500 transition-colors shrink-0" />
                        <div className="flex-1 min-w-0">
                          <p className="text-sm text-zinc-200">{formatted}</p>
                          <div className="flex items-center gap-3 mt-0.5">
                            <span className="text-xs text-zinc-500">
                              {diary._count.entries}{" "}
                              {diary._count.entries === 1 ? "entry" : "entries"}
                            </span>
                            {diary.weather && (
                              <span className="flex items-center gap-1 text-xs text-zinc-600">
                                <Cloud className="h-3 w-3" />
                                {diary.weather}
                              </span>
                            )}
                          </div>
                        </div>
                        <ChevronRight className="h-4 w-4 text-zinc-600 group-hover:text-zinc-400 transition-colors shrink-0" />
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </section>
          )}

          <div className="grid grid-cols-2 gap-3">
            <StatCard label="Total diaries" value={project._count.diaries} />
            <StatCard label="Cost items" value={project._count.costItems} />
          </div>
        </div>
      </div>
    </div>
  );
}

function Detail({
  icon: Icon,
  label,
  value,
}: {
  icon: React.ElementType;
  label: string;
  value: string;
}) {
  return (
    <div className="flex items-start gap-3">
      <Icon className="h-4 w-4 text-zinc-500 mt-0.5 shrink-0" />
      <div>
        <p className="text-xs text-zinc-500">{label}</p>
        <p className="text-sm text-zinc-200">{value}</p>
      </div>
    </div>
  );
}

function StatCard({ label, value }: { label: string; value: number }) {
  return (
    <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-4">
      <p className="text-2xl font-bold text-white">{value}</p>
      <p className="text-sm text-zinc-500 mt-0.5">{label}</p>
    </div>
  );
}
