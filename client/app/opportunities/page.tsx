"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useAccountContext } from "../(music-network)/account/AccountContext";
import { displayName, formatDate, formatMoney } from "../(music-network)/format";
import { card } from "../(music-network)/ui";
import * as client from "../(music-network)/opportunities/client";
import type { Opportunity } from "../(music-network)/opportunities/client";

export default function OpportunitiesPage() {
  const { currentUser } = useAccountContext();
  const [rows, setRows] = useState<Opportunity[]>([]);

  useEffect(() => {
    client.findOpportunities().then(setRows).catch(() => setRows([]));
  }, []);

  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-3xl text-ink">Opportunities</h1>
        {currentUser?.role === "PRODUCER" && (
          <Link href="/opportunities/new" className="rounded-full bg-accent px-4 py-2 text-sm font-medium text-white hover:bg-accent-dark">
            New opportunity
          </Link>
        )}
        {currentUser?.role === "INDUSTRY" && (
          <Link href="/opportunities/new" className="rounded-full bg-accent px-4 py-2 text-sm font-medium text-white hover:bg-accent-dark">
            Post opportunity
          </Link>
        )}
      </div>
      <ul className="space-y-3">
        {rows.map((opportunity) => (
          <li key={opportunity._id} className={`${card} p-4`}>
            <div className="flex items-start justify-between gap-4">
              <div>
                <Link href={`/opportunities/${opportunity._id}`} className="font-display text-xl text-ink">
                  {opportunity.title}
                </Link>
                <p className="text-sm text-stone-600">
                  {opportunity.kind === "COLLABORATION" ? "Collaboration" : "Professional"} ·{" "}
                  {formatDate(opportunity.deadline)}
                  {opportunity.poster ? (
                    <>
                      {" "}
                      ·{" "}
                      <Link href={`/profile/${opportunity.poster._id}`} className="underline">
                        {displayName(opportunity.poster)}
                      </Link>
                    </>
                  ) : null}
                </p>
              </div>
              <span className="text-right font-medium tabular-nums text-accent">{formatMoney(opportunity.compensation)}</span>
            </div>
            {opportunity.description && <p className="mt-2">{opportunity.description}</p>}
          </li>
        ))}
      </ul>
    </div>
  );
}
