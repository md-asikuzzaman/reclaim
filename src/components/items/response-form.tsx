"use client";

import Link from "next/link";
import { useSession } from "next-auth/react";
import { useState, type FormEvent } from "react";
import { useCreateResponse } from "@/hooks/use-responses";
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
  const [message, setMessage] = useState("");
  const [proofDetails, setProofDetails] = useState("");
  const [error, setError] = useState("");
  const [sent, setSent] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");

    try {
      await mutation.mutateAsync({ message, proofDetails });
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
    return <p className="mt-4 text-sm text-slate-500">Checking your sign-in...</p>;
  }

  if (!session?.user?.id) {
    return (
      <Link
        className="mt-4 inline-flex rounded-lg bg-teal-800 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-teal-900"
        href={`/login?callbackUrl=${encodeURIComponent(`/items/${itemId}`)}`}
      >
        {itemType === "FOUND" ? "Claim this item" : "I found this item"}
      </Link>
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
      <p role="status" className="mt-4 rounded-lg bg-teal-50 p-3 text-sm text-teal-900">
        Your response was sent. The person who posted this item can review it.
      </p>
    );
  }

  return (
    <form className="mt-5 space-y-4" onSubmit={handleSubmit}>
      <label className="block space-y-2 text-sm font-medium text-slate-700">
        {itemType === "FOUND" ? "Why do you believe this item is yours?" : "Where and when did you find it?"}
        <textarea
          className="min-h-24 w-full rounded-lg border border-slate-300 px-3 py-2.5 font-normal outline-none focus:border-teal-700 focus:ring-2 focus:ring-teal-700/15"
          maxLength={1500}
          minLength={10}
          onChange={(event) => setMessage(event.target.value)}
          required
          value={message}
        />
      </label>
      <label className="block space-y-2 text-sm font-medium text-slate-700">
        Optional proof details
        <textarea
          className="min-h-20 w-full rounded-lg border border-slate-300 px-3 py-2.5 font-normal outline-none focus:border-teal-700 focus:ring-2 focus:ring-teal-700/15"
          maxLength={1000}
          onChange={(event) => setProofDetails(event.target.value)}
          placeholder="A distinguishing detail only the owner would know"
          value={proofDetails}
        />
      </label>
      {error && <p aria-live="polite" className="text-sm text-red-700">{error}</p>}
      <button
        className="rounded-lg bg-teal-800 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-teal-900 disabled:cursor-not-allowed disabled:opacity-60"
        disabled={mutation.isPending}
        type="submit"
      >
        {mutation.isPending ? "Sending response..." : itemType === "FOUND" ? "Send claim" : "Send found match"}
      </button>
    </form>
  );
}
