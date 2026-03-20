import { auth } from "@/lib/auth";
import { getProjectsByOrg } from "@/server/queries/projects";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Plus, FolderOpen, MapPin, User } from "lucide-react";
import Link from "next/link";

const statusColour: Record<string, string> = {
  ACTIVE: "bg-emerald-500/10 text-emerald-400 border-emerald-500/20",
  ON_HOLD: "bg-amber-500/10 text-amber-400 border-amber-500/20",
  COMPLETED: "bg-zinc-500/10 text-zinc-400 border-zinc-700",
  ARCHIVED: "bg-zinc-800 text-zinc-500 border-zinc-700",
};

export default async function DashboardPage() {
  const session = await auth();
  const projects = await getProjectsByOrg(session!.user.organisationId!);

  return (
    <div className="flex flex-col min-h-full">
      {/* Header */}
      <header className="sticky top-0 z-10 bg-zinc-950/80 backdrop-blur border-b border-zinc-800 px-4 py-4 md:px-6">
        <div className="flex items-center justify-between max-w-3xl mx-auto">
          <h1 className="text-lg font-semibold text-white">Projects</h1>
          <Button
            render={<Link href="/dashboard/new" />}
            nativeButton={false}
            size="sm"
            className="bg-amber-500 hover:bg-amber-400 text-zinc-950 font-semibold"
          >
            <Plus className="h-4 w-4 mr-1" />
            New project
          </Button>
        </div>
      </header>

      {/* Content */}
      <div className="flex-1 px-4 py-6 md:px-6">
        <div className="max-w-3xl mx-auto">
          {projects.length === 0 ? (
            <EmptyState />
          ) : (
            <ul className="space-y-3">
              {projects.map((p) => (
                <li key={p.id}>
                  <Link
                    href={`/dashboard/${p.id}`}
                    className="block bg-zinc-900 border border-zinc-800 rounded-xl p-4 hover:border-zinc-700 transition-colors"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <p className="font-medium text-white truncate">
                            {p.name}
                          </p>
                          {p.reference && (
                            <span className="text-xs text-zinc-500 font-mono shrink-0">
                              #{p.reference}
                            </span>
                          )}
                        </div>

                        <div className="flex flex-col gap-1 mt-1.5">
                          {p.clientName && (
                            <span className="flex items-center gap-1.5 text-sm text-zinc-400">
                              <User className="h-3.5 w-3.5 shrink-0" />
                              {p.clientName}
                            </span>
                          )}
                          {p.siteAddress && (
                            <span className="flex items-center gap-1.5 text-sm text-zinc-400">
                              <MapPin className="h-3.5 w-3.5 shrink-0" />
                              {p.siteAddress}
                            </span>
                          )}
                        </div>

                        <p className="text-xs text-zinc-600 mt-2">
                          {p._count.diaries}{" "}
                          {p._count.diaries === 1
                            ? "diary entry"
                            : "diary entries"}
                        </p>
                      </div>

                      <Badge
                        variant="outline"
                        className={`shrink-0 text-xs capitalize ${statusColour[p.status] ?? ""}`}
                      >
                        {p.status.toLowerCase().replace("_", " ")}
                      </Badge>
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}

function EmptyState() {
  return (
    <div className="flex flex-col items-center justify-center py-20 text-center gap-4">
      <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-5">
        <FolderOpen className="h-10 w-10 text-zinc-600" />
      </div>
      <div className="space-y-1">
        <p className="text-white font-medium">No projects yet</p>
        <p className="text-zinc-500 text-sm max-w-xs">
          Create your first project to start capturing site diaries and tracking
          costs.
        </p>
      </div>
      <Button
        render={<Link href="/dashboard/new" />}
        nativeButton={false}
        className="bg-amber-500 hover:bg-amber-400 text-zinc-950 font-semibold mt-2"
      >
        <Plus className="h-4 w-4 mr-1" />
        Create first project
      </Button>
    </div>
  );
}
