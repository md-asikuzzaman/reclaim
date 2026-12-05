"use client";

import Link from "next/link";
import { useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { Eye, EyeOff } from "lucide-react";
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
  const [showPassword, setShowPassword] = useState(false);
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
              <FormLabel className="text-slate-800">Email address</FormLabel>
              <FormControl>
                <Input
                  autoComplete="email"
                  className="h-10 bg-white font-normal text-slate-900 placeholder:text-slate-400"
                  type="email"
                  {...field}
                />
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
              <FormLabel className="text-slate-800">Password</FormLabel>
              <div className="relative">
                <FormControl>
                  <Input
                    autoComplete="current-password"
                    className="h-10 bg-white pr-10 font-normal text-slate-900 placeholder:text-slate-400"
                    type={showPassword ? "text" : "password"}
                    {...field}
                  />
                </FormControl>
                <Button
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  aria-pressed={showPassword}
                  className="absolute inset-y-0 right-1 my-auto text-slate-500 transition-none hover:text-slate-900 active:not-aria-[haspopup]:translate-y-0"
                  onClick={() => setShowPassword((visible) => !visible)}
                  size="icon-sm"
                  type="button"
                  variant="ghost"
                >
                  {showPassword ? <EyeOff aria-hidden="true" /> : <Eye aria-hidden="true" />}
                </Button>
              </div>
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
