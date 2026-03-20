"use server";

import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";

// ── Organisation ─────────────────────────────────────────────────────────────

export async function updateOrganisationName(formData: FormData) {
  const session = await auth();
  if (!session?.user?.organisationId) return { error: "Not authenticated" };
  if (session.user.role !== "OWNER" && session.user.role !== "ADMIN") {
    return { error: "Only owners and admins can edit company details" };
  }

  const name = (formData.get("name") as string)?.trim();
  if (!name || name.length < 2)
    return { error: "Name must be at least 2 characters" };

  await prisma.organisation.update({
    where: { id: session.user.organisationId },
    data: { name },
  });

  revalidatePath("/settings");
  return { success: true };
}

// ── Profile ───────────────────────────────────────────────────────────────────

export async function updateProfileName(formData: FormData) {
  const session = await auth();
  if (!session?.user?.id) return { error: "Not authenticated" };

  const name = (formData.get("name") as string)?.trim();
  if (!name || name.length < 1) return { error: "Name cannot be empty" };

  await prisma.user.update({
    where: { id: session.user.id },
    data: { name },
  });

  revalidatePath("/settings");
  return { success: true };
}

// ── Workers ───────────────────────────────────────────────────────────────────

export async function addWorker(formData: FormData) {
  const session = await auth();
  if (!session?.user?.organisationId) return { error: "Not authenticated" };

  const name = (formData.get("name") as string)?.trim();
  const role = (formData.get("role") as string)?.trim() || null;

  if (!name || name.length < 1) return { error: "Worker name is required" };

  await prisma.worker.create({
    data: {
      organisationId: session.user.organisationId,
      name,
      role,
    },
  });

  revalidatePath("/settings");
  return { success: true };
}

export async function deleteWorker(workerId: string) {
  const session = await auth();
  if (!session?.user?.organisationId) return { error: "Not authenticated" };

  await prisma.worker.deleteMany({
    where: { id: workerId, organisationId: session.user.organisationId },
  });

  revalidatePath("/settings");
  return { success: true };
}
