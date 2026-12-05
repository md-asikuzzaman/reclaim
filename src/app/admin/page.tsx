import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { AdminOverview } from "@/components/admin/admin-overview";

export const instant = false;

export default async function AdminPage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");
  if (session.user.role !== "ADMIN") redirect("/dashboard");

  return <AdminOverview />;
}
