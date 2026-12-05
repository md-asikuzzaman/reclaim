"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { useRegister } from "@/hooks/use-auth";

export function RegisterForm() {
  const registration = useRegister();
  const router = useRouter();
  const [error, setError] = useState("");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");

    const formData = new FormData(event.currentTarget);
    const password = String(formData.get("password") ?? "");
    const confirmPassword = String(formData.get("confirmPassword") ?? "");

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    try {
      await registration.mutateAsync({
        name: String(formData.get("name") ?? ""),
        email: String(formData.get("email") ?? ""),
        password,
      });
      router.push("/login?registered=1");
    } catch (submitError) {
      setError(
        submitError instanceof Error
          ? submitError.message
          : "Unable to create your account. Please try again.",
      );
    }
  }

  return (
    <form className="space-y-5" onSubmit={handleSubmit}>
      <label className="block space-y-2 text-sm font-medium text-slate-700">
        Full name
        <input
          autoComplete="name"
          className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 font-normal outline-none transition focus:border-teal-700 focus:ring-2 focus:ring-teal-700/15"
          maxLength={80}
          minLength={2}
          name="name"
          required
        />
      </label>
      <label className="block space-y-2 text-sm font-medium text-slate-700">
        Email address
        <input
          autoComplete="email"
          className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 font-normal outline-none transition focus:border-teal-700 focus:ring-2 focus:ring-teal-700/15"
          name="email"
          required
          type="email"
        />
      </label>
      <label className="block space-y-2 text-sm font-medium text-slate-700">
        Password
        <input
          autoComplete="new-password"
          className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 font-normal outline-none transition focus:border-teal-700 focus:ring-2 focus:ring-teal-700/15"
          minLength={8}
          name="password"
          required
          type="password"
        />
      </label>
      <label className="block space-y-2 text-sm font-medium text-slate-700">
        Confirm password
        <input
          autoComplete="new-password"
          className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 font-normal outline-none transition focus:border-teal-700 focus:ring-2 focus:ring-teal-700/15"
          minLength={8}
          name="confirmPassword"
          required
          type="password"
        />
      </label>
      {error && (
        <p aria-live="polite" className="text-sm text-red-700">
          {error}
        </p>
      )}
      <button
        className="w-full rounded-lg bg-teal-800 px-4 py-2.5 font-semibold text-white transition hover:bg-teal-900 focus:outline-none focus:ring-2 focus:ring-teal-700 focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60"
        disabled={registration.isPending}
        type="submit"
      >
        {registration.isPending ? "Creating account..." : "Create account"}
      </button>
      <p className="text-center text-sm text-slate-600">
        Already have an account?{" "}
        <Link className="font-semibold text-teal-800 hover:underline" href="/login">
          Sign in
        </Link>
      </p>
    </form>
  );
}
