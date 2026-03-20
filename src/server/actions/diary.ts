"use server";

import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";
import type { DiaryCategory } from "@prisma/client";

// Creates diary for the date if it doesn't exist, then adds the entry
export async function addDiaryEntry(formData: FormData) {
  const session = await auth();
  if (!session?.user?.organisationId) return { error: "Not authenticated" };

  const projectId = formData.get("projectId") as string;
  const date = formData.get("date") as string; // YYYY-MM-DD
  const category = formData.get("category") as DiaryCategory;
  const notes = (formData.get("notes") as string)?.trim();

  if (!projectId || !date || !category || !notes) {
    return { error: "All fields are required" };
  }

  // Verify project belongs to this org
  const project = await prisma.project.findFirst({
    where: { id: projectId, organisationId: session.user.organisationId },
  });
  if (!project) return { error: "Project not found" };

  const dateObj = new Date(`${date}T00:00:00.000Z`);

  // Upsert the diary record for this date
  const diary = await prisma.siteDiary.upsert({
    where: { projectId_date: { projectId, date: dateObj } },
    create: {
      projectId,
      organisationId: session.user.organisationId,
      date: dateObj,
    },
    update: {},
  });

  await prisma.siteDiaryEntry.create({
    data: {
      siteDiaryId: diary.id,
      organisationId: session.user.organisationId,
      category,
      notes,
    },
  });

  revalidatePath(`/dashboard/${projectId}/diary/${date}`);
  return { success: true };
}

export async function updateWeather(formData: FormData) {
  const session = await auth();
  if (!session?.user?.organisationId) return { error: "Not authenticated" };

  const diaryId = formData.get("diaryId") as string;
  const weather = (formData.get("weather") as string)?.trim() || null;
  const projectId = formData.get("projectId") as string | null;
  const date = formData.get("date") as string | null;

  await prisma.siteDiary.updateMany({
    where: { id: diaryId, organisationId: session.user.organisationId },
    data: { weather },
  });

  if (projectId && date)
    revalidatePath(`/dashboard/${projectId}/diary/${date}`);
  return { success: true };
}

export async function deleteEntry(
  entryId: string,
  projectId: string,
  date: string,
) {
  const session = await auth();
  if (!session?.user?.organisationId) return { error: "Not authenticated" };

  await prisma.siteDiaryEntry.deleteMany({
    where: { id: entryId, organisationId: session.user.organisationId },
  });

  revalidatePath(`/dashboard/${projectId}/diary/${date}`);
  return { success: true };
}
