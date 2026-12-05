import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { DashboardOverview } from "@/components/dashboard/dashboard-overview";

export const instant = false;

export default async function DashboardPage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");
  if (session.user.role === "ADMIN") redirect("/admin");

  return <DashboardOverview name={session.user.name ?? "there"} />;
}
