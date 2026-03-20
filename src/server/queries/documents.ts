import { prisma } from "@/lib/prisma";

export async function getDocumentsForProject(
  projectId: string,
  organisationId: string,
) {
  return prisma.generatedDocument.findMany({
    where: { projectId, organisationId },
    orderBy: { createdAt: "desc" },
    select: {
      id: true,
      type: true,
      status: true,
      createdAt: true,
    },
  });
}

export type ProjectDocument = Awaited<
  ReturnType<typeof getDocumentsForProject>
>[number];
