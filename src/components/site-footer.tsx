import Link from "next/link";

export function SiteFooter() {
  return (
    <footer className="border-t border-slate-200 bg-white">
      <div className="mx-auto flex max-w-7xl flex-col gap-3 px-4 py-5 text-xs text-slate-500 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
        <p>ReClaim | Campus lost &amp; found</p>
        <div className="flex gap-5">
          <Link className="hover:text-teal-800" href="/items">Browse items</Link>
          <Link className="hover:text-teal-800" href="/register">Create an account</Link>
        </div>
      </div>
    </footer>
  );
}
