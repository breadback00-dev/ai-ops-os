"use server";

import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

function toSlug(name: string) {
  return name
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

export async function createOrganisation({ name }: { name: string }) {
  const session = await auth();
  if (!session?.user?.id) return { error: "Not authenticated" };

  const trimmed = name.trim();
  if (trimmed.length < 2)
    return { error: "Company name must be at least 2 characters" };

  const baseSlug = toSlug(trimmed);
  if (!baseSlug) return { error: "Invalid company name" };

  // Ensure slug uniqueness
  let slug = baseSlug;
  let attempt = 1;
  while (await prisma.organisation.findUnique({ where: { slug } })) {
    slug = `${baseSlug}-${attempt++}`;
  }

  const org = await prisma.organisation.create({
    data: {
      name: trimmed,
      slug,
      members: {
        create: {
          userId: session.user.id,
          role: "OWNER",
        },
      },
    },
  });

  return { organisationId: org.id };
}
