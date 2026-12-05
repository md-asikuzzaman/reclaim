"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { LogOut, Menu, PackageSearch, Plus } from "lucide-react";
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

export function SiteHeader() {
  const { data: session, status } = useSession();
  const logout = useLogout();
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const isAuthenticated = status === "authenticated";
  const canCreateItem = isAuthenticated && session?.user?.role !== "ADMIN";
  const workspaceHref = session?.user?.role === "ADMIN" ? "/admin" : "/dashboard";
  const workspaceLabel = session?.user?.role === "ADMIN" ? "Admin" : "Dashboard";

  function navigationLink(href: string, label: string, mobile = false) {
    const active = pathname === href || (href !== "/" && pathname.startsWith(`${href}/`));
    return (
      <Link
        aria-current={active ? "page" : undefined}
        className={`${
          mobile
            ? "flex h-11 items-center rounded-lg px-3 text-sm font-medium"
            : "inline-flex h-9 items-center rounded-md px-3 text-sm font-medium"
        } transition ${
          active
            ? "bg-teal-50 text-teal-900"
            : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
        }`}
        href={href}
        onClick={mobile ? () => setMobileOpen(false) : undefined}
      >
        {label}
      </Link>
    );
  }

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur">
      <nav
        aria-label="Main navigation"
        className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8"
      >
        <div className="flex items-center gap-8">
          <Link aria-label="ReClaim home" className="flex shrink-0 items-center gap-2.5" href="/">
            <span className="flex size-9 items-center justify-center rounded-lg bg-teal-800 text-white">
              <PackageSearch aria-hidden="true" className="size-[18px]" />
            </span>
            <span className="text-[17px] font-semibold tracking-tight text-slate-900">
              ReClaim
            </span>
          </Link>
          <div className="hidden items-center gap-1 md:flex">
            {navigationLink("/items", "Browse items")}
            {isAuthenticated && navigationLink(workspaceHref, workspaceLabel)}
          </div>
        </div>

        <div className="hidden items-center gap-2 md:flex">
          {isAuthenticated ? (
            <>
              {canCreateItem && (
                <Button nativeButton={false} render={<Link href="/items/new" />} size="sm">
                  <Plus aria-hidden="true" />
                  Post an item
                </Button>
              )}
              <Button
                className="border-red-200 bg-red-50 text-red-700 hover:border-red-300 hover:bg-red-100 hover:text-red-800"
                disabled={logout.isPending}
                onClick={() => logout.mutate()}
                size="sm"
                variant="outline"
              >
                <LogOut aria-hidden="true" className="size-3.5" />
                {logout.isPending ? "Signing out" : "Sign out"}
              </Button>
            </>
          ) : (
            <>
              {navigationLink("/login", "Sign in")}
              <Button nativeButton={false} render={<Link href="/register" />} size="sm">
                Create account
              </Button>
            </>
          )}
        </div>

        <div className="flex items-center gap-2 md:hidden">
          {canCreateItem && (
            <Button
              aria-label="Post an item"
              nativeButton={false}
              render={<Link href="/items/new" />}
              size="icon"
              title="Post an item"
            >
              <Plus aria-hidden="true" />
            </Button>
          )}
          <Dialog onOpenChange={setMobileOpen} open={mobileOpen}>
            <DialogTrigger
              render={<Button aria-label="Open navigation menu" size="icon" variant="outline" />}
            >
              <Menu aria-hidden="true" />
            </DialogTrigger>
            <DialogContent
              className="!fixed !inset-y-0 !right-0 !left-auto !top-0 !h-dvh !w-[min(20rem,88vw)] !max-w-none !translate-x-0 !translate-y-0 !rounded-none !border-l !p-0 !shadow-xl"
              showCloseButton
            >
              <div className="border-b border-slate-100 px-5 py-5">
                <DialogTitle className="text-lg font-semibold">ReClaim</DialogTitle>
                <DialogDescription className="mt-1 text-xs">
                  Campus lost &amp; found
                </DialogDescription>
              </div>
              <nav aria-label="Mobile navigation" className="space-y-1 px-3 py-4">
                {navigationLink("/items", "Browse items", true)}
                {isAuthenticated && navigationLink(workspaceHref, workspaceLabel, true)}
                {!isAuthenticated && (
                  <>
                    {navigationLink("/login", "Sign in", true)}
                    {navigationLink("/register", "Create account", true)}
                  </>
                )}
                {canCreateItem && (
                  <>
                    <Link
                      className="flex h-11 items-center rounded-lg px-3 text-sm font-medium text-slate-600 transition hover:bg-slate-100 hover:text-slate-900"
                      href="/items/new"
                      onClick={() => setMobileOpen(false)}
                    >
                      Post an item
                    </Link>
                    <Button
                      className="mt-3 w-full justify-start border-red-200 bg-red-50 text-red-700 hover:border-red-300 hover:bg-red-100 hover:text-red-800"
                      disabled={logout.isPending}
                      onClick={() => logout.mutate()}
                      variant="outline"
                    >
                      <LogOut aria-hidden="true" className="size-3.5" />
                      {logout.isPending ? "Signing out" : "Sign out"}
                    </Button>
                  </>
                )}
              </nav>
            </DialogContent>
          </Dialog>
        </div>
      </nav>
    </header>
  );
}
