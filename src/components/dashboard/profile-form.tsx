"use client";

import { useState, type FormEvent } from "react";
import { DashboardFrame } from "@/components/dashboard/dashboard-frame";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useMyProfile, useUpdateProfile } from "@/hooks/use-dashboard";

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
  const [name, setName] = useState(initialName);
  const [phone, setPhone] = useState(initialPhone);
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setNotice("");
    setError("");
    try {
      await update.mutateAsync({ name, phone });
      setNotice("Your profile was updated.");
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : "Your profile could not be updated.");
    }
  }

  return (
        <form className="max-w-xl space-y-5 rounded-xl border border-slate-200 bg-white p-5 sm:p-7" onSubmit={handleSubmit}>
          <label className="block space-y-2 text-sm font-medium text-slate-700">
            Name
            <Input
              className="h-10 bg-white font-normal"
              maxLength={80}
              minLength={2}
              onChange={(event) => setName(event.target.value)}
              required
              value={name}
            />
          </label>
          <label className="block space-y-2 text-sm font-medium text-slate-700">
            Email
            <Input className="h-10 bg-slate-50 font-normal text-slate-600" readOnly value={email} />
            <span className="block text-xs font-normal text-slate-500">Email address cannot be changed here.</span>
          </label>
          <label className="block space-y-2 text-sm font-medium text-slate-700">
            Phone (optional)
            <Input
              autoComplete="tel"
              className="h-10 bg-white font-normal"
              maxLength={30}
              onChange={(event) => setPhone(event.target.value)}
              value={phone}
            />
          </label>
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
  );
}
