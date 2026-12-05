"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useLogin } from "@/hooks/use-auth";

export function LoginForm({ callbackUrl }: { callbackUrl?: string }) {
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
        callbackUrl,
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
        <Input
          autoComplete="email"
          className="h-10 bg-white font-normal"
          name="email"
          required
          type="email"
        />
      </label>
      <label className="block space-y-2 text-sm font-medium text-slate-700">
        Password
        <Input
          autoComplete="current-password"
          className="h-10 bg-white font-normal"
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
      <Button
        className="h-10 w-full rounded-lg bg-teal-800 px-4 font-semibold text-white hover:bg-teal-900"
        disabled={login.isPending}
        type="submit"
      >
        {login.isPending ? "Signing in..." : "Sign in"}
      </Button>
      <p className="text-center text-sm text-slate-600">
        New to ReClaim?{" "}
        <Link className="font-semibold text-teal-800 hover:underline" href="/register">
          Create an account
        </Link>
      </p>
    </form>
  );
}
