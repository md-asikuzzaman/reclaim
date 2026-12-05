"use client";

import { useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { DashboardFrame } from "@/components/dashboard/dashboard-frame";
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
import { Label } from "@/components/ui/label";
import { useMyProfile, useUpdateProfile } from "@/hooks/use-dashboard";
import { profileFormSchema } from "@/lib/validations/forms";

export function ProfileForm() {
  const profile = useMyProfile();

  return (
    <DashboardFrame description="Update the name and phone number associated with your account." title="Profile">
      {profile.isPending ? (
        <p aria-live="polite" className="py-16 text-center text-slate-500">Loading your profile...</p>
      ) : profile.isError ? (
        <p role="alert" className="rounded-lg bg-red-50 p-4 text-sm text-red-800">Your profile could not be loaded. Please try again.</p>
      ) : (
        <ProfileEditor
          email={profile.data.email}
          initialName={profile.data.name}
          initialPhone={profile.data.phone ?? ""}
          key={profile.data.id}
        />
      )}
    </DashboardFrame>
  );
}

function ProfileEditor({
  email,
  initialName,
  initialPhone,
}: {
  email: string;
  initialName: string;
  initialPhone: string;
}) {
  const update = useUpdateProfile();
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");
  const form = useForm<
    z.input<typeof profileFormSchema>,
    unknown,
    z.output<typeof profileFormSchema>
  >({
    resolver: zodResolver(profileFormSchema),
    defaultValues: { name: initialName, phone: initialPhone },
  });
  async function handleSubmit(values: z.output<typeof profileFormSchema>) {
    setNotice("");
    setError("");
    try {
      await update.mutateAsync({
        name: values.name,
        phone: values.phone ?? "",
      });
      setNotice("Your profile was updated.");
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : "Your profile could not be updated.");
    }
  }

  return (
    <Form {...form}>
      <form
        className="max-w-xl space-y-5 rounded-xl border border-slate-200 bg-white p-5 sm:p-7"
        onSubmit={form.handleSubmit(handleSubmit)}
      >
        <FormField
          control={form.control}
          name="name"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Name</FormLabel>
              <FormControl>
                <Input className="h-10 bg-white font-normal" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <div className="space-y-2">
          <Label htmlFor="profile-email">Email</Label>
          <Input className="h-10 bg-slate-50 font-normal text-slate-600" id="profile-email" readOnly value={email} />
          <p className="text-xs text-slate-500">Email address cannot be changed here.</p>
        </div>
        <FormField
          control={form.control}
          name="phone"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Phone (optional)</FormLabel>
              <FormControl>
                <Input autoComplete="tel" className="h-10 bg-white font-normal" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        {notice && <p role="status" className="text-sm text-teal-900">{notice}</p>}
        {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
        <Button
          className="h-10 rounded-lg bg-teal-800 px-5 text-sm font-semibold text-white hover:bg-teal-900"
          disabled={update.isPending}
          type="submit"
        >
          {update.isPending ? "Saving..." : "Save profile"}
        </Button>
      </form>
    </Form>
  );
}
