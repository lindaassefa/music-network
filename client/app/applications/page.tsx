"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useAccountContext } from "../(music-network)/account/AccountContext";
import * as client from "../(music-network)/applications/client";
import type { Application } from "../(music-network)/applications/client";
import { displayName, formatDate, formatMoney } from "../(music-network)/format";
import type { Opportunity } from "../(music-network)/opportunities/client";

export default function ApplicationsPage() {
  const router = useRouter();
  const { currentUser, ready } = useAccountContext();
  const [rows, setRows] = useState<Application[]>([]);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    if (!ready) return;
    if (!currentUser) {
      router.replace("/login?return=/applications");
      return;
    }
    client.findMyApplications(currentUser._id).then(setRows).catch(() => setRows([])).finally(() => setLoaded(true));
  }, [ready, currentUser, router]);

  const withdraw = async (applicationId: string) => {
    await client.withdrawApplication(applicationId);
    setRows((current) => current.filter((row) => row._id !== applicationId));
  };

  const decide = async (applicationId: string, status: "ACCEPTED" | "DECLINED") => {
    await client.updateApplication(applicationId, status);
    setRows((current) => current.map((row) => (row._id === applicationId ? { ...row, status } : row)));
  };

  if (!ready || !currentUser || !loaded) return <p>Loading...</p>;

  const artist = currentUser.role === "ARTIST";

  return (
    <div>
      <h1 className="mb-4 text-3xl text-ink">{artist ? "My applications" : "Applications"}</h1>
      {rows.length === 0 && <p>Nothing here yet.</p>}
      <div className="overflow-x-auto">
        <table className="w-full border-separate border-spacing-y-2">
          <thead>
            <tr className="text-sm text-stone-600">
              <th className="text-left font-medium">{artist ? "Opportunity" : "Applicant"}</th>
              <th className="text-left font-medium">Status</th>
              <th className="text-right font-medium">Compensation</th>
              <th className="text-right font-medium">Date</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => {
              const opportunity = typeof row.opportunity === "string" ? null : (row.opportunity as Opportunity);
              const applicant = typeof row.applicant === "string" ? null : row.applicant;
              return (
                <tr key={row._id} className="bg-white">
                  <td className="rounded-l-2xl border border-line bg-white px-3 py-3 text-left">
                    {artist && opportunity ? (
                      <Link href={`/opportunities/${opportunity._id}`} className="underline">
                        {opportunity.title}
                      </Link>
                    ) : applicant ? (
                      <Link href={`/profile/${applicant._id}`} className="underline">
                        {displayName(applicant)}
                      </Link>
                    ) : (
                      "Record"
                    )}
                    {!artist && opportunity && (
                      <p className="text-sm text-stone-600">{opportunity.title}</p>
                    )}
                  </td>
                  <td className="border-y border-line bg-white px-3 py-3 text-left">{row.status}</td>
                  <td className="border-y border-line bg-white px-3 py-3 text-right tabular-nums">
                    {opportunity ? formatMoney(opportunity.compensation) : ""}
                  </td>
                  <td className="border-y border-line bg-white px-3 py-3 text-right">{formatDate(row.createdAt)}</td>
                  <td className="rounded-r-2xl border border-line bg-white px-3 py-3 text-right">
                    {artist && row.status === "PENDING" && (
                      <button type="button" className="text-sm underline" onClick={() => withdraw(row._id)}>
                        Withdraw
                      </button>
                    )}
                    {!artist && row.status === "PENDING" && (
                      <span className="space-x-2">
                        <button type="button" className="text-sm underline" onClick={() => decide(row._id, "ACCEPTED")}>
                          Accept
                        </button>
                        <button type="button" className="text-sm underline" onClick={() => decide(row._id, "DECLINED")}>
                          Decline
                        </button>
                      </span>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
