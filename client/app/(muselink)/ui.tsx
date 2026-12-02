"use client";

import { useState, type ReactNode } from "react";

export const control =
  "w-full rounded-xl border border-line bg-white px-3 py-2 text-left text-ink shadow-sm shadow-stone-200/40 outline-none transition focus:border-accent";

export const card =
  "rounded-2xl border border-line bg-white shadow-sm shadow-stone-300/40";

export const quietButton =
  "rounded-full border border-line bg-white px-4 py-2 text-sm text-ink transition hover:border-stone-400";

export function Field({
  id,
  label,
  children,
}: {
  id: string;
  label: string;
  children: ReactNode;
}) {
  return (
    <div className="mb-3">
      <label htmlFor={id} className="mb-1 block text-sm font-medium text-ink">
        {label}
      </label>
      {children}
    </div>
  );
}

export function PasswordField({
  id,
  label,
  value,
  placeholder,
  onChange,
}: {
  id: string;
  label: string;
  value: string;
  placeholder: string;
  onChange: (value: string) => void;
}) {
  const [visible, setVisible] = useState(false);
  return (
    <Field id={id} label={label}>
      <div className="flex gap-2">
        <input
          id={id}
          type={visible ? "text" : "password"}
          value={value}
          placeholder={placeholder}
          onChange={(event) => onChange(event.target.value)}
          className={control}
        />
        <button
          type="button"
          onClick={() => setVisible((current) => !current)}
          className="rounded-full border border-line bg-white px-3 py-2 text-sm text-ink"
        >
          {visible ? "Hide" : "Show"}
        </button>
      </div>
    </Field>
  );
}

export function ErrorText({ children }: { children: ReactNode }) {
  if (!children) return null;
  return (
    <p className="mb-3 rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-800">
      {children}
    </p>
  );
}

export function RoleBadge({ children }: { children: ReactNode }) {
  return (
    <span className="inline-flex rounded-full bg-[#ffe0f1] px-2.5 py-0.5 text-xs font-medium text-pop">
      {children}
    </span>
  );
}

export function PrimaryButton({
  children,
  type = "button",
  onClick,
}: {
  children: ReactNode;
  type?: "button" | "submit";
  onClick?: () => void;
}) {
  return (
    <button
      type={type}
      onClick={onClick}
      className="rounded-full bg-accent px-4 py-2 text-sm font-medium text-white transition hover:bg-accent-dark"
    >
      {children}
    </button>
  );
}

export function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="mt-10">
      <h2 className="mb-4 text-2xl text-ink">{title}</h2>
      {children}
    </section>
  );
}
