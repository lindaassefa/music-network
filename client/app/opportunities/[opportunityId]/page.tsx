"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useAccountContext } from "../../(music-network)/account/AccountContext";
import * as applicationClient from "../../(music-network)/applications/client";
import type { Application } from "../../(music-network)/applications/client";
import { displayName, formatDate, formatMoney, roleLabel } from "../../(music-network)/format";
import * as opportunityClient from "../../(music-network)/opportunities/client";
import type { Opportunity } from "../../(music-network)/opportunities/client";
import { ErrorText, Field, PrimaryButton, Section, card, control, quietButton } from "../../(music-network)/ui";

export default function OpportunityPage() {
  const params = useParams<{ opportunityId: string }>();
  const router = useRouter();
  const { currentUser } = useAccountContext();
  const [opportunity, setOpportunity] = useState<Opportunity | null>(null);
  const [applications, setApplications] = useState<Application[]>([]);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [confirmDelete, setConfirmDelete] = useState(false);

  const load = () => {
    opportunityClient.findOpportunity(params.opportunityId).then(setOpportunity).catch(() => setOpportunity(null));
  };

  useEffect(() => {
    load();
  }, [params.opportunityId]);

  useEffect(() => {
    if (!opportunity || !currentUser || currentUser._id !== opportunity.postedBy) return;
    applicationClient.findApplicationsForOpportunity(opportunity._id).then(setApplications).catch(() => setApplications([]));
  }, [opportunity, currentUser]);

  const apply = async () => {
    if (!currentUser) {
      router.push(`/login?return=${encodeURIComponent(`/opportunities/${params.opportunityId}`)}`);
      return;
    }
    if (!message.trim()) {
      setError("Write a short note with your application.");
      return;
    }
    setError("");
    try {
      await applicationClient.applyToOpportunity(params.opportunityId, message.trim());
      setMessage("");
      setError("");
      router.push("/applications");
    } catch (err: unknown) {
      const text =
        (err as { response?: { data?: { message?: string } } }).response?.data?.message ||
        "Could not send the application.";
      setError(text);
    }
  };

  const decide = async (applicationId: string, status: "ACCEPTED" | "DECLINED") => {
    await applicationClient.updateApplication(applicationId, status);
    setApplications((current) =>
      current.map((row) => (row._id === applicationId ? { ...row, status } : row)),
    );
  };

  const closePost = async () => {
    if (!opportunity) return;
    const updated = await opportunityClient.updateOpportunity(opportunity._id, { status: "CLOSED" });
    setOpportunity({ ...opportunity, ...updated });
  };

  const removePost = async () => {
    if (!opportunity) return;
    await opportunityClient.deleteOpportunity(opportunity._id);
    router.push("/opportunities");
  };

  if (!opportunity) {
    return (
      <div>
        <p>That opportunity is not available.</p>
        <Link href="/opportunities" className="underline">Back to opportunities</Link>
      </div>
    );
  }

  const isPoster = currentUser?._id === opportunity.postedBy;

  return (
    <div>
      <p className="mb-3 text-sm">
        <Link href="/opportunities" className="underline">Back to opportunities</Link>
      </p>
      <div className={`${card} p-5`}>
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-3xl text-ink">{opportunity.title}</h1>
          <p className="mt-1 text-sm text-stone-600">
            {opportunity.kind === "COLLABORATION" ? "Collaboration" : "Professional"} ·{" "}
            {formatDate(opportunity.deadline)} · {opportunity.status === "OPEN" ? "Open" : "Closed"}
          </p>
          {opportunity.poster && (
            <p className="mt-1 text-sm">
              Posted by{" "}
              <Link href={`/profile/${opportunity.poster._id}`} className="underline">
                {displayName(opportunity.poster)}
              </Link>
              {", "}
              {roleLabel(opportunity.poster.role)}
            </p>
          )}
        </div>
        <p className="text-right text-lg font-medium tabular-nums text-accent">{formatMoney(opportunity.compensation)}</p>
      </div>
      {opportunity.description && <p className="mt-4 max-w-2xl">{opportunity.description}</p>}
      {opportunity.genres && opportunity.genres.length > 0 && (
        <p className="mt-2 text-sm text-stone-600">{opportunity.genres.join(", ")}</p>
      )}
      </div>

      {isPoster && (
        <div className="mt-4 flex flex-wrap items-center gap-2">
          {opportunity.status === "OPEN" && (
            <button type="button" onClick={closePost} className={quietButton}>
              Close opportunity
            </button>
          )}
          {!confirmDelete && (
            <button type="button" onClick={() => setConfirmDelete(true)} className={quietButton}>
              Delete opportunity
            </button>
          )}
          {confirmDelete && (
            <>
              <span className="text-sm">Delete this opportunity and its applications?</span>
              <button type="button" onClick={removePost} className="rounded-full bg-accent px-4 py-2 text-sm font-medium text-white hover:bg-accent-dark">
                Confirm delete
              </button>
              <button type="button" onClick={() => setConfirmDelete(false)} className={quietButton}>
                Cancel
              </button>
            </>
          )}
        </div>
      )}

      {currentUser?.role === "ARTIST" && opportunity.status === "OPEN" && !isPoster && (
        <Section title="Apply">
          <ErrorText>{error}</ErrorText>
          <Field id="message" label="Note">
            <textarea id="message" className={`${control} min-h-24`} placeholder="Why you are a fit" value={message} onChange={(event) => setMessage(event.target.value)} />
          </Field>
          <PrimaryButton onClick={apply}>Submit application</PrimaryButton>
        </Section>
      )}
      {!currentUser && opportunity.status === "OPEN" && (
        <Section title="Apply">
          <p className="mb-3">Sign in as an artist to apply.</p>
          <PrimaryButton onClick={apply}>Sign in to apply</PrimaryButton>
        </Section>
      )}

      {isPoster && (
        <Section title="Applicants">
          {applications.length === 0 && <p>No applications yet.</p>}
          <ul className="space-y-3">
            {applications.map((application) => {
              const applicant = typeof application.applicant === "string" ? null : application.applicant;
              return (
                <li key={application._id} className={`${card} p-4`}>
                  <p>
                    {applicant ? (
                      <Link href={`/profile/${applicant._id}`} className="underline">
                        {displayName(applicant)}
                      </Link>
                    ) : (
                      "Applicant"
                    )}
                    <span className="ml-2 text-sm text-stone-500">{application.status}</span>
                  </p>
                  <p className="mt-1">{application.message}</p>
                  {application.status === "PENDING" && (
                    <div className="mt-2 flex gap-2">
                      <button type="button" className="rounded-full bg-accent px-3 py-2 text-sm font-medium text-white hover:bg-accent-dark" onClick={() => decide(application._id, "ACCEPTED")}>
                        Accept
                      </button>
                      <button type="button" className={quietButton} onClick={() => decide(application._id, "DECLINED")}>
                        Decline
                      </button>
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
        </Section>
      )}
    </div>
  );
}
