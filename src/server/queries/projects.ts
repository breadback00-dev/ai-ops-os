import { prisma } from "@/lib/prisma";

export async function getProjectsByOrg(organisationId: string) {
  return prisma.project.findMany({
    where: { organisationId },
    orderBy: { updatedAt: "desc" },
    select: {
      id: true,
      name: true,
      reference: true,
      clientName: true,
      siteAddress: true,
      status: true,
      startDate: true,
      _count: { select: { diaries: true } },
    },
  });
}

export type ProjectSummary = Awaited<
  ReturnType<typeof getProjectsByOrg>
>[number];
