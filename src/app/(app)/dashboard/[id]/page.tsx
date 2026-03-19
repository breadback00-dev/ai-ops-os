import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { notFound } from "next/navigation";
import { ArrowLeft, MapPin, User, Calendar, Hash } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import Link from "next/link";

const statusColour: Record<string, string> = {
  ACTIVE: "bg-emerald-500/10 text-emerald-400 border-emerald-500/20",
  ON_HOLD: "bg-amber-500/10 text-amber-400 border-amber-500/20",
  COMPLETED: "bg-zinc-500/10 text-zinc-400 border-zinc-700",
  ARCHIVED: "bg-zinc-800 text-zinc-500 border-zinc-700",
};

export default async function ProjectPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const session = await auth();

  const project = await prisma.project.findFirst({
    where: { id, organisationId: session!.user.organisationId! },
    include: { _count: { select: { diaries: true, costItems: true } } },
  });

  if (!project) notFound();

  return (
    <div className="flex flex-col min-h-full">
      {/* Header */}
      <header className="sticky top-0 z-10 bg-zinc-950/80 backdrop-blur border-b border-zinc-800 px-4 py-4 md:px-6">
        <div className="flex items-center gap-3 max-w-3xl mx-auto">
          <Link
            href="/dashboard"
            className="text-zinc-400 hover:text-white transition-colors p-1 -ml-1"
          >
            <ArrowLeft className="h-5 w-5" />
          </Link>
          <div className="flex-1 min-w-0">
            <h1 className="text-lg font-semibold text-white truncate">{project.name}</h1>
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
          {/* Project details */}
          <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-4 space-y-3">
            {project.reference && (
              <Detail icon={Hash} label="Job number" value={project.reference} />
            )}
            {project.clientName && (
              <Detail icon={User} label="Client" value={project.clientName} />
            )}
            {project.siteAddress && (
              <Detail icon={MapPin} label="Site address" value={project.siteAddress} />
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

          {/* Quick stats */}
          <div className="grid grid-cols-2 gap-3">
            <StatCard label="Site diaries" value={project._count.diaries} />
            <StatCard label="Cost items" value={project._count.costItems} />
          </div>

          {/* Primary action */}
          <Button
            asChild
            className="w-full h-12 bg-amber-500 hover:bg-amber-400 text-zinc-950 font-semibold"
          >
            <Link href={`/dashboard/${id}/diary/today`}>Open today&apos;s diary</Link>
          </Button>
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
