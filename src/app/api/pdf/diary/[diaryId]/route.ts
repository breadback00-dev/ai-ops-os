import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { renderToBuffer } from "@react-pdf/renderer";
import { SiteDiaryDocument } from "@/lib/pdf/site-diary-document";
import { createElement } from "react";
import { NextRequest } from "next/server";

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ diaryId: string }> },
) {
  const { diaryId } = await params;
  const session = await auth();

  if (!session?.user?.organisationId) {
    return new Response("Unauthorized", { status: 401 });
  }

  const diary = await prisma.siteDiary.findFirst({
    where: { id: diaryId, organisationId: session.user.organisationId },
    include: {
      project: {
        select: {
          name: true,
          reference: true,
          clientName: true,
          siteAddress: true,
          organisation: { select: { name: true } },
        },
      },
      entries: {
        orderBy: { createdAt: "asc" },
        include: { worker: { select: { name: true } } },
      },
    },
  });

  if (!diary) return new Response("Not found", { status: 404 });

  const date = diary.date.toISOString().slice(0, 10);
  const generatedAt = new Date().toLocaleDateString("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });

  const buffer = await renderToBuffer(
    createElement(SiteDiaryDocument, {
      organisationName: diary.project.organisation.name,
      project: {
        name: diary.project.name,
        reference: diary.project.reference,
        clientName: diary.project.clientName,
        siteAddress: diary.project.siteAddress,
      },
      date,
      weather: diary.weather,
      entries: diary.entries,
      generatedAt,
    }),
  );

  const filename = `site-diary-${date}-${diary.project.name.toLowerCase().replace(/[^a-z0-9]+/g, "-")}.pdf`;

  return new Response(buffer, {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="${filename}"`,
      "Content-Length": buffer.byteLength.toString(),
    },
  });
}
