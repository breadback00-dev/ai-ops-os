import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import Link from "next/link";
import { BookOpen, ArrowRight } from "lucide-react";

export default async function DiaryPage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/auth/sign-in");

  const orgId = session.user.organisationId;
  if (!orgId) redirect("/onboarding");

  // Get all projects with their latest diary entries
  const projects = await prisma.project.findMany({
    where: { organisationId: orgId },
    include: {
      diaries: {
        orderBy: { date: "desc" },
        take: 1,
      },
    },
    orderBy: { updatedAt: "desc" },
  });

  return (
    <div className="p-4 md:p-8 max-w-4xl mx-auto">
      <div className="flex items-center gap-3 mb-6">
        <div className="bg-amber-500/10 rounded-lg p-2">
          <BookOpen className="h-6 w-6 text-amber-500" />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-white">Site Diary</h1>
          <p className="text-zinc-400 text-sm">
            Select a project to view or add diary entries.
          </p>
        </div>
      </div>

      {projects.length === 0 ? (
        <div className="text-center py-16 bg-zinc-900/50 border border-zinc-800 rounded-xl">
          <BookOpen className="h-10 w-10 text-zinc-600 mx-auto mb-3" />
          <p className="text-zinc-400 mb-2">No projects yet</p>
          <Link
            href="/dashboard/new"
            className="text-amber-500 hover:text-amber-400 text-sm font-medium"
          >
            Create your first project →
          </Link>
        </div>
      ) : (
        <div className="space-y-3">
          {projects.map((project) => {
            const lastEntry = project.diaries[0];
            return (
              <Link
                key={project.id}
                href={`/dashboard/${project.id}/diary/today`}
                className="flex items-center justify-between p-4 bg-zinc-900 border border-zinc-800 rounded-xl hover:border-zinc-700 transition-colors group"
              >
                <div>
                  <h3 className="text-white font-medium group-hover:text-amber-500 transition-colors">
                    {project.name}
                  </h3>
                  <p className="text-zinc-500 text-sm">
                    {lastEntry
                      ? `Last entry: ${new Date(lastEntry.date).toLocaleDateString()}`
                      : "No entries yet"}
                  </p>
                </div>
                <ArrowRight className="h-4 w-4 text-zinc-600 group-hover:text-amber-500 transition-colors" />
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
