import Link from "next/link";
import { PackageSearch } from "lucide-react";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { RegisterForm } from "@/components/auth/register-form";

export const instant = false;

export default async function RegisterPage() {
  const session = await auth();
  if (session?.user?.id) redirect("/");

  return (
    <main className="flex flex-1 items-center justify-center px-4 py-10 sm:py-14">
      <section className="w-full max-w-md rounded-xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        <Link aria-label="ReClaim home" className="inline-flex items-center gap-2.5" href="/">
          <span className="flex size-9 items-center justify-center rounded-lg bg-teal-800 text-white">
            <PackageSearch aria-hidden="true" className="size-[18px]" />
          </span>
          <span className="text-base font-semibold tracking-tight text-slate-900">ReClaim</span>
        </Link>
        <h1 className="mt-8 text-2xl font-semibold tracking-tight text-slate-900">
          Create your account
        </h1>
        <p className="mt-1.5 text-sm text-slate-600">Join your campus lost and found.</p>
        <div className="mt-7">
          <RegisterForm />
        </div>
      </section>
    </main>
  );
}
