import { prisma } from "@/lib/prisma";
import type { CostCategory } from "@prisma/client";

export async function getCostItems(projectId: string, organisationId: string) {
  const items = await prisma.costItem.findMany({
    where: { projectId, organisationId },
    orderBy: [{ date: "desc" }, { createdAt: "desc" }],
  });

  // Compute totals per category
  const byCategory = items.reduce(
    (acc, item) => {
      if (!acc[item.category]) acc[item.category] = [];
      acc[item.category].push(item);
      return acc;
    },
    {} as Record<CostCategory, typeof items>,
  );

  const grandTotal = items.reduce((sum, item) => sum + Number(item.total), 0);

  const categoryTotals = Object.entries(byCategory).map(([cat, catItems]) => ({
    category: cat as CostCategory,
    total: catItems.reduce((sum, i) => sum + Number(i.total), 0),
    count: catItems.length,
  }));

  return { items, byCategory, grandTotal, categoryTotals };
}

export type CostItemRow = Awaited<
  ReturnType<typeof getCostItems>
>["items"][number];
