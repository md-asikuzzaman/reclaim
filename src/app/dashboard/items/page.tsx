import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { MyItems } from "@/components/dashboard/my-items";

export const instant = false;

export default async function DashboardItemsPage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");
  if (session.user.role === "ADMIN") redirect("/admin");

  return <MyItems />;
}
