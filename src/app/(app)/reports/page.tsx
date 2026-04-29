import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import Link from "next/link";
import { FileText, Download, Clock } from "lucide-react";

export default async function ReportsPage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/auth/sign-in");

  const orgId = session.user.organisationId;
  if (!orgId) redirect("/onboarding");

  // Get all generated documents for this organisation
  const documents = await prisma.generatedDocument.findMany({
    where: { organisationId: orgId },
    include: {
      project: { select: { name: true } },
    },
    orderBy: { createdAt: "desc" },
    take: 50,
  });

  const statusColors: Record<string, string> = {
    READY: "text-green-400 bg-green-950/30 border-green-900/50",
    PENDING: "text-yellow-400 bg-yellow-950/30 border-yellow-900/50",
    GENERATING: "text-blue-400 bg-blue-950/30 border-blue-900/50",
    FAILED: "text-red-400 bg-red-950/30 border-red-900/50",
  };

  return (
    <div className="p-4 md:p-8 max-w-4xl mx-auto">
      <div className="flex items-center gap-3 mb-6">
        <div className="bg-amber-500/10 rounded-lg p-2">
          <FileText className="h-6 w-6 text-amber-500" />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-white">Reports</h1>
          <p className="text-zinc-400 text-sm">
            Generated documents and reports for your projects.
          </p>
        </div>
      </div>

      {documents.length === 0 ? (
        <div className="text-center py-16 bg-zinc-900/50 border border-zinc-800 rounded-xl">
          <FileText className="h-10 w-10 text-zinc-600 mx-auto mb-3" />
          <p className="text-zinc-400 mb-2">No reports yet</p>
          <p className="text-zinc-500 text-sm">
            Reports will appear here when you generate documents from your
            projects.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {documents.map((doc) => (
            <div
              key={doc.id}
              className="flex items-center justify-between p-4 bg-zinc-900 border border-zinc-800 rounded-xl"
            >
              <div className="flex items-center gap-3">
                <FileText className="h-5 w-5 text-zinc-500" />
                <div>
                  <p className="text-white font-medium">
                    {doc.type.replace(/_/g, " ")}
                  </p>
                  <p className="text-zinc-500 text-sm">
                    {doc.project?.name ?? "No project"} ·{" "}
                    {new Date(doc.createdAt).toLocaleDateString()}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <span
                  className={`text-xs px-2 py-1 rounded-full border ${statusColors[doc.status] ?? "text-zinc-400"}`}
                >
                  {doc.status}
                </span>
                {doc.status === "READY" && doc.storageKey && (
                  <Link
                    href={`/api/documents/${doc.id}/download`}
                    className="text-amber-500 hover:text-amber-400"
                  >
                    <Download className="h-4 w-4" />
                  </Link>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
