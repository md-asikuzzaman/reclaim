import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { AdminItems } from "@/components/admin/admin-items";

export const instant = false;

export default async function AdminItemsPage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");
  if (session.user.role !== "ADMIN") redirect("/dashboard");

  return <AdminItems />;
}
