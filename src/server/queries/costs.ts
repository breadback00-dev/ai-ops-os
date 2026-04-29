import { prisma } from "@/lib/prisma";

export async function getCostItems(projectId: string, organisationId: string) {
  const rawItems = await prisma.costItem.findMany({
    where: { projectId, organisationId },
    orderBy: [{ date: "desc" }, { createdAt: "desc" }],
  });

  // Convert Prisma Decimal objects to plain numbers for Client Components
  const items = rawItems.map((item) => ({
    ...item,
    quantity: Number(item.quantity),
    unitCost: Number(item.unitCost),
    total: Number(item.total),
  }));

  type PlainItem = (typeof items)[number];

  // Compute totals per category
  const byCategory: Record<string, PlainItem[]> = {};
  for (const item of items) {
    if (!byCategory[item.category]) byCategory[item.category] = [];
    byCategory[item.category].push(item);
  }

  const grandTotal = items.reduce((sum: number, item) => sum + item.total, 0);

  const categoryTotals = Object.entries(byCategory).map(([cat, catItems]) => ({
    category: cat,
    total: catItems.reduce((sum: number, i) => sum + i.total, 0),
    count: catItems.length,
  }));

  return { items, byCategory, grandTotal, categoryTotals };
}

export type CostItemRow = Awaited<
  ReturnType<typeof getCostItems>
>["items"][number];

