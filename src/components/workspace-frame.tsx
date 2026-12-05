"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import {
  ArrowUpRight,
  LayoutDashboard,
  LogOut,
  Menu,
  PackageSearch,
  Plus,
  Users,
  UserRound,
  type LucideIcon,
} from "lucide-react";
import { useSession } from "next-auth/react";
import { useLogout } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

type WorkspaceMode = "user" | "admin";

type WorkspaceLink = {
  href: string;
  label: string;
  icon: LucideIcon;
};

const workspaceLinks: Record<WorkspaceMode, WorkspaceLink[]> = {
  user: [
    { href: "/dashboard", label: "Overview", icon: LayoutDashboard },
    { href: "/dashboard/items", label: "My posts", icon: PackageSearch },
    { href: "/dashboard/responses", label: "My responses", icon: Users },
    { href: "/dashboard/profile", label: "Profile", icon: UserRound },
  ],
  admin: [
    { href: "/admin", label: "Overview", icon: LayoutDashboard },
    { href: "/admin/users", label: "Users", icon: Users },
    { href: "/admin/items", label: "Item posts", icon: PackageSearch },
  ],
};

function isCurrentPath(pathname: string, href: string) {
  return href === "/dashboard" || href === "/admin"
    ? pathname === href
    : pathname === href || pathname.startsWith(`${href}/`);
}

function WorkspaceNavigation({
  mode,
  pathname,
  onNavigate,
}: {
  mode: WorkspaceMode;
  pathname: string;
  onNavigate?: () => void;
}) {
  const links = workspaceLinks[mode];

  return (
    <nav aria-label={`${mode === "admin" ? "Admin" : "User"} navigation`} className="space-y-1 pt-5">
      {links.map(({ href, label, icon: Icon }) => {
        const active = isCurrentPath(pathname, href);
        return (
          <Link
            aria-current={active ? "page" : undefined}
            className={`flex h-10 items-center gap-3 rounded-lg px-3 text-sm font-medium transition ${
              active
                ? "bg-teal-800 text-white shadow-sm ring-1 ring-teal-900/10"
                : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
            }`}
            href={href}
            key={href}
            onClick={onNavigate}
          >
            <Icon aria-hidden="true" className={active ? "size-4 text-white" : "size-4 text-slate-400"} />
            {label}
          </Link>
        );
      })}
      {mode === "user" && (
        <>
          <p className="px-3 pb-2 pt-7 text-[11px] font-semibold uppercase tracking-[0.12em] text-slate-400">
            Quick actions
          </p>
          <Link
            className="flex h-10 items-center gap-3 rounded-lg px-3 text-sm font-medium text-slate-600 transition hover:bg-slate-100 hover:text-slate-900"
            href="/items/new"
            onClick={onNavigate}
          >
            <Plus aria-hidden="true" className="size-4 text-slate-400" />
            Create an item post
          </Link>
        </>
      )}
    </nav>
  );
}

export function WorkspaceFrame({
  mode,
  title,
  children,
}: {
  mode: WorkspaceMode;
  title: string;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const { data: session } = useSession();
  const logout = useLogout();
  const workspaceName = mode === "admin" ? "Admin console" : "Campus account";

  return (
    <div className="min-h-screen bg-slate-50 lg:grid lg:grid-cols-[15rem_minmax(0,1fr)]">
      <aside className="sticky top-0 hidden h-dvh flex-col border-r border-slate-200 bg-white px-4 lg:flex">
        <Link aria-label="ReClaim home" className="flex h-16 items-center gap-3 border-b border-slate-100 px-2" href="/">
          <span className="flex size-9 items-center justify-center rounded-lg bg-teal-800 text-white">
            <PackageSearch aria-hidden="true" className="size-[18px]" />
          </span>
          <span className="text-[17px] font-semibold tracking-tight text-slate-900">ReClaim</span>
        </Link>
        <div className="flex items-center gap-2 px-3 pt-5 text-xs font-medium text-slate-500">
          <span className="size-2 rounded-full bg-teal-600" />
          {workspaceName}
        </div>
        <WorkspaceNavigation mode={mode} pathname={pathname} />
        <div className="mt-auto border-t border-slate-100 py-4">
          <Link className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-slate-600 transition hover:bg-slate-100 hover:text-slate-900" href="/items">
            Browse campus posts
            <ArrowUpRight aria-hidden="true" className="ml-auto size-4 text-slate-400" />
          </Link>
        </div>
      </aside>

      <div className="flex min-h-screen min-w-0 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-slate-200 bg-white/95 px-4 backdrop-blur sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <Dialog onOpenChange={setMobileOpen} open={mobileOpen}>
              <DialogTrigger
                render={
                  <Button aria-label="Open navigation menu" className="lg:hidden" size="icon" variant="ghost" />
                }
              >
                <Menu aria-hidden="true" />
              </DialogTrigger>
              <DialogContent
                className="!fixed !inset-y-0 !left-0 !top-0 !h-dvh !w-[min(20rem,85vw)] !max-w-none !translate-x-0 !translate-y-0 !rounded-none !border-r !p-0 !shadow-xl"
                showCloseButton
              >
                <div className="border-b border-slate-100 px-5 py-5">
                  <DialogTitle className="text-lg font-semibold">ReClaim</DialogTitle>
                  <DialogDescription className="mt-1 text-xs">{workspaceName}</DialogDescription>
                </div>
                <div className="px-3">
                  <WorkspaceNavigation
                    mode={mode}
                    onNavigate={() => setMobileOpen(false)}
                    pathname={pathname}
                  />
                </div>
              </DialogContent>
            </Dialog>
            <Link className="text-sm font-semibold tracking-tight text-slate-900 lg:hidden" href="/">
              ReClaim
            </Link>
          </div>
          <div className="flex items-center gap-2 sm:gap-4">
            <span className="hidden max-w-36 truncate text-sm text-slate-600 md:block">
              {session?.user?.name ?? (mode === "admin" ? "Administrator" : "Account")}
            </span>
            <Button
              aria-label={logout.isPending ? "Signing out" : "Sign out"}
              className="gap-2 border-red-200 bg-red-50 text-red-700 hover:border-red-300 hover:bg-red-100 hover:text-red-800"
              disabled={logout.isPending}
              onClick={() => logout.mutate()}
              size="sm"
              variant="outline"
            >
              <LogOut aria-hidden="true" className="size-3.5" />
              <span className="hidden sm:inline">{logout.isPending ? "Signing out" : "Sign out"}</span>
            </Button>
          </div>
        </header>

        <main className="mx-auto w-full max-w-[1440px] flex-1 px-4 pb-6 pt-6 sm:px-6 sm:pb-8 sm:pt-8 lg:px-10 lg:pt-10">
          <div className="mb-5 border-b border-slate-200 pb-4">
            <p className="mb-1.5 text-[11px] font-semibold uppercase tracking-[0.12em] text-teal-800">
              {mode === "admin" ? "Administration" : "Student dashboard"}
            </p>
            <h1 className="text-2xl font-semibold tracking-tight text-slate-900">{title}</h1>
          </div>
          {children}
        </main>
      </div>
    </div>
  );
}
