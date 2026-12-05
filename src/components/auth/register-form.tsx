"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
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
        <Input
          autoComplete="name"
          className="h-10 bg-white font-normal"
          maxLength={80}
          minLength={2}
          name="name"
          required
        />
      </label>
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
          autoComplete="new-password"
          className="h-10 bg-white font-normal"
          minLength={8}
          name="password"
          required
          type="password"
        />
      </label>
      <label className="block space-y-2 text-sm font-medium text-slate-700">
        Confirm password
        <Input
          autoComplete="new-password"
          className="h-10 bg-white font-normal"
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
      <Button
        className="h-10 w-full rounded-lg bg-teal-800 px-4 font-semibold text-white hover:bg-teal-900"
        disabled={registration.isPending}
        type="submit"
      >
        {registration.isPending ? "Creating account..." : "Create account"}
      </Button>
      <p className="text-center text-sm text-slate-600">
        Already have an account?{" "}
        <Link className="font-semibold text-teal-800 hover:underline" href="/login">
          Sign in
        </Link>
      </p>
    </form>
  );
}
