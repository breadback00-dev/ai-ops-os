import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { notFound } from "next/navigation";
import { renderToBuffer } from "@react-pdf/renderer";
import { createElement } from "react";
import { CdmDocument } from "@/lib/pdf/cdm-document";
import type { CppContent } from "@/server/actions/documents";

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ documentId: string }> },
) {
  const { documentId } = await params;
  const session = await auth();
  if (!session?.user?.organisationId) {
    return new Response("Unauthorized", { status: 401 });
  }

  const doc = await prisma.generatedDocument.findFirst({
    where: {
      id: documentId,
      organisationId: session.user.organisationId,
      status: "READY",
    },
    include: {
      project: {
        select: {
          name: true,
          reference: true,
          clientName: true,
          siteAddress: true,
          startDate: true,
        },
      },
    },
  });

  if (!doc || !doc.project || !doc.content) notFound();

  const org = await prisma.organisation.findUnique({
    where: { id: session.user.organisationId },
    select: { name: true },
  });
  if (!org) notFound();

  const content = doc.content as CppContent;

  const buffer = await renderToBuffer(
    createElement(CdmDocument, {
      orgName: org.name,
      project: doc.project,
      content,
      generatedAt: doc.createdAt,
    }),
  );

  const slug = doc.project.name
    .replace(/\s+/g, "_")
    .replace(/[^a-zA-Z0-9_-]/g, "")
    .slice(0, 40);
  const filename = `CPP_${slug}_${doc.createdAt.toISOString().slice(0, 10)}.pdf`;

  return new Response(buffer, {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="${filename}"`,
    },
  });
}
