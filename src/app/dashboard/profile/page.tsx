import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { ProfileForm } from "@/components/dashboard/profile-form";

export const instant = false;

export default async function DashboardProfilePage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");
  if (session.user.role === "ADMIN") redirect("/admin");

  return <ProfileForm />;
}
