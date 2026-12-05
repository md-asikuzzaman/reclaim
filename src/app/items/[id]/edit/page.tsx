import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { ItemEdit } from "@/components/items/item-edit";

export const instant = false;

type EditItemPageProps = {
  params: Promise<{ id: string }>;
};

export default async function EditItemPage({ params }: EditItemPageProps) {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");

  const { id } = await params;
  return <ItemEdit id={id} userId={session.user.id} />;
}
