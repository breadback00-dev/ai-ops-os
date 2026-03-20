"use server";

import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { generateText } from "ai";
import { createAnthropic } from "@ai-sdk/anthropic";
import { revalidatePath } from "next/cache";

const anthropic = createAnthropic({
  apiKey: process.env.ANTHROPIC_API_KEY!,
});

export async function enhanceEntry(
  entryId: string,
  projectId: string,
  date: string,
) {
  const session = await auth();
  if (!session?.user?.organisationId) return { error: "Not authenticated" };

  const entry = await prisma.siteDiaryEntry.findFirst({
    where: { id: entryId, organisationId: session.user.organisationId },
    include: {
      siteDiary: {
        include: { project: { select: { name: true, siteAddress: true } } },
      },
    },
  });

  if (!entry) return { error: "Entry not found" };
  if (entry.aiEnhanced) return { aiEnhanced: entry.aiEnhanced }; // already done

  const categoryLabel: Record<string, string> = {
    WORK_CARRIED_OUT: "work carried out",
    PLANT_AND_EQUIPMENT: "plant and equipment",
    DELIVERIES: "deliveries",
    HEALTH_AND_SAFETY: "health and safety",
    VISITORS: "site visitors",
    DELAYS: "delays and instructions",
    INSTRUCTIONS_RECEIVED: "instructions received",
    OTHER: "general notes",
  };

  const { text } = await generateText({
    model: anthropic(process.env.AI_MODEL ?? "claude-opus-4-6"),
    system: `You are a UK construction site diary assistant. Your job is to expand brief site notes into professional, accurate site diary entries.

Rules:
- Write in third person past tense ("Operatives carried out...", "Materials were delivered...")
- Be specific and factual — do not invent details not present in the notes
- Use UK construction terminology
- Keep it concise: 1–3 sentences maximum
- Do not add disclaimers or explanations`,
    prompt: `Category: ${categoryLabel[entry.category] ?? entry.category}
Project: ${entry.siteDiary.project.name}${entry.siteDiary.project.siteAddress ? `, ${entry.siteDiary.project.siteAddress}` : ""}

Raw site notes: "${entry.notes}"

Write a professional diary entry for these notes:`,
  });

  await prisma.siteDiaryEntry.update({
    where: { id: entryId },
    data: { aiEnhanced: text.trim() },
  });

  revalidatePath(`/dashboard/${projectId}/diary/${date}`);
  return { aiEnhanced: text.trim() };
}
