import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { AdminUserDetail } from "@/components/admin/admin-user-detail";

export const instant = false;

type AdminUserPageProps = {
  params: Promise<{ id: string }>;
};

export default async function AdminUserPage({ params }: AdminUserPageProps) {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");
  if (session.user.role !== "ADMIN") redirect("/dashboard");

  const { id } = await params;
  return <AdminUserDetail id={id} />;
}
