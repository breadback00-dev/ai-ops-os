"use server";

import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";

export async function createProject(formData: FormData) {
  const session = await auth();
  if (!session?.user?.organisationId) return { error: "Not authenticated" };

  const name = (formData.get("name") as string)?.trim();
  if (!name) return { error: "Project name is required" };

  const reference = (formData.get("reference") as string)?.trim() || null;
  const clientName = (formData.get("clientName") as string)?.trim() || null;
  const siteAddress = (formData.get("siteAddress") as string)?.trim() || null;
  const startDateRaw = formData.get("startDate") as string;
  const startDate = startDateRaw ? new Date(startDateRaw) : null;

  const project = await prisma.project.create({
    data: {
      organisationId: session.user.organisationId,
      name,
      reference,
      clientName,
      siteAddress,
      startDate,
    },
  });

  redirect(`/dashboard/${project.id}`);
}
