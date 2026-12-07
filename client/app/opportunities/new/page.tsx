"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useAccountContext } from "../../(music-network)/account/AccountContext";
import { splitList } from "../../(music-network)/format";
import * as client from "../../(music-network)/opportunities/client";
import { ErrorText, Field, PrimaryButton, card, control } from "../../(music-network)/ui";

export default function NewOpportunityPage() {
  const router = useRouter();
  const { currentUser, ready } = useAccountContext();
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [genres, setGenres] = useState("");
  const [compensation, setCompensation] = useState("");
  const [deadline, setDeadline] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    if (!ready) return;
    if (!currentUser) {
      router.replace("/login?return=/opportunities/new");
      return;
    }
    if (currentUser.role === "ARTIST") router.replace("/opportunities");
  }, [ready, currentUser, router]);

  const submit = async () => {
    const rawCompensation = compensation.trim();
    const amount = Number(rawCompensation);
    if (!title.trim() || !rawCompensation || Number.isNaN(amount)) {
      setError("Title and compensation are required.");
      return;
    }
    setError("");
    const created = await client.createOpportunity({
      title: title.trim(),
      description,
      genres: splitList(genres),
      compensation: amount,
      deadline: deadline || undefined,
    });
    router.push(`/opportunities/${created._id}`);
  };

  if (!ready || !currentUser || currentUser.role === "ARTIST") return <p>Loading...</p>;

  return (
    <div className={`${card} max-w-xl p-6`}>
      <h1 className="mb-4 text-3xl text-ink">
        {currentUser.role === "PRODUCER" ? "New collaboration" : "Post an opportunity"}
      </h1>
      <ErrorText>{error}</ErrorText>
      <Field id="title" label="Title">
        <input id="title" className={control} placeholder="Session title" value={title} onChange={(event) => setTitle(event.target.value)} />
      </Field>
      <Field id="description" label="Description">
        <textarea id="description" className={`${control} min-h-28`} placeholder="What are you looking for?" value={description} onChange={(event) => setDescription(event.target.value)} />
      </Field>
      <Field id="genres" label="Genres">
        <input id="genres" className={control} placeholder="R&B, Pop" value={genres} onChange={(event) => setGenres(event.target.value)} />
      </Field>
      <Field id="compensation" label="Compensation (USD)">
        <input id="compensation" className={`${control} text-right tabular-nums`} placeholder="1200" value={compensation} onChange={(event) => setCompensation(event.target.value)} />
      </Field>
      <Field id="deadline" label="Deadline">
        <input id="deadline" type="date" className={control} placeholder="Choose a date" value={deadline} onChange={(event) => setDeadline(event.target.value)} />
      </Field>
      <PrimaryButton onClick={submit}>Post</PrimaryButton>
    </div>
  );
}
