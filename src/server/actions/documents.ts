"use server";

import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";
import { generateObject } from "ai";
import { createAnthropic } from "@ai-sdk/anthropic";
import { z } from "zod";

const anthropic = createAnthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

const cppSchema = z.object({
  sections: z.array(
    z.object({
      id: z.string(),
      title: z.string(),
      content: z.string(),
    }),
  ),
});

export type CppContent = z.infer<typeof cppSchema>;

export async function generateCDMPlan(projectId: string) {
  const session = await auth();
  if (!session?.user?.organisationId) return { error: "Not authenticated" };

  const orgId = session.user.organisationId;

  // Fetch project + org name + diary H&S/instruction/delay entries
  const [project, org, diaryEntries] = await Promise.all([
    prisma.project.findFirst({
      where: { id: projectId, organisationId: orgId },
      select: {
        name: true,
        reference: true,
        clientName: true,
        siteAddress: true,
        startDate: true,
        endDate: true,
      },
    }),
    prisma.organisation.findUnique({
      where: { id: orgId },
      select: { name: true },
    }),
    prisma.siteDiaryEntry.findMany({
      where: {
        organisationId: orgId,
        siteDiary: { projectId },
        category: {
          in: [
            "HEALTH_AND_SAFETY",
            "INSTRUCTIONS_RECEIVED",
            "DELAYS",
            "VISITORS",
          ],
        },
      },
      orderBy: { createdAt: "asc" },
      select: {
        category: true,
        notes: true,
        aiEnhanced: true,
        createdAt: true,
      },
      take: 100,
    }),
  ]);

  if (!project || !org) return { error: "Project not found" };

  // Create document record (GENERATING)
  const doc = await prisma.generatedDocument.create({
    data: {
      organisationId: orgId,
      projectId,
      type: "CDM_CONSTRUCTION_PHASE_PLAN",
      status: "GENERATING",
    },
  });

  try {
    const entryLines = diaryEntries
      .map((e) => {
        const text = e.aiEnhanced ?? e.notes;
        const date = e.createdAt.toLocaleDateString("en-GB");
        return `[${e.category.replace(/_/g, " ")} – ${date}] ${text}`;
      })
      .join("\n");

    const startDateStr = project.startDate
      ? project.startDate.toLocaleDateString("en-GB", {
          day: "numeric",
          month: "long",
          year: "numeric",
        })
      : "Not specified";

    const { object } = await generateObject({
      model: anthropic(process.env.AI_MODEL ?? "claude-sonnet-4-20250514"),
      schema: cppSchema,
      system: `You are an expert in UK construction law and CDM 2015 (Construction Design and Management Regulations 2015).
You write concise, professional Construction Phase Plans for small-to-medium construction contractors.
Each section should be practical, specific to the project, and compliant with CDM 2015.
Write in clear British English. Be specific and actionable rather than generic.`,
      prompt: `Generate a Construction Phase Plan (CDM 2015) for the following project.

PROJECT DETAILS:
- Name: ${project.name}
- Reference: ${project.reference ?? "N/A"}
- Client: ${project.clientName ?? "Not specified"}
- Site address: ${project.siteAddress ?? "Not specified"}
- Start date: ${startDateStr}
- Principal contractor: ${org.name}

SITE DIARY RECORDS (H&S, instructions, delays, visitors):
${entryLines || "No diary records captured yet."}

Generate exactly these 6 sections as a JSON object with a "sections" array:
1. id: "description" — Description of the Project
2. id: "management" — Management of the Work (roles, communication, coordination)
3. id: "risks" — Arrangements for Controlling Significant Site Risks (based on diary H&S entries and typical risks for this type of work)
4. id: "welfare" — Welfare Arrangements (toilets, washing, rest, first aid)
5. id: "emergency" — Emergency Procedures and Contacts
6. id: "environment" — Environmental Management (waste, noise, dust, contamination)

Each section title should start with its number (e.g. "1. Description of the Project").
Each section content should be 150–250 words, in prose paragraphs.`,
    });

    await prisma.generatedDocument.update({
      where: { id: doc.id },
      data: { status: "READY", content: object },
    });
  } catch (err) {
    await prisma.generatedDocument.update({
      where: { id: doc.id },
      data: { status: "FAILED" },
    });
    console.error("CDM generation failed:", err);
    return { error: "Generation failed. Please try again." };
  }

  revalidatePath(`/dashboard/${projectId}/documents`);
  return { success: true, documentId: doc.id };
}

export async function deleteDocument(documentId: string) {
  const session = await auth();
  if (!session?.user?.organisationId) return { error: "Not authenticated" };

  await prisma.generatedDocument.deleteMany({
    where: { id: documentId, organisationId: session.user.organisationId },
  });

  return { success: true };
}
