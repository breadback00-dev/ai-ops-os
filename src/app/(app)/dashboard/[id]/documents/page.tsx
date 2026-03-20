import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { notFound } from "next/navigation";
import { getDocumentsForProject } from "@/server/queries/documents";
import { GenerateCppButton } from "@/components/documents/generate-cpp-button";
import {
  ArrowLeft,
  Download,
  FileText,
  Loader2,
  AlertCircle,
  CheckCircle2,
  Clock,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import Link from "next/link";

const statusConfig = {
  PENDING: {
    icon: Clock,
    label: "Pending",
    class: "bg-zinc-500/10 text-zinc-400 border-zinc-700",
  },
  GENERATING: {
    icon: Loader2,
    label: "Generating",
    class: "bg-amber-500/10 text-amber-400 border-amber-500/20",
  },
  READY: {
    icon: CheckCircle2,
    label: "Ready",
    class: "bg-emerald-500/10 text-emerald-400 border-emerald-500/20",
  },
  FAILED: {
    icon: AlertCircle,
    label: "Failed",
    class: "bg-red-500/10 text-red-400 border-red-500/20",
  },
};

export default async function DocumentsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id: projectId } = await params;
  const session = await auth();

  const [project, documents] = await Promise.all([
    prisma.project.findFirst({
      where: { id: projectId, organisationId: session!.user.organisationId! },
      select: { id: true, name: true },
    }),
    getDocumentsForProject(projectId, session!.user.organisationId!),
  ]);

  if (!project) notFound();

  const cppDocs = documents.filter(
    (d) => d.type === "CDM_CONSTRUCTION_PHASE_PLAN",
  );

  return (
    <div className="flex flex-col min-h-full">
      <header className="sticky top-0 z-10 bg-zinc-950/80 backdrop-blur border-b border-zinc-800 px-4 py-4 md:px-6">
        <div className="flex items-center gap-3 max-w-3xl mx-auto">
          <Link
            href={`/dashboard/${projectId}`}
            className="text-zinc-400 hover:text-white transition-colors p-1 -ml-1 shrink-0"
          >
            <ArrowLeft className="h-5 w-5" />
          </Link>
          <div className="flex-1 min-w-0">
            <p className="text-sm text-zinc-400 truncate">{project.name}</p>
            <h1 className="text-lg font-semibold text-white">CDM Documents</h1>
          </div>
        </div>
      </header>

      <div className="flex-1 px-4 py-6 md:px-6">
        <div className="max-w-3xl mx-auto space-y-8">
          {/* Generate section */}
          <section className="space-y-4">
            <div>
              <h2 className="text-sm font-semibold text-zinc-300">
                Construction Phase Plan
              </h2>
              <p className="text-xs text-zinc-500 mt-1">
                AI drafts a CDM 2015-compliant CPP using your project details
                and site diary records. Review and edit before use — not a
                substitute for professional advice.
              </p>
            </div>
            <GenerateCppButton projectId={projectId} />
          </section>

          {/* Document list */}
          {cppDocs.length > 0 && (
            <section className="space-y-3">
              <h2 className="text-xs font-semibold text-zinc-500 uppercase tracking-wider px-1">
                Generated documents
              </h2>
              <ul className="space-y-2">
                {cppDocs.map((doc) => {
                  const cfg = statusConfig[doc.status] ?? statusConfig.PENDING;
                  const StatusIcon = cfg.icon;
                  const formatted = doc.createdAt.toLocaleDateString("en-GB", {
                    day: "numeric",
                    month: "short",
                    year: "numeric",
                  });
                  return (
                    <li
                      key={doc.id}
                      className="flex items-center gap-3 bg-zinc-900 border border-zinc-800 rounded-xl px-4 py-3"
                    >
                      <FileText className="h-4 w-4 text-zinc-600 shrink-0" />
                      <div className="flex-1 min-w-0">
                        <p className="text-sm text-zinc-200">
                          Construction Phase Plan
                        </p>
                        <p className="text-xs text-zinc-500 mt-0.5">
                          Generated {formatted}
                        </p>
                      </div>
                      <Badge
                        variant="outline"
                        className={`shrink-0 text-xs ${cfg.class}`}
                      >
                        <StatusIcon
                          className={`h-3 w-3 mr-1 ${doc.status === "GENERATING" ? "animate-spin" : ""}`}
                        />
                        {cfg.label}
                      </Badge>
                      {doc.status === "READY" && (
                        <a
                          href={`/api/pdf/document/${doc.id}`}
                          download
                          className="flex items-center gap-1.5 text-xs text-zinc-400 hover:text-white bg-zinc-800 hover:bg-zinc-700 border border-zinc-700 rounded-lg px-3 py-1.5 transition-colors shrink-0"
                        >
                          <Download className="h-3.5 w-3.5" />
                          PDF
                        </a>
                      )}
                    </li>
                  );
                })}
              </ul>
            </section>
          )}

          {/* Coming soon */}
          <section className="space-y-3">
            <h2 className="text-xs font-semibold text-zinc-500 uppercase tracking-wider px-1">
              Coming soon
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {[
                "Job Cost Report",
                "Client Progress Update",
                "H&S File Summary",
                "Risk Assessment",
              ].map((name) => (
                <div
                  key={name}
                  className="flex items-center gap-3 bg-zinc-900/50 border border-zinc-800 rounded-xl px-4 py-3 opacity-50"
                >
                  <FileText className="h-4 w-4 text-zinc-600 shrink-0" />
                  <p className="text-sm text-zinc-400">{name}</p>
                </div>
              ))}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
