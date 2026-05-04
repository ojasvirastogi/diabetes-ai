"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Bot, LayoutDashboard, Loader2, ShieldCheck } from "lucide-react";
import { useProject } from "@/lib/hooks/use-project";
import { useSession, useSetSession } from "@/lib/hooks/use-session";

export function ProjectNav({ projectSlug }: { projectSlug: string }) {
  const pathname = usePathname();
  const session = useSession();
  const setSession = useSetSession();
  const project = useProject(projectSlug);

  const links = [
    { href: `/projects/${projectSlug}/chat`, label: "Chat", icon: Bot },
    { href: `/projects/${projectSlug}/admin`, label: "Admin", icon: LayoutDashboard }
  ];

  return (
    <header className="border-b border-ink/10 bg-cloud/90 backdrop-blur">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-coral">
            Debales AI
          </p>
          <h1 className="text-xl font-semibold text-ink">
            {project.data?.project.name ?? "Project workspace"}
          </h1>
        </div>

        <nav className="flex items-center gap-2" aria-label="Project navigation">
          {links.map((link) => {
            const Icon = link.icon;
            const active = pathname === link.href;
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`focus-ring inline-flex h-10 items-center gap-2 rounded-md px-3 text-sm font-medium ${
                  active
                    ? "bg-ink text-white"
                    : "bg-white text-ink shadow-sm ring-1 ring-ink/10 hover:bg-gold/10"
                }`}
              >
                <Icon className="h-4 w-4" />
                {link.label}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-2">
          <div className="hidden items-center gap-1 rounded-md bg-white px-3 py-2 text-sm text-ink ring-1 ring-ink/10 sm:flex">
            <ShieldCheck className="h-4 w-4 text-moss" />
            {project.data?.role ?? "role"}
          </div>
          {session.isLoading ? (
            <Loader2 className="h-5 w-5 animate-spin text-moss" />
          ) : (
            <select
              className="focus-ring h-10 rounded-md border border-ink/10 bg-white px-3 text-sm"
              value={session.data?.currentUser.id ?? ""}
              onChange={(event) => setSession.mutate(event.target.value)}
              aria-label="Demo user"
            >
              {session.data?.users.map((user) => (
                <option key={user.id} value={user.id}>
                  {user.name}
                </option>
              ))}
            </select>
          )}
        </div>
      </div>
    </header>
  );
}
