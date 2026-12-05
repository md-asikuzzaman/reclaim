import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { MyResponses } from "@/components/dashboard/my-responses";

export const instant = false;

export default async function DashboardResponsesPage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");
  if (session.user.role === "ADMIN") redirect("/admin");

  return <MyResponses />;
}
