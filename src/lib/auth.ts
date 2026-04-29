import NextAuth from "next-auth";
import { PrismaAdapter } from "@auth/prisma-adapter";
import Google from "next-auth/providers/google";
import Resend from "next-auth/providers/resend";
import { prisma } from "@/lib/prisma";

export const { handlers, auth, signIn, signOut } = NextAuth({
  adapter: PrismaAdapter(prisma),
  providers: [
    Google({
      clientId: process.env.GOOGLE_CLIENT_ID!,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
    }),
    Resend({
      apiKey: process.env.RESEND_API_KEY!,
      from: process.env.EMAIL_FROM!,
    }),
  ],
  callbacks: {
    async session({ session, user }) {
      // Attach the user's active organisation to the session
      const membership = await prisma.organisationMember.findFirst({
        where: { userId: user.id },
        include: { organisation: true },
        orderBy: { createdAt: "asc" },
      });

      return {
        ...session,
        user: {
          ...session.user,
          id: user.id,
          organisationId: membership?.organisationId ?? null,
          organisationSlug: membership?.organisation.slug ?? null,
          role: membership?.role ?? null,
        },
      };
    },
  },
  pages: {
    signIn: "/auth/sign-in",
    error: "/auth/error",
  },
  debug: process.env.NODE_ENV === "development",
});
