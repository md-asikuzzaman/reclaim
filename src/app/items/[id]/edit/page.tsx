import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { auth } from "@/auth";
import { ItemForm } from "@/components/items/item-form";
import { getPublicItem } from "@/services/item.service";

export const instant = false;

type EditItemPageProps = {
  params: Promise<{ id: string }>;
};

export default async function EditItemPage({ params }: EditItemPageProps) {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");

  const { id } = await params;
  const item = await getPublicItem(id);
  if (!item) notFound();
  if (item.postedBy.id !== session.user.id) redirect(`/items/${id}`);

  return (
    <main className="mx-auto w-full max-w-3xl flex-1 px-5 py-10 sm:px-8">
      <Link className="text-sm font-medium text-teal-800 hover:underline" href={`/items/${item.id}`}>
        ← Back to item
      </Link>
      <h1 className="mt-4 text-3xl font-bold tracking-tight text-slate-900">
        Edit your item post
      </h1>
      <section className="mt-7 rounded-2xl border border-slate-200 bg-white p-5 sm:p-8">
        <ItemForm item={item} />
      </section>
    </main>
  );
}
