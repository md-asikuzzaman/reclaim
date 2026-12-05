import Link from "next/link";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";

const links = [
  ["/dashboard", "Overview"],
  ["/dashboard/items", "My posts"],
  ["/dashboard/responses", "My responses"],
  ["/dashboard/profile", "Profile"],
] as const;

export function DashboardFrame({
  title,
  description,
  children,
}: {
  title: string;
  description: string;
  children: React.ReactNode;
}) {
  return (
    <>
      <SiteHeader />
      <main className="mx-auto w-full max-w-7xl flex-1 px-5 py-9 sm:px-8">
        <div>
          <p className="text-sm font-semibold text-teal-800">Student dashboard</p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-900">{title}</h1>
          <p className="mt-2 text-sm text-slate-600">{description}</p>
        </div>
        <nav aria-label="Dashboard navigation" className="mt-6 flex gap-2 overflow-x-auto border-b border-slate-200">
          {links.map(([href, label]) => (
            <Link
              className="shrink-0 border-b-2 border-transparent px-3 py-3 text-sm font-medium text-slate-600 transition hover:border-teal-700 hover:text-teal-900"
              href={href}
              key={href}
            >
              {label}
            </Link>
          ))}
        </nav>
        <div className="py-7">{children}</div>
      </main>
      <SiteFooter />
    </>
  );
}
