"use client";

import Link from "next/link";
import { useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { useLogin } from "@/hooks/use-auth";
import { loginFormSchema } from "@/lib/validations/forms";
import type { LoginInput } from "@/lib/validations/auth";
import { useForm } from "react-hook-form";
import { z } from "zod";

export function LoginForm({ callbackUrl }: { callbackUrl?: string }) {
  const login = useLogin();
  const [error, setError] = useState("");
  const form = useForm<
    z.input<typeof loginFormSchema>,
    unknown,
    LoginInput
  >({
    resolver: zodResolver(loginFormSchema),
    defaultValues: { email: "", password: "" },
  });

  async function handleSubmit(values: LoginInput) {
    setError("");
    try {
      await login.mutateAsync({
        email: values.email,
        password: values.password,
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
    <Form {...form}>
      <form className="space-y-5" onSubmit={form.handleSubmit(handleSubmit)}>
        <FormField
          control={form.control}
          name="email"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Email address</FormLabel>
              <FormControl>
                <Input autoComplete="email" className="h-10 bg-white font-normal" type="email" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="password"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Password</FormLabel>
              <FormControl>
                <Input autoComplete="current-password" className="h-10 bg-white font-normal" type="password" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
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
    </Form>
  );
}
