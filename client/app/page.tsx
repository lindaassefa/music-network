"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useAccountContext } from "./(music-network)/account/AccountContext";
import * as accountClient from "./(music-network)/account/client";
import type { User } from "./(music-network)/account/types";
import * as feedClient from "./(music-network)/feed/client";
import type { Activity } from "./(music-network)/feed/client";
import { displayName, formatDate, formatMoney, roleLabel } from "./(music-network)/format";
import * as opportunityClient from "./(music-network)/opportunities/client";
import type { Opportunity } from "./(music-network)/opportunities/client";
import { RoleBadge, Section, card } from "./(music-network)/ui";

function activityHref(activity: Activity) {
  const id = activity.objectId ?? "";
  if (activity.verb === "POSTED_OPPORTUNITY" && id) {
    return `/opportunities/${id}`;
  }
  if ((activity.verb === "REVIEWED" || activity.verb === "BOOKMARKED" || activity.verb === "ADDED_PORTFOLIO") && /^\d+$/.test(id)) {
    return `/details/${id}`;
  }
  return `/profile/${activity.actor}`;
}

export default function HomePage() {
  const { currentUser, ready } = useAccountContext();
  const [members, setMembers] = useState<User[]>([]);
  const [opportunities, setOpportunities] = useState<Opportunity[]>([]);
  const [feed, setFeed] = useState<Activity[]>([]);
  const [mine, setMine] = useState<Activity[]>([]);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!ready) return;
    let ignore = false;
    Promise.all([accountClient.findUsers(), opportunityClient.findOpportunities(), feedClient.findFeed()])
      .then(([users, posts, activities]) => {
        if (ignore) return;
        setMembers(users.slice(0, 6));
        setOpportunities(posts.slice(0, 4));
        setFeed(activities.slice(0, 6));
      })
      .catch(() => {
        if (!ignore) setError("The server is not responding. Start the Express app and refresh.");
      });
    if (currentUser) {
      feedClient.findMyFeed().then((rows) => {
        if (!ignore) setMine(rows.slice(0, 3));
      }).catch(() => undefined);
    } else {
      setMine([]);
    }
    return () => {
      ignore = true;
    };
  }, [ready, currentUser]);

  return (
    <div>
      <section className={`${card} overflow-hidden px-6 py-8 sm:px-8`}>
        <p className="text-xs font-medium uppercase tracking-[0.22em] text-pop">For working musicians</p>
        <h1 className="mt-2 text-4xl text-pop sm:text-5xl">music-network</h1>
        <p className="mt-3 max-w-2xl text-stone-700">
          A professional network for artists, producers, and music industry professionals. Find
          people to work with, keep a portfolio, and search the iTunes catalog.
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          {!currentUser && (
            <>
              <Link href="/login" className="rounded-full bg-pop px-4 py-2 text-sm font-medium text-white hover:bg-[#e05500]">
                Sign in
              </Link>
              <Link href="/register" className="rounded-full bg-accent px-4 py-2 text-sm font-medium text-white hover:bg-accent-dark">
                Register
              </Link>
            </>
          )}
          <Link href="/search" className="rounded-full border border-accent bg-white px-4 py-2 text-sm font-medium text-accent hover:bg-[#ffe0f1]">
            Search music
          </Link>
          <Link href="/discover" className="rounded-full border border-pop bg-white px-4 py-2 text-sm font-medium text-pop hover:bg-[#fff1e6]">
            Discover artists
          </Link>
        </div>
      </section>
      {error && <p className="mt-4 text-sm text-red-700">{error}</p>}

      {currentUser && (
        <Section title="Your latest">
          {mine.length === 0 && <p>You have not posted anything yet.</p>}
          <ul className={`${card} divide-y divide-line`}>
            {mine.map((item) => (
              <li key={item._id} className="flex flex-wrap items-baseline justify-between gap-2 px-4 py-3">
                <Link href={activityHref(item)} className="text-ink underline decoration-stone-300 underline-offset-4">
                  {item.summary}
                </Link>
                <span className="text-sm text-stone-500">{formatDate(item.createdAt)}</span>
              </li>
            ))}
          </ul>
        </Section>
      )}

      <Section title="Newest members">
        <p className="mb-3 text-sm text-stone-600">
          Ada, Nina, Miles, and Jordan are sample accounts for the three roles. Anyone else on this list registered themselves.
        </p>
        <ul className="grid gap-3 sm:grid-cols-2">
          {members.map((member) => (
            <li key={member._id} className={`${card} p-4`}>
              <Link href={`/profile/${member._id}`} className="font-display text-xl text-ink">
                {displayName(member)}
              </Link>
              <p className="mt-2">
                <RoleBadge>{roleLabel(member.role)}</RoleBadge>
              </p>
              {member.bio && <p className="mt-2 text-sm">{member.bio}</p>}
            </li>
          ))}
        </ul>
      </Section>

      <Section title="Open opportunities">
        <ul className="space-y-3">
          {opportunities.map((opportunity) => (
            <li key={opportunity._id} className={`${card} p-4`}>
              <div className="flex items-start justify-between gap-4">
                <Link href={`/opportunities/${opportunity._id}`} className="font-display text-xl text-ink">
                  {opportunity.title}
                </Link>
                <span className="text-right font-medium tabular-nums text-accent">
                  {formatMoney(opportunity.compensation)}
                </span>
              </div>
              <p className="mt-1 text-sm text-stone-600">
                {formatDate(opportunity.deadline)}
                {opportunity.poster ? ` · ${displayName(opportunity.poster)}` : ""}
              </p>
            </li>
          ))}
        </ul>
      </Section>

      <Section title="Recent activity">
        <ul className={`${card} divide-y divide-line`}>
          {feed.map((item) => (
            <li key={item._id} className="flex flex-wrap items-baseline justify-between gap-2 px-4 py-3">
              <Link href={activityHref(item)} className="text-ink underline decoration-stone-300 underline-offset-4">
                {item.summary}
              </Link>
              <span className="text-sm text-stone-500">{formatDate(item.createdAt)}</span>
            </li>
          ))}
        </ul>
      </Section>
    </div>
  );
}
