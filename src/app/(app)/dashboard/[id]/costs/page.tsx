import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { notFound } from "next/navigation";
import { getCostItems } from "@/server/queries/costs";
import {
  getCostCategoryMeta,
  formatGBP,
  COST_CATEGORIES,
} from "@/lib/cost-categories";
import { CostItemRow } from "@/components/costs/cost-item-row";
import { AddCostForm } from "@/components/costs/add-cost-form";
import { ArrowLeft, Receipt } from "lucide-react";
import Link from "next/link";
import { cn } from "@/lib/utils";

export default async function CostsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id: projectId } = await params;
  const session = await auth();

  const project = await prisma.project.findFirst({
    where: { id: projectId, organisationId: session!.user.organisationId! },
    select: { id: true, name: true },
  });
  if (!project) notFound();

  const { items, byCategory, grandTotal, categoryTotals } = await getCostItems(
    projectId,
    session!.user.organisationId!,
  );

  // Sort category totals by value desc for the summary
  const sortedCategoryTotals = [...categoryTotals].sort(
    (a, b) => b.total - a.total,
  );

  // Category display order matches COST_CATEGORIES
  const categoryOrder = COST_CATEGORIES.map((c) => c.value);
  const sortedCategories = Object.keys(byCategory).sort(
    (a, b) =>
      categoryOrder.indexOf(a as never) - categoryOrder.indexOf(b as never),
  );

  return (
    <div className="flex flex-col min-h-full">
      {/* Header */}
      <header className="sticky top-0 z-10 bg-zinc-950/80 backdrop-blur border-b border-zinc-800 px-4 py-4 md:px-6">
        <div className="flex items-center gap-3 max-w-3xl mx-auto">
          <Link
            href={`/dashboard/${projectId}`}
            className="text-zinc-400 hover:text-white transition-colors p-1 -ml-1"
          >
            <ArrowLeft className="h-5 w-5" />
          </Link>
          <div className="flex-1 min-w-0">
            <p className="text-xs text-zinc-500 truncate">{project.name}</p>
            <h1 className="text-sm font-semibold text-white">Job costing</h1>
          </div>
        </div>
      </header>

      <div className="flex-1 px-4 py-6 md:px-6 pb-2">
        <div className="max-w-3xl mx-auto space-y-6">
          {/* Grand total */}
          <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-5">
            <p className="text-xs text-zinc-500 uppercase tracking-wider mb-1">
              Total cost
            </p>
            <p className="text-4xl font-bold text-white tracking-tight">
              {formatGBP(grandTotal)}
            </p>
            <p className="text-xs text-zinc-600 mt-1">
              {items.length} {items.length === 1 ? "item" : "items"}
            </p>
          </div>

          {/* Category breakdown */}
          {sortedCategoryTotals.length > 0 && (
            <div className="space-y-2">
              <h2 className="text-xs font-semibold text-zinc-500 uppercase tracking-wider px-1">
                Breakdown
              </h2>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                {sortedCategoryTotals.map(({ category, total, count }) => {
                  const meta = getCostCategoryMeta(category);
                  const Icon = meta.icon;
                  const pct = grandTotal > 0 ? (total / grandTotal) * 100 : 0;

                  return (
                    <div
                      key={category}
                      className="bg-zinc-900 border border-zinc-800 rounded-xl p-3 space-y-2"
                    >
                      <div className="flex items-center gap-2">
                        <div className={cn("rounded-md p-1 shrink-0", meta.bg)}>
                          <Icon className={cn("h-3.5 w-3.5", meta.colour)} />
                        </div>
                        <span className="text-xs text-zinc-400 truncate">
                          {meta.label}
                        </span>
                      </div>
                      <p className="text-base font-bold text-white">
                        {formatGBP(total)}
                      </p>
                      <div className="space-y-1">
                        <div className="h-1 bg-zinc-800 rounded-full overflow-hidden">
                          <div
                            className={cn(
                              "h-full rounded-full transition-all",
                              meta.colour.replace("text-", "bg-"),
                            )}
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                        <p className="text-xs text-zinc-600">
                          {pct.toFixed(0)}% · {count}{" "}
                          {count === 1 ? "item" : "items"}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Items by category */}
          {items.length === 0 ? (
            <EmptyState />
          ) : (
            sortedCategories.map((cat) => {
              const catItems = byCategory[cat as never] ?? [];
              const meta = getCostCategoryMeta(cat as never);
              const Icon = meta.icon;

              return (
                <section key={cat} className="space-y-0">
                  <div className="flex items-center gap-2 mb-2">
                    <Icon className={cn("h-3.5 w-3.5", meta.colour)} />
                    <h2 className="text-xs font-semibold text-zinc-500 uppercase tracking-wider">
                      {meta.label}
                    </h2>
                  </div>
                  <div className="bg-zinc-900 border border-zinc-800 rounded-xl px-4">
                    {catItems.map((item) => (
                      <CostItemRow
                        key={item.id}
                        item={item}
                        projectId={projectId}
                      />
                    ))}
                  </div>
                </section>
              );
            })
          )}
        </div>
      </div>

      {/* Sticky add form */}
      <AddCostForm projectId={projectId} />
    </div>
  );
}

function EmptyState() {
  return (
    <div className="flex flex-col items-center justify-center py-16 text-center gap-4">
      <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-5">
        <Receipt className="h-8 w-8 text-zinc-600" />
      </div>
      <div className="space-y-1">
        <p className="text-white font-medium">No cost items yet</p>
        <p className="text-zinc-500 text-sm max-w-xs">
          Add labour, materials, plant, and other costs to track your project
          spend.
        </p>
      </div>
    </div>
  );
}
