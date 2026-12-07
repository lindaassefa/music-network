"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useAccountContext } from "../account/AccountContext";
import * as accountClient from "../account/client";
import type { User } from "../account/types";
import * as artistBookmarkClient from "../artistBookmarks/client";
import type { ArtistBookmark } from "../artistBookmarks/client";
import * as bookmarkClient from "../bookmarks/client";
import type { Bookmark } from "../bookmarks/client";
import * as followClient from "../follows/client";
import { displayName, formatMoney, roleLabel, splitList } from "../format";
import * as opportunityClient from "../opportunities/client";
import type { Opportunity } from "../opportunities/client";
import * as portfolioClient from "../portfolio/client";
import type { PortfolioItem } from "../portfolio/client";
import * as reviewClient from "../reviews/client";
import type { Review } from "../reviews/client";
import { ErrorText, Field, PasswordField, PrimaryButton, RoleBadge, Section, card, control } from "../ui";

export default function ProfileScreen({ profileId }: { profileId?: string }) {
  const router = useRouter();
  const { currentUser, setCurrentUser, ready } = useAccountContext();
  const [user, setUser] = useState<User | null>(null);
  const [form, setForm] = useState<User | null>(null);
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [portfolio, setPortfolio] = useState<PortfolioItem[]>([]);
  const [draft, setDraft] = useState({ title: "", description: "", roleOnTrack: "", year: "" });
  const [editingId, setEditingId] = useState<string | null>(null);
  const [following, setFollowing] = useState<User[]>([]);
  const [followers, setFollowers] = useState<User[]>([]);
  const [bookmarks, setBookmarks] = useState<Bookmark[]>([]);
  const [artistBookmarks, setArtistBookmarks] = useState<ArtistBookmark[]>([]);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [opportunities, setOpportunities] = useState<Opportunity[]>([]);
  const [followingThem, setFollowingThem] = useState(false);
  const [genreText, setGenreText] = useState("");
  const [instrumentText, setInstrumentText] = useState("");
  const [specialtyText, setSpecialtyText] = useState("");

  const owner = Boolean(currentUser && user && currentUser._id === user._id);
  const isPrivate = user?.profileVisibility === "PRIVATE" && !owner;

  useEffect(() => {
    if (!ready) return;
    if (!profileId) {
      if (!currentUser) {
        router.replace("/login?return=/profile");
        return;
      }
      setUser(currentUser);
      setForm(currentUser);
      setGenreText((currentUser.genres ?? []).join(", "));
      setInstrumentText((currentUser.instruments ?? []).join(", "));
      setSpecialtyText((currentUser.specialties ?? []).join(", "));
      return;
    }
    accountClient.findUserById(profileId).then((found) => {
      setUser(found);
      if (currentUser?._id === found._id) {
        setForm(found);
        setGenreText((found.genres ?? []).join(", "));
        setInstrumentText((found.instruments ?? []).join(", "));
        setSpecialtyText((found.specialties ?? []).join(", "));
      }
    }).catch(() => setUser(null));
  }, [ready, profileId, currentUser, router]);

  useEffect(() => {
    if (!user || isPrivate) return;
    portfolioClient.findPortfolio(user._id).then(setPortfolio).catch(() => setPortfolio([]));
    followClient.findFollowing(user._id).then(setFollowing).catch(() => setFollowing([]));
    followClient.findFollowers(user._id).then((rows) => {
      setFollowers(rows);
      if (currentUser) setFollowingThem(rows.some((person) => person._id === currentUser._id));
    }).catch(() => setFollowers([]));
    bookmarkClient.findBookmarks(user._id).then(setBookmarks).catch(() => setBookmarks([]));
    artistBookmarkClient.findArtistBookmarks(user._id).then(setArtistBookmarks).catch(() => setArtistBookmarks([]));
    reviewClient.findReviewsByUser(user._id).then(setReviews).catch(() => setReviews([]));
    if (user.role !== "ARTIST") {
      opportunityClient.findOpportunities(user._id).then(setOpportunities).catch(() => setOpportunities([]));
    }
  }, [user, isPrivate, currentUser]);

  const save = async () => {
    if (!form) return;
    if ((form.email ?? "").trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email!.trim())) {
      setError("Enter a valid email address.");
      return;
    }
    setError("");
    try {
      const updated = await accountClient.updateUser({
        ...form,
        genres: splitList(genreText),
        instruments: splitList(instrumentText),
        specialties: splitList(specialtyText),
        password: password || undefined,
      });
      setUser(updated);
      setForm(updated);
      setCurrentUser(updated);
      setPassword("");
    } catch (err: unknown) {
      const message =
        (err as { response?: { data?: { message?: string } } }).response?.data?.message ||
        "Could not save the profile.";
      setError(message);
    }
  };

  const clearDraft = () => {
    setEditingId(null);
    setDraft({ title: "", description: "", roleOnTrack: "", year: "" });
  };

  const saveItem = async () => {
    if (!user || !draft.title.trim()) {
      setError("A portfolio item needs a title.");
      return;
    }
    setError("");
    const fields = {
      title: draft.title.trim(),
      description: draft.description,
      roleOnTrack: draft.roleOnTrack,
      year: draft.year ? Number(draft.year) : undefined,
    };
    if (editingId) {
      const updated = await portfolioClient.updatePortfolioItem({
        _id: editingId,
        user: user._id,
        ...fields,
      });
      setPortfolio((current) => current.map((item) => (item._id === editingId ? updated : item)));
    } else {
      const created = await portfolioClient.createPortfolioItem(user._id, fields);
      setPortfolio((current) => [created, ...current]);
    }
    clearDraft();
  };

  const startEdit = (item: PortfolioItem) => {
    setEditingId(item._id);
    setDraft({
      title: item.title,
      description: item.description ?? "",
      roleOnTrack: item.roleOnTrack ?? "",
      year: item.year ? String(item.year) : "",
    });
  };

  const removeItem = async (itemId: string) => {
    await portfolioClient.deletePortfolioItem(itemId);
    setPortfolio((current) => current.filter((item) => item._id !== itemId));
  };

  const toggleFollow = async () => {
    if (!user) return;
    if (!currentUser) {
      router.push(`/login?return=${encodeURIComponent(`/profile/${user._id}`)}`);
      return;
    }
    if (followingThem) {
      await followClient.unfollow(user._id);
      setFollowingThem(false);
      setFollowers((current) => current.filter((person) => person._id !== currentUser._id));
    } else {
      await followClient.follow(user._id);
      setFollowingThem(true);
      setFollowers((current) => [currentUser, ...current]);
    }
  };

  if (!ready || (!profileId && !currentUser)) return <p>Loading...</p>;
  if (!user) return <p>That profile is not available.</p>;

  const setField = (key: keyof User, value: string | boolean | string[]) => {
    setForm((current) => (current ? { ...current, [key]: value } : current));
  };

  return (
    <div>
      <div className={`${card} flex flex-wrap items-start justify-between gap-3 px-6 py-5`}>
        <div>
          <h1 className="text-3xl text-ink">{displayName(user)}</h1>
          <p className="mt-2">
            <RoleBadge>{roleLabel(user.role)}</RoleBadge>
          </p>
          {user.location && !isPrivate && <p className="mt-2 text-sm text-stone-600">{user.location}</p>}
        </div>
        {!owner && (
          <PrimaryButton onClick={toggleFollow}>{followingThem ? "Unfollow" : "Follow"}</PrimaryButton>
        )}
      </div>

      {owner && form && (
        <Section title="Your information">
          <ErrorText>{error}</ErrorText>
          <Field id="username" label="Username">
            <input id="username" className={control} value={form.username} readOnly placeholder="username" />
          </Field>
          <PasswordField id="new-password" label="New password" value={password} placeholder="Leave blank to keep the current password" onChange={setPassword} />
          <Field id="firstName" label="First name">
            <input id="firstName" className={control} placeholder="First name" value={form.firstName ?? ""} onChange={(event) => setField("firstName", event.target.value)} />
          </Field>
          <Field id="lastName" label="Last name">
            <input id="lastName" className={control} placeholder="Last name" value={form.lastName ?? ""} onChange={(event) => setField("lastName", event.target.value)} />
          </Field>
          <Field id="email" label="Email">
            <input id="email" className={control} placeholder="you@example.com" value={form.email ?? ""} onChange={(event) => setField("email", event.target.value)} />
          </Field>
          <Field id="phone" label="Phone">
            <input id="phone" className={control} placeholder="617-555-0100" value={form.phone ?? ""} onChange={(event) => setField("phone", event.target.value)} />
          </Field>
          <Field id="bio" label="Bio">
            <textarea id="bio" className={`${control} min-h-24`} placeholder="What you do" value={form.bio ?? ""} onChange={(event) => setField("bio", event.target.value)} />
          </Field>
          <Field id="location" label="Location">
            <input id="location" className={control} placeholder="City" value={form.location ?? ""} onChange={(event) => setField("location", event.target.value)} />
          </Field>
          <Field id="visibility" label="Profile visibility">
            <select id="visibility" className={control} value={form.profileVisibility ?? "PUBLIC"} onChange={(event) => setField("profileVisibility", event.target.value)}>
              <option value="" disabled>
                Public or private
              </option>
              <option value="PUBLIC">Public</option>
              <option value="PRIVATE">Private</option>
            </select>
          </Field>
          {form.role === "ARTIST" && (
            <>
              <Field id="stageName" label="Stage name">
                <input id="stageName" className={control} placeholder="Stage name" value={form.stageName ?? ""} onChange={(event) => setField("stageName", event.target.value)} />
              </Field>
              <Field id="genres" label="Genres">
                <input id="genres" className={control} placeholder="R&B, Soul" value={genreText} onChange={(event) => setGenreText(event.target.value)} />
              </Field>
              <Field id="instruments" label="Instruments">
                <input id="instruments" className={control} placeholder="voice, piano" value={instrumentText} onChange={(event) => setInstrumentText(event.target.value)} />
              </Field>
              <label className="mb-3 flex items-center gap-2 text-sm">
                <input type="checkbox" placeholder="Open to work" checked={Boolean(form.seeking)} onChange={(event) => setField("seeking", event.target.checked)} />
                Open to work
              </label>
            </>
          )}
          {form.role === "PRODUCER" && (
            <>
              <Field id="studioName" label="Studio">
                <input id="studioName" className={control} placeholder="Studio name" value={form.studioName ?? ""} onChange={(event) => setField("studioName", event.target.value)} />
              </Field>
              <Field id="daw" label="DAW">
                <input id="daw" className={control} placeholder="Ableton Live" value={form.daw ?? ""} onChange={(event) => setField("daw", event.target.value)} />
              </Field>
              <Field id="specialties" label="Specialties">
                <input id="specialties" className={control} placeholder="mixing, production" value={specialtyText} onChange={(event) => setSpecialtyText(event.target.value)} />
              </Field>
            </>
          )}
          {form.role === "INDUSTRY" && (
            <>
              <Field id="organization" label="Organization">
                <input id="organization" className={control} placeholder="Organization" value={form.organization ?? ""} onChange={(event) => setField("organization", event.target.value)} />
              </Field>
              <Field id="jobTitle" label="Job title">
                <input id="jobTitle" className={control} placeholder="A&R" value={form.jobTitle ?? ""} onChange={(event) => setField("jobTitle", event.target.value)} />
              </Field>
              <Field id="focusArea" label="Focus">
                <input id="focusArea" className={control} placeholder="A&R, management, booking, or sync" value={form.focusArea ?? ""} onChange={(event) => setField("focusArea", event.target.value)} />
              </Field>
            </>
          )}
          <PrimaryButton onClick={save}>Save profile</PrimaryButton>
        </Section>
      )}

      {!owner && (
        <Section title="About">
          {user.bio && <p>{user.bio}</p>}
          {!isPrivate && user.role === "ARTIST" && (
            <p className="mt-2 text-sm text-stone-700">
              {user.stageName} · {(user.genres ?? []).join(", ")} · {(user.instruments ?? []).join(", ")}
              {user.seeking ? " · Open to work" : ""}
            </p>
          )}
          {!isPrivate && user.role === "PRODUCER" && (
            <p className="mt-2 text-sm text-stone-700">
              {user.studioName} · {user.daw} · {(user.specialties ?? []).join(", ")}
            </p>
          )}
          {!isPrivate && user.role === "INDUSTRY" && (
            <p className="mt-2 text-sm text-stone-700">
              {user.organization} · {user.jobTitle} · {user.focusArea}
            </p>
          )}
        </Section>
      )}

      {isPrivate && <p className="mt-6 text-sm text-stone-600">This profile is private.</p>}

      {!isPrivate && (
        <>
          <Section title="Portfolio">
            {owner && (
              <div className={`mb-4 ${card} p-3`}>
                <Field id="item-title" label="Title">
                  <input id="item-title" className={control} placeholder="Track or project" value={draft.title} onChange={(event) => setDraft({ ...draft, title: event.target.value })} />
                </Field>
                <Field id="item-description" label="Description">
                  <input id="item-description" className={control} placeholder="Short description" value={draft.description} onChange={(event) => setDraft({ ...draft, description: event.target.value })} />
                </Field>
                <Field id="item-role" label="Your role">
                  <input id="item-role" className={control} placeholder="Writer, vocalist, mixer" value={draft.roleOnTrack} onChange={(event) => setDraft({ ...draft, roleOnTrack: event.target.value })} />
                </Field>
                <Field id="item-year" label="Year">
                  <input id="item-year" className={`${control} text-right tabular-nums`} placeholder="2026" value={draft.year} onChange={(event) => setDraft({ ...draft, year: event.target.value })} />
                </Field>
                <div className="flex flex-wrap gap-2">
                  <PrimaryButton onClick={saveItem}>{editingId ? "Save changes" : "Add to portfolio"}</PrimaryButton>
                  {editingId && (
                    <button type="button" className="rounded-md border border-stone-300 px-4 py-2 text-sm" onClick={clearDraft}>
                      Cancel
                    </button>
                  )}
                </div>
              </div>
            )}
            <ul className="space-y-2">
              {portfolio.map((item) => (
                <li key={item._id} className={`${card} p-3`}>
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="font-medium">{item.title}</p>
                      <p className="text-sm text-stone-600">{item.roleOnTrack}</p>
                      {item.description && <p className="mt-1 text-sm">{item.description}</p>}
                      {item.itunesId && (
                        <Link href={`/details/${item.itunesId}`} className="text-sm underline">
                          View track
                        </Link>
                      )}
                    </div>
                    <span className="text-right tabular-nums">{item.year ?? ""}</span>
                  </div>
                  {owner && (
                    <div className="mt-2 flex gap-3">
                      <button type="button" className="text-sm underline" onClick={() => startEdit(item)}>
                        Edit
                      </button>
                      <button type="button" className="text-sm underline" onClick={() => removeItem(item._id)}>
                        Delete
                      </button>
                    </div>
                  )}
                </li>
              ))}
              {portfolio.length === 0 && <li>No portfolio items yet.</li>}
            </ul>
          </Section>

          <PeopleList title="Following" people={following} />
          <PeopleList title="Followers" people={followers} />

          <Section title="Saved catalog artists">
            <p className="mb-2 text-sm text-stone-600">
              These are MusicBrainz listings, not music-network profiles.
            </p>
            <ul className="space-y-2">
              {artistBookmarks.map((bookmark) => (
                <li key={bookmark._id}>
                  {bookmark.artist ? (
                    <Link href={`/artists/${bookmark.artist.mbid}`} className="underline">
                      {bookmark.artist.name}
                    </Link>
                  ) : (
                    "Saved artist"
                  )}
                </li>
              ))}
              {artistBookmarks.length === 0 && <li>No catalog artists saved yet.</li>}
            </ul>
          </Section>

          <Section title="Bookmarks">
            <ul className="space-y-2">
              {bookmarks.map((bookmark) => (
                <li key={bookmark._id}>
                  {bookmark.track ? (
                    <Link href={`/details/${bookmark.track.itunesId}`} className="underline">
                      {bookmark.track.name} — {bookmark.track.artistName}
                    </Link>
                  ) : (
                    "Saved track"
                  )}
                </li>
              ))}
              {bookmarks.length === 0 && <li>No bookmarks yet.</li>}
            </ul>
          </Section>

          {user.role !== "ARTIST" && (
            <Section title="Opportunities">
              <ul className="space-y-2">
                {opportunities.map((opportunity) => (
                  <li key={opportunity._id} className="flex justify-between gap-3">
                    <Link href={`/opportunities/${opportunity._id}`} className="underline">
                      {opportunity.title}
                    </Link>
                    <span className="text-right tabular-nums">{formatMoney(opportunity.compensation)}</span>
                  </li>
                ))}
                {opportunities.length === 0 && <li>No opportunities posted.</li>}
              </ul>
            </Section>
          )}

          <Section title="Reviews">
            <ul className="space-y-2">
              {reviews.map((review) => (
                <li key={review._id}>
                  <Link href={`/details/${review.itunesId}`} className="underline">
                    {review.track?.name || "Track"}
                  </Link>
                  <p className="text-sm">{review.body}</p>
                </li>
              ))}
              {reviews.length === 0 && <li>No reviews yet.</li>}
            </ul>
          </Section>

          {owner && (
            <p className="mt-6 text-sm">
              <Link href="/applications" className="underline">
                View applications
              </Link>
            </p>
          )}
        </>
      )}
    </div>
  );
}

function PeopleList({ title, people }: { title: string; people: User[] }) {
  return (
    <Section title={title}>
      <ul className="space-y-1">
        {people.map((person) => (
          <li key={person._id}>
            <Link href={`/profile/${person._id}`} className="underline">
              {displayName(person)}
            </Link>
            <span className="ml-2 text-sm text-stone-500">{roleLabel(person.role)}</span>
          </li>
        ))}
        {people.length === 0 && <li>None yet.</li>}
      </ul>
    </Section>
  );
}
