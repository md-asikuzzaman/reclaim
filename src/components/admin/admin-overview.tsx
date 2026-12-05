"use client";

import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { AdminFrame } from "@/components/admin/admin-frame";
import { useAdminOverview } from "@/hooks/use-admin";

export function AdminOverview() {
  const { data, isPending, isError } = useAdminOverview();

  return (
    <AdminFrame description="Live database statistics for ReClaim." title="Overview">
      {isPending ? (
        <p aria-live="polite" className="py-16 text-center text-slate-500">Loading statistics...</p>
      ) : isError ? (
        <p role="alert" className="rounded-lg bg-red-50 p-4 text-sm text-red-800">Statistics could not be loaded.</p>
      ) : (
        <div className="space-y-8">
          <section aria-label="User statistics" className="grid gap-4 sm:grid-cols-3">
            {[
              ["Total users", data.users.total],
              ["Active accounts", data.users.active],
              ["Inactive accounts", data.users.inactive],
            ].map(([label, count]) => (
              <Card key={label}>
                <CardHeader><CardTitle className="text-sm text-slate-500">{label}</CardTitle></CardHeader>
                <CardContent><p className="text-3xl font-bold text-slate-900">{count}</p></CardContent>
              </Card>
            ))}
          </section>
          <section aria-label="Item statistics" className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {[
              ["Total items", data.items.total],
              ["Lost", data.items.lost],
              ["Found", data.items.found],
              ["Open", data.items.open],
              ["Resolved", data.items.resolved],
            ].map(([label, count]) => (
              <Card key={label}>
                <CardHeader><CardTitle className="text-sm text-slate-500">{label}</CardTitle></CardHeader>
                <CardContent><p className="text-3xl font-bold text-slate-900">{count}</p></CardContent>
              </Card>
            ))}
          </section>
          <div className="flex flex-wrap gap-3">
            <Link className="rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-800 hover:border-teal-800 hover:text-teal-900" href="/admin/users">Manage users</Link>
            <Link className="rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-800 hover:border-teal-800 hover:text-teal-900" href="/admin/items">Review item posts</Link>
          </div>
        </div>
      )}
    </AdminFrame>
  );
}
