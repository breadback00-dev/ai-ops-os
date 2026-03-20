import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { EditableField } from "@/components/settings/editable-field";
import { WorkersSection } from "@/components/settings/workers-section";
import { SignOutButton } from "@/components/settings/sign-out-button";
import {
  updateOrganisationName,
  updateProfileName,
} from "@/server/actions/settings";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Building2, Users, UserCircle, HardHat } from "lucide-react";

function Section({
  icon: Icon,
  title,
  children,
}: {
  icon: React.ElementType;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section className="space-y-4">
      <div className="flex items-center gap-2">
        <Icon className="h-4 w-4 text-amber-500" />
        <h2 className="text-sm font-semibold text-zinc-300">{title}</h2>
      </div>
      <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-4 space-y-4">
        {children}
      </div>
    </section>
  );
}

const roleLabel: Record<string, string> = {
  OWNER: "Owner",
  ADMIN: "Admin",
  MEMBER: "Member",
};

const roleBadgeClass: Record<string, string> = {
  OWNER: "bg-amber-500/10 text-amber-400 border-amber-500/20",
  ADMIN: "bg-blue-500/10 text-blue-400 border-blue-500/20",
  MEMBER: "bg-zinc-500/10 text-zinc-400 border-zinc-700",
};

export default async function SettingsPage() {
  const session = await auth();

  const [org, workers, members] = await Promise.all([
    prisma.organisation.findUnique({
      where: { id: session!.user.organisationId! },
      select: { id: true, name: true, slug: true },
    }),
    prisma.worker.findMany({
      where: { organisationId: session!.user.organisationId! },
      orderBy: { createdAt: "asc" },
      select: { id: true, name: true, role: true },
    }),
    prisma.organisationMember.findMany({
      where: { organisationId: session!.user.organisationId! },
      include: {
        user: { select: { id: true, name: true, email: true, image: true } },
      },
      orderBy: { createdAt: "asc" },
    }),
  ]);

  const isOwnerOrAdmin =
    session!.user.role === "OWNER" || session!.user.role === "ADMIN";

  return (
    <div className="flex flex-col min-h-full">
      <header className="sticky top-0 z-10 bg-zinc-950/80 backdrop-blur border-b border-zinc-800 px-4 py-4 md:px-6">
        <div className="max-w-xl mx-auto">
          <h1 className="text-lg font-semibold text-white">Settings</h1>
        </div>
      </header>

      <div className="flex-1 px-4 py-6 md:px-6">
        <div className="max-w-xl mx-auto space-y-8">
          {/* ── Profile ────────────────────────────────────────────── */}
          <Section icon={UserCircle} title="Your profile">
            <div className="flex items-center gap-3">
              <Avatar className="h-10 w-10 shrink-0">
                <AvatarImage src={session!.user.image ?? undefined} />
                <AvatarFallback className="bg-zinc-800 text-zinc-400 text-sm">
                  {session!.user.name?.charAt(0).toUpperCase() ?? "?"}
                </AvatarFallback>
              </Avatar>
              <div className="flex-1 min-w-0">
                <EditableField
                  label="Display name"
                  value={session!.user.name ?? ""}
                  action={updateProfileName}
                  placeholder="Your name"
                />
              </div>
            </div>
            <Separator className="bg-zinc-800" />
            <div className="space-y-1">
              <p className="text-xs text-zinc-500">Email</p>
              <p className="text-sm text-zinc-400">{session!.user.email}</p>
            </div>
            <Separator className="bg-zinc-800" />
            <SignOutButton />
          </Section>

          {/* ── Company ────────────────────────────────────────────── */}
          {org && (
            <Section icon={Building2} title="Company">
              <EditableField
                label="Company name"
                value={org.name}
                action={updateOrganisationName}
                placeholder="Company name"
                disabled={!isOwnerOrAdmin}
              />
              <Separator className="bg-zinc-800" />
              <div className="space-y-1">
                <p className="text-xs text-zinc-500">URL slug</p>
                <p className="text-sm text-zinc-400 font-mono">{org.slug}</p>
              </div>
            </Section>
          )}

          {/* ── Team members ───────────────────────────────────────── */}
          <Section icon={Users} title="Team">
            <ul className="space-y-3">
              {members.map((m) => {
                const initials = m.user.name
                  ? m.user.name
                      .split(" ")
                      .map((n) => n[0])
                      .join("")
                      .toUpperCase()
                      .slice(0, 2)
                  : (m.user.email?.charAt(0).toUpperCase() ?? "?");

                return (
                  <li key={m.id} className="flex items-center gap-3">
                    <Avatar className="h-8 w-8 shrink-0">
                      <AvatarImage src={m.user.image ?? undefined} />
                      <AvatarFallback className="bg-zinc-800 text-zinc-400 text-xs">
                        {initials}
                      </AvatarFallback>
                    </Avatar>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm text-zinc-200 truncate">
                        {m.user.name ?? m.user.email}
                      </p>
                      {m.user.name && (
                        <p className="text-xs text-zinc-500 truncate">
                          {m.user.email}
                        </p>
                      )}
                    </div>
                    <Badge
                      variant="outline"
                      className={`shrink-0 text-xs ${roleBadgeClass[m.role] ?? ""}`}
                    >
                      {roleLabel[m.role] ?? m.role}
                    </Badge>
                  </li>
                );
              })}
            </ul>
            <Separator className="bg-zinc-800" />
            <p className="text-xs text-zinc-600">
              To invite someone, share your sign-in link — they'll be added to
              your company on first sign-in.{" "}
              <span className="text-zinc-500">
                Full invite flow coming soon.
              </span>
            </p>
          </Section>

          {/* ── Site workers ───────────────────────────────────────── */}
          <Section icon={HardHat} title="Site workers">
            <p className="text-xs text-zinc-500 -mt-1">
              Workers can be tagged in site diary entries. These are your
              on-site operatives — separate from your app account users.
            </p>
            <WorkersSection initialWorkers={workers} />
          </Section>
        </div>
      </div>
    </div>
  );
}
