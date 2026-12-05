"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { useLogin } from "@/hooks/use-auth";

export function LoginForm() {
  const login = useLogin();
  const [error, setError] = useState("");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");

    const formData = new FormData(event.currentTarget);
    try {
      await login.mutateAsync({
        email: String(formData.get("email") ?? ""),
        password: String(formData.get("password") ?? ""),
      });
    } catch (submitError) {
      setError(
        submitError instanceof Error
          ? submitError.message
          : "Unable to sign in. Please try again.",
      );
    }
  }

  return (
    <form className="space-y-5" onSubmit={handleSubmit}>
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
          autoComplete="current-password"
          className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 font-normal outline-none transition focus:border-teal-700 focus:ring-2 focus:ring-teal-700/15"
          minLength={8}
          name="password"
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
        disabled={login.isPending}
        type="submit"
      >
        {login.isPending ? "Signing in..." : "Sign in"}
      </button>
      <p className="text-center text-sm text-slate-600">
        New to ReClaim?{" "}
        <Link className="font-semibold text-teal-800 hover:underline" href="/register">
          Create an account
        </Link>
      </p>
    </form>
  );
}
