"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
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
import { useRegister } from "@/hooks/use-auth";
import type { RegisterInput } from "@/lib/validations/auth";
import { registerFormSchema } from "@/lib/validations/forms";
import { useForm } from "react-hook-form";
import { z } from "zod";

export function RegisterForm() {
  const registration = useRegister();
  const router = useRouter();
  const [error, setError] = useState("");
  const form = useForm<
    z.input<typeof registerFormSchema>,
    unknown,
    z.output<typeof registerFormSchema>
  >({
    resolver: zodResolver(registerFormSchema),
    defaultValues: { name: "", email: "", password: "", confirmPassword: "" },
  });

  async function handleSubmit(values: z.output<typeof registerFormSchema>) {
    setError("");
    try {
      const input: RegisterInput = {
        name: values.name,
        email: values.email,
        password: values.password,
      };
      await registration.mutateAsync(input);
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
    <Form {...form}>
      <form className="space-y-5" onSubmit={form.handleSubmit(handleSubmit)}>
        <FormField
          control={form.control}
          name="name"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Full name</FormLabel>
              <FormControl>
                <Input autoComplete="name" className="h-10 bg-white font-normal" maxLength={80} {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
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
                <Input autoComplete="new-password" className="h-10 bg-white font-normal" type="password" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="confirmPassword"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Confirm password</FormLabel>
              <FormControl>
                <Input autoComplete="new-password" className="h-10 bg-white font-normal" type="password" {...field} />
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
    </Form>
  );
}
