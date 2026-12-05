"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { AdminFrame } from "@/components/admin/admin-frame";
import { useAdminOverview } from "@/hooks/use-admin";
import { Button } from "@/components/ui/button";

export function AdminOverview() {
  const { data, isPending, isError } = useAdminOverview();

  return (
    <AdminFrame title="Overview">
      {isPending ? (
        <p aria-live="polite" className="py-16 text-center text-slate-500">Loading statistics...</p>
      ) : isError ? (
        <p role="alert" className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-800">Statistics could not be loaded.</p>
      ) : (
        <div className="space-y-8">
          <section aria-label="User statistics" className="grid gap-4 sm:grid-cols-3">
            {[
              ["Total users", data.users.total],
              ["Active accounts", data.users.active],
              ["Inactive accounts", data.users.inactive],
            ].map(([label, count]) => (
              <Card className="shadow-none" key={label}>
                <CardHeader className="pb-0"><CardTitle className="text-sm text-slate-500">{label}</CardTitle></CardHeader>
                <CardContent><p className="text-2xl font-semibold tracking-tight text-slate-900">{count}</p></CardContent>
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
              <Card className="shadow-none" key={label}>
                <CardHeader className="pb-0"><CardTitle className="text-sm text-slate-500">{label}</CardTitle></CardHeader>
                <CardContent><p className="text-2xl font-semibold tracking-tight text-slate-900">{count}</p></CardContent>
              </Card>
            ))}
          </section>
          <div className="flex flex-wrap gap-2">
            <Button nativeButton={false} render={<Link href="/admin/users" />} variant="outline">Manage users <ArrowRight aria-hidden="true" /></Button>
            <Button nativeButton={false} render={<Link href="/admin/items" />} variant="outline">Review item posts <ArrowRight aria-hidden="true" /></Button>
          </div>
        </div>
      )}
    </AdminFrame>
  );
}
