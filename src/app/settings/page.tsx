"use client";

import { FormEvent, useEffect, useState } from "react";
import axios from "axios";
import { useRouter } from "next/navigation";
import { useAuth } from "../../context/AuthContext";
import { changePassword } from "../../lib/password-api";
import { usePageTitle } from "../../lib/use-page-title";

function errorMessage(error: unknown, fallback: string): string {
  if (axios.isAxiosError<{ message?: string }>(error)) {
    return error.response?.data?.message ?? fallback;
  }
  return fallback;
}

export default function SettingsPage() {
  usePageTitle("Settings | Lostly");
  const router = useRouter();
  const { user, loading, updateProfile } = useAuth();
  const [name, setName] = useState("");
  const [profileImage, setProfileImage] = useState("");
  const [profileBusy, setProfileBusy] = useState(false);
  const [profileMessage, setProfileMessage] = useState<string | null>(null);
  const [profileError, setProfileError] = useState<string | null>(null);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [passwordBusy, setPasswordBusy] = useState(false);
  const [passwordMessage, setPasswordMessage] = useState<string | null>(null);
  const [passwordError, setPasswordError] = useState<string | null>(null);

  useEffect(() => {
    if (user) {
      setName(user.name);
      setProfileImage(user.profileImage ?? "");
    }
  }, [user]);

  useEffect(() => {
    if (!loading && !user) router.replace("/login?redirect=/settings");
  }, [loading, router, user]);

  const saveProfile = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setProfileBusy(true);
    setProfileError(null);
    setProfileMessage(null);
    try {
      await updateProfile({
        name: name.trim(),
        profileImage: profileImage.trim() || null,
      });
      setProfileMessage("Profile settings saved.");
    } catch (error: unknown) {
      setProfileError(errorMessage(error, "Profile settings could not be saved."));
    } finally {
      setProfileBusy(false);
    }
  };

  const savePassword = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setPasswordMessage(null);
    setPasswordError(null);
    if (newPassword.length < 6) {
      setPasswordError("Use at least 6 characters for your new password.");
      return;
    }
    if (newPassword !== confirmPassword) {
      setPasswordError("New passwords do not match.");
      return;
    }

    setPasswordBusy(true);
    try {
      await changePassword(currentPassword, newPassword);
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      setPasswordMessage("Password changed successfully.");
    } catch (error: unknown) {
      setPasswordError(errorMessage(error, "Password could not be changed."));
    } finally {
      setPasswordBusy(false);
    }
  };

  if (loading || !user) {
    return <main className="mx-auto w-full max-w-2xl flex-1 px-4 py-12 text-center text-sm text-slate-600 sm:px-6">Loading settings...</main>;
  }

  return (
    <main className="mx-auto w-full max-w-2xl flex-1 space-y-8 px-4 py-8 sm:px-6 sm:py-12">
      <h1 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">Settings</h1>
      <section className="rounded-xl border border-hairline bg-white p-5 sm:p-6">
        <h2 className="text-lg font-semibold text-slate-900">Profile</h2>
        <form onSubmit={saveProfile} className="mt-4 space-y-4">
          <label htmlFor="settings-name" className="block text-sm font-medium text-slate-700">
            Name
          </label>
          <input
            id="settings-name"
            type="text"
            autoComplete="name"
            minLength={2}
            required
            value={name}
            onChange={(event) => setName(event.target.value)}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
          <label htmlFor="settings-profile-image" className="block text-sm font-medium text-slate-700">
            Profile photo URL
          </label>
          <input
            id="settings-profile-image"
            type="url"
            value={profileImage}
            onChange={(event) => setProfileImage(event.target.value)}
            placeholder="https://example.com/photo.jpg"
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
          {profileError && <p role="alert" className="text-sm text-rose-700">{profileError}</p>}
          {profileMessage && <p role="status" className="text-sm text-emerald-700">{profileMessage}</p>}
          <button
            type="submit"
            disabled={profileBusy}
            className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white disabled:opacity-50"
          >
            {profileBusy ? "Saving..." : "Save profile"}
          </button>
        </form>
      </section>
      <section className="rounded-xl border border-hairline bg-white p-5 sm:p-6">
        <h2 className="text-lg font-semibold text-slate-900">Change password</h2>
        <form onSubmit={savePassword} className="mt-4 space-y-4">
          <PasswordField
            id="current-password"
            label="Current password"
            value={currentPassword}
            onChange={setCurrentPassword}
            autoComplete="current-password"
          />
          <PasswordField
            id="settings-new-password"
            label="New password"
            value={newPassword}
            onChange={setNewPassword}
            autoComplete="new-password"
          />
          <PasswordField
            id="settings-confirm-password"
            label="Confirm new password"
            value={confirmPassword}
            onChange={setConfirmPassword}
            autoComplete="new-password"
          />
          {passwordError && <p role="alert" className="text-sm text-rose-700">{passwordError}</p>}
          {passwordMessage && <p role="status" className="text-sm text-emerald-700">{passwordMessage}</p>}
          <button
            type="submit"
            disabled={passwordBusy}
            className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white disabled:opacity-50"
          >
            {passwordBusy ? "Changing..." : "Change password"}
          </button>
        </form>
      </section>
    </main>
  );
}

function PasswordField({
  id,
  label,
  value,
  onChange,
  autoComplete,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  autoComplete: "current-password" | "new-password";
}) {
  return (
    <div>
      <label htmlFor={id} className="mb-1 block text-sm font-medium text-slate-700">
        {label}
      </label>
      <input
        id={id}
        type="password"
        autoComplete={autoComplete}
        required
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
      />
    </div>
  );
}
