import Link from "next/link";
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
    <main className="flex flex-1 items-center justify-center bg-[#f7f8f6] px-4 py-16">
      <section className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-8 shadow-sm sm:p-10">
        <Link className="text-sm font-semibold text-teal-800 hover:underline" href="/">
          ← ReClaim
        </Link>
        <h1 className="mt-8 text-2xl font-bold tracking-tight text-slate-900">
          Welcome back
        </h1>
        <p className="mt-2 text-sm text-slate-600">
          Sign in to manage your posts and responses.
        </p>
        {params.registered === "1" && (
          <p className="mt-5 rounded-lg bg-teal-50 px-3 py-2 text-sm text-teal-900">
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
