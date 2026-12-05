"use client";

import Link from "next/link";
import { useSession } from "next-auth/react";
import { useLogout } from "@/hooks/use-auth";

export function SiteHeader() {
  const { data: session, status } = useSession();
  const logout = useLogout();

  return (
    <header className="border-b border-slate-200 bg-white">
      <nav
        aria-label="Main navigation"
        className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4 sm:px-8"
      >
        <Link className="text-xl font-bold tracking-tight text-slate-900" href="/">
          Re<span className="text-teal-800">Claim</span>
        </Link>
        <div className="flex items-center gap-5 text-sm font-medium text-slate-700">
          <Link className="hidden hover:text-teal-800 sm:inline" href="/items">
            Browse items
          </Link>
          {status === "authenticated" ? (
            <>
              {session.user?.role === "ADMIN" ? (
                <Link className="hidden hover:text-teal-800 sm:inline" href="/admin">
                  Admin
                </Link>
              ) : (
                <Link className="hidden hover:text-teal-800 sm:inline" href="/dashboard">
                  Dashboard
                </Link>
              )}
              <Link
                className="rounded-lg bg-teal-800 px-3 py-2 text-white transition hover:bg-teal-900"
                href="/items/new"
              >
                Post an item
              </Link>
              <button
                className="rounded-lg border border-slate-300 px-3 py-2 transition hover:border-slate-500 disabled:opacity-60"
                disabled={logout.isPending}
                onClick={() => logout.mutate()}
                type="button"
              >
                {logout.isPending ? "Signing out..." : "Sign out"}
              </button>
            </>
          ) : (
            <>
              <Link className="hover:text-teal-800" href="/login">Sign in</Link>
              <Link
                className="rounded-lg bg-teal-800 px-3 py-2 text-white transition hover:bg-teal-900"
                href="/register"
              >
                Join
              </Link>
            </>
          )}
        </div>
      </nav>
    </header>
  );
}
