import Link from "next/link";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { RegisterForm } from "@/components/auth/register-form";

export const instant = false;

export default async function RegisterPage() {
  const session = await auth();
  if (session?.user?.id) redirect("/");

  return (
    <main className="flex flex-1 items-center justify-center bg-[#f7f8f6] px-4 py-16">
      <section className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-8 shadow-sm sm:p-10">
        <Link className="text-sm font-semibold text-teal-800 hover:underline" href="/">
          ← ReClaim
        </Link>
        <h1 className="mt-8 text-2xl font-bold tracking-tight text-slate-900">
          Create your account
        </h1>
        <p className="mt-2 text-sm text-slate-600">
          Join your campus community and help reunite people with their belongings.
        </p>
        <div className="mt-7">
          <RegisterForm />
        </div>
      </section>
    </main>
  );
}
