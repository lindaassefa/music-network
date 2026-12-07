"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { useAccountContext } from "../(music-network)/account/AccountContext";
import * as client from "../(music-network)/account/client";
import { ErrorText, PasswordField, PrimaryButton, card, control } from "../(music-network)/ui";

function safeReturn(value: string | null) {
  if (!value || !value.startsWith("/") || value.startsWith("//")) return "/";
  return value;
}

export default function LoginForm() {
  const router = useRouter();
  const params = useSearchParams();
  const { setCurrentUser } = useAccountContext();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const submit = async () => {
    setError("");
    try {
      const user = await client.signin({ username, password });
      setCurrentUser(user);
      router.push(safeReturn(params.get("return")));
    } catch (err: unknown) {
      const message =
        (err as { response?: { data?: { message?: string } } }).response?.data?.message ||
        "Username or password is incorrect.";
      setError(message);
    }
  };

  return (
    <div className={`${card} mx-auto mt-6 max-w-md p-6 sm:p-8`}>
      <h1 className="mb-4 text-3xl text-ink">Sign in</h1>
      <ErrorText>{error}</ErrorText>
      <div className="mb-3">
        <label htmlFor="username" className="mb-1 block text-sm font-medium">
          Username
        </label>
        <input
          id="username"
          value={username}
          placeholder="username"
          onChange={(event) => setUsername(event.target.value)}
          className={control}
        />
      </div>
      <PasswordField
        id="password"
        label="Password"
        value={password}
        placeholder="password"
        onChange={setPassword}
      />
      <PrimaryButton onClick={submit}>Sign in</PrimaryButton>
      <p className="mt-4 text-sm">
        New here?{" "}
        <Link href="/register" className="underline">
          Create an account
        </Link>
      </p>
    </div>
  );
}
