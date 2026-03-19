import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { Sidebar } from "@/components/nav/sidebar";
import { BottomNav } from "@/components/nav/bottom-nav";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const session = await auth();

  if (!session) redirect("/auth/sign-in");

  // First-time user with no org — send to onboarding
  if (!session.user.organisationId) redirect("/onboarding");

  return (
    <div className="flex min-h-screen bg-zinc-950">
      <Sidebar />
      <main className="flex-1 flex flex-col pb-16 md:pb-0">
        {children}
      </main>
      <BottomNav />
    </div>
  );
}
