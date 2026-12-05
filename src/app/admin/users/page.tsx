import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { AdminUsers } from "@/components/admin/admin-users";

export const instant = false;

export default async function AdminUsersPage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");
  if (session.user.role !== "ADMIN") redirect("/dashboard");

  return <AdminUsers />;
}
