import type { MemberRole } from "@prisma/client";
import "next-auth";

declare module "next-auth" {
  interface Session {
    user: {
      id: string;
      name?: string | null;
      email?: string | null;
      image?: string | null;
      organisationId: string | null;
      organisationSlug: string | null;
      role: MemberRole | null;
    };
  }
}
