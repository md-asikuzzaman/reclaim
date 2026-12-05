import Link from "next/link";
import { PackageSearch } from "lucide-react";
import { redirect } from "next/navigation";
import { LoginForm } from "@/components/auth/login-form";
import { auth } from "@/auth";

export const instant = false;

type LoginPageProps = PageProps<"/login">;

export default async function LoginPage({ searchParams }: LoginPageProps) {
  const session = await auth();
  if (session?.user?.id) redirect("/");

  const params = await searchParams;
  const callbackUrl = Array.isArray(params.callbackUrl)
    ? params.callbackUrl[0]
    : params.callbackUrl;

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
          Welcome back
        </h1>
        <p className="mt-1.5 text-sm text-slate-600">Sign in to manage your posts and responses.</p>
        {params.registered === "1" && (
          <p role="status" className="mt-5 rounded-lg border border-teal-200 bg-teal-50 px-3 py-2.5 text-sm text-teal-900">
            Account created. You can sign in now.
          </p>
        )}
        <div className="mt-7">
          <LoginForm callbackUrl={callbackUrl} />
        </div>
      </section>
    </main>
  );
}
