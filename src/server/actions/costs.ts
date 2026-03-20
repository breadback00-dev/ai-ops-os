"use server";

import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";
import type { CostCategory } from "@prisma/client";

export async function addCostItem(formData: FormData) {
  const session = await auth();
  if (!session?.user?.organisationId) return { error: "Not authenticated" };

  const projectId = formData.get("projectId") as string;
  const description = (formData.get("description") as string)?.trim();
  const category = formData.get("category") as CostCategory;
  const dateRaw = formData.get("date") as string;
  const quantity = parseFloat(formData.get("quantity") as string);
  const unit = (formData.get("unit") as string)?.trim() || null;
  const unitCost = parseFloat(formData.get("unitCost") as string);
  const invoiceRef = (formData.get("invoiceRef") as string)?.trim() || null;

  if (
    !description ||
    !category ||
    !dateRaw ||
    isNaN(quantity) ||
    isNaN(unitCost)
  ) {
    return { error: "Please fill in all required fields" };
  }
  if (quantity <= 0 || unitCost < 0) {
    return {
      error: "Quantity must be positive and unit cost cannot be negative",
    };
  }

  // Verify project belongs to org
  const project = await prisma.project.findFirst({
    where: { id: projectId, organisationId: session.user.organisationId },
  });
  if (!project) return { error: "Project not found" };

  const total = Math.round(quantity * unitCost * 100) / 100;

  await prisma.costItem.create({
    data: {
      organisationId: session.user.organisationId,
      projectId,
      description,
      category,
      quantity,
      unit,
      unitCost,
      total,
      date: new Date(`${dateRaw}T00:00:00.000Z`),
      invoiceRef,
    },
  });

  revalidatePath(`/dashboard/${projectId}/costs`);
  return { success: true };
}

export async function deleteCostItem(itemId: string, projectId: string) {
  const session = await auth();
  if (!session?.user?.organisationId) return { error: "Not authenticated" };

  await prisma.costItem.deleteMany({
    where: { id: itemId, organisationId: session.user.organisationId },
  });

  revalidatePath(`/dashboard/${projectId}/costs`);
  return { success: true };
}
