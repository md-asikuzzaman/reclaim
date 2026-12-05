import Link from "next/link";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { ItemForm } from "@/components/items/item-form";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";

export const instant = false;

export default async function NewItemPage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/login?callbackUrl=%2Fitems%2Fnew");
  if (session.user.role === "ADMIN") redirect("/admin");

  return (
    <>
      <SiteHeader />
      <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-8 sm:px-6 sm:py-10">
        <Link
          className="text-sm font-medium text-teal-800 hover:underline"
          href="/items"
        >
          All items
        </Link>
        <h1 className="mt-4 text-2xl font-semibold tracking-tight text-slate-900 sm:text-3xl">
          Create an item post
        </h1>
        <p className="mt-1.5 text-sm text-slate-600">
          Share clear details so someone can recognize the item.
        </p>
        <section className="mt-6 rounded-xl border border-slate-200 bg-white p-4 sm:p-6">
          <ItemForm />
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
