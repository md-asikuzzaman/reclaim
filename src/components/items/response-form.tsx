"use client";

import Link from "next/link";
import { useSession } from "next-auth/react";
import { useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Textarea } from "@/components/ui/textarea";
import { useCreateResponse } from "@/hooks/use-responses";
import { responseFormSchema } from "@/lib/validations/forms";
import { ApiClientError } from "@/services/api/client";

export function ResponseForm({
  itemId,
  itemType,
  ownerId,
}: {
  itemId: string;
  itemType: "LOST" | "FOUND";
  ownerId: string;
}) {
  const { data: session, status } = useSession();
  const mutation = useCreateResponse(itemId);
  const [error, setError] = useState("");
  const [sent, setSent] = useState(false);
  const form = useForm<
    z.input<typeof responseFormSchema>,
    unknown,
    z.output<typeof responseFormSchema>
  >({
    resolver: zodResolver(responseFormSchema),
    defaultValues: { message: "", proofDetails: "" },
  });

  async function handleSubmit(values: z.output<typeof responseFormSchema>) {
    setError("");

    try {
      await mutation.mutateAsync({
        message: values.message,
        proofDetails: values.proofDetails ?? undefined,
      });
      setSent(true);
    } catch (submitError) {
      setError(
        submitError instanceof ApiClientError || submitError instanceof Error
          ? submitError.message
          : "Your response could not be sent. Please try again.",
      );
    }
  }

  if (status === "loading") {
    return (
      <p aria-live="polite" className="mt-4 text-sm text-slate-500">
        Checking your sign-in…
      </p>
    );
  }

  if (!session?.user?.id) {
    return (
      <Button
        className="mt-4"
        nativeButton={false}
        render={
          <Link
            href={`/login?callbackUrl=${encodeURIComponent(`/items/${itemId}`)}`}
          />
        }
      >
        {itemType === "FOUND" ? "Claim this item" : "I found this item"}
      </Button>
    );
  }

  if (session.user.id === ownerId) {
    return (
      <p className="mt-4 rounded-lg bg-slate-50 p-3 text-sm text-slate-600">
        This is your post. You can review responses from your dashboard.
      </p>
    );
  }

  if (sent) {
    return (
      <p
        role="status"
        className="mt-4 rounded-lg border border-teal-200 bg-teal-50 p-3 text-sm text-teal-900"
      >
        Your response was sent. The person who posted this item can review it.
      </p>
    );
  }

  return (
    <Form {...form}>
      <form
        className="mt-5 space-y-4"
        onSubmit={form.handleSubmit(handleSubmit)}
      >
        <FormField
          control={form.control}
          name="message"
          render={({ field }) => (
            <FormItem>
              <FormLabel>
                {itemType === "FOUND"
                  ? "Why do you believe this item is yours? (Also include your contact info)"
                  : "Where and when did you find it? (Also include your contact info)"}
              </FormLabel>
              <FormControl>
                <Textarea
                  className="min-h-24 bg-white font-normal"
                  {...field}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="proofDetails"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Optional proof details</FormLabel>
              <FormControl>
                <Textarea
                  className="min-h-20 bg-white font-normal"
                  placeholder="A distinguishing detail only the owner would know"
                  {...field}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        {error && (
          <p
            role="alert"
            className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-800"
          >
            {error}
          </p>
        )}
        <Button
          className="h-10 px-4"
          disabled={mutation.isPending}
          type="submit"
        >
          {mutation.isPending
            ? "Sending response..."
            : itemType === "FOUND"
              ? "Send claim"
              : "Send found match"}
        </Button>
      </form>
    </Form>
  );
}
