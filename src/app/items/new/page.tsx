import Link from "next/link";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { ItemForm } from "@/components/items/item-form";

export const instant = false;

export default async function NewItemPage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/login?callbackUrl=%2Fitems%2Fnew");

  return (
    <main className="mx-auto w-full max-w-3xl flex-1 px-5 py-10 sm:px-8">
      <Link className="text-sm font-medium text-teal-800 hover:underline" href="/items">
        ← All items
      </Link>
      <h1 className="mt-4 text-3xl font-bold tracking-tight text-slate-900">
        Create an item post
      </h1>
      <p className="mt-2 text-sm text-slate-600">
        Share useful details so the right person can recognize the item.
      </p>
      <section className="mt-7 rounded-2xl border border-slate-200 bg-white p-5 sm:p-8">
        <ItemForm />
      </section>
    </main>
  );
}
