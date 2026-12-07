"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useAccountContext } from "../(music-network)/account/AccountContext";
import * as client from "../(music-network)/account/client";
import type { Role } from "../(music-network)/account/types";
import { ErrorText, Field, PasswordField, PrimaryButton, card, control } from "../(music-network)/ui";

const roles: { value: Role; label: string }[] = [
  { value: "ARTIST", label: "Artist" },
  { value: "PRODUCER", label: "Producer" },
  { value: "INDUSTRY", label: "Industry professional" },
];

export default function RegisterPage() {
  const router = useRouter();
  const { setCurrentUser } = useAccountContext();
  const [form, setForm] = useState({
    firstName: "",
    lastName: "",
    username: "",
    password: "",
    email: "",
    role: "ARTIST" as Role,
  });
  const [error, setError] = useState("");

  const set = (key: string, value: string) => setForm((current) => ({ ...current, [key]: value }));

  const submit = async () => {
    if (!form.firstName || !form.lastName || !form.username || !form.password || !form.role) {
      setError("Name, username, password, and role are required.");
      return;
    }
    if (form.email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      setError("Enter a valid email address.");
      return;
    }
    setError("");
    try {
      const user = await client.signup(form);
      setCurrentUser(user);
      router.push("/profile");
    } catch (err: unknown) {
      const message =
        (err as { response?: { data?: { message?: string } } }).response?.data?.message ||
        "Could not create the account.";
      setError(message);
    }
  };

  return (
    <div className={`${card} mx-auto mt-6 max-w-md p-6 sm:p-8`}>
      <h1 className="mb-4 text-3xl text-ink">Create an account</h1>
      <ErrorText>{error}</ErrorText>
      <Field id="firstName" label="First name">
        <input id="firstName" className={control} placeholder="First name" value={form.firstName} onChange={(event) => set("firstName", event.target.value)} />
      </Field>
      <Field id="lastName" label="Last name">
        <input id="lastName" className={control} placeholder="Last name" value={form.lastName} onChange={(event) => set("lastName", event.target.value)} />
      </Field>
      <Field id="username" label="Username">
        <input id="username" className={control} placeholder="username" value={form.username} onChange={(event) => set("username", event.target.value)} />
      </Field>
      <PasswordField id="password" label="Password" value={form.password} placeholder="password" onChange={(value) => set("password", value)} />
      <Field id="email" label="Email">
        <input id="email" type="email" className={control} placeholder="you@example.com" value={form.email} onChange={(event) => set("email", event.target.value)} />
      </Field>
      <fieldset className="mb-4">
        <legend className="mb-2 text-sm font-medium">Role</legend>
        <div className="space-y-2">
          {roles.map((role) => (
            <label key={role.value} className="flex items-center gap-2">
              <input
                type="radio"
                name="role"
                value={role.value}
                checked={form.role === role.value}
                onChange={() => set("role", role.value)}
              />
              {role.label}
            </label>
          ))}
        </div>
      </fieldset>
      <PrimaryButton onClick={submit}>Register</PrimaryButton>
      <p className="mt-4 text-sm">
        Already have an account?{" "}
        <Link href="/login" className="underline">
          Sign in
        </Link>
      </p>
    </div>
  );
}
