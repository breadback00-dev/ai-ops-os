import { prisma } from "@/lib/prisma";

export async function getDiaryWithEntries(
  projectId: string,
  organisationId: string,
  date: string, // YYYY-MM-DD
) {
  // Parse date safely — treat as UTC midnight to avoid timezone shifts
  const dateObj = new Date(`${date}T00:00:00.000Z`);

  const diary = await prisma.siteDiary.findFirst({
    where: { projectId, organisationId, date: dateObj },
    include: {
      entries: {
        orderBy: { createdAt: "asc" },
        include: { worker: { select: { id: true, name: true } } },
      },
    },
  });

  return diary;
}

export type DiaryWithEntries = Awaited<ReturnType<typeof getDiaryWithEntries>>;
export type DiaryEntry = NonNullable<DiaryWithEntries>["entries"][number];

export async function getRecentDiaries(
  projectId: string,
  organisationId: string,
  limit = 30,
) {
  return prisma.siteDiary.findMany({
    where: { projectId, organisationId },
    orderBy: { date: "desc" },
    take: limit,
    select: {
      id: true,
      date: true,
      weather: true,
      _count: { select: { entries: true } },
    },
  });
}

export type RecentDiary = Awaited<ReturnType<typeof getRecentDiaries>>[number];
