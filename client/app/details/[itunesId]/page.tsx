"use client";

import Link from "next/link";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { useAccountContext } from "../../(music-network)/account/AccountContext";
import * as bookmarkClient from "../../(music-network)/bookmarks/client";
import { displayName, formatDate, formatDuration } from "../../(music-network)/format";
import { itemName, lookupItunes, type ItunesItem } from "../../(music-network)/itunes/client";
import * as portfolioClient from "../../(music-network)/portfolio/client";
import * as reviewClient from "../../(music-network)/reviews/client";
import type { Review } from "../../(music-network)/reviews/client";
import { ErrorText, Field, PrimaryButton, Section, card, quietButton, control } from "../../(music-network)/ui";

function DetailsScreen() {
  const params = useParams<{ itunesId: string }>();
  const search = useSearchParams();
  const itunesId = params.itunesId;
  const router = useRouter();
  const { currentUser } = useAccountContext();
  const [item, setItem] = useState<ItunesItem | null>(null);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [body, setBody] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editBody, setEditBody] = useState("");
  const [error, setError] = useState("");
  const [saved, setSaved] = useState(false);
  const [inPortfolio, setInPortfolio] = useState(false);
  const criteria = search.get("criteria") || "";
  const backHref = criteria
    ? `/search?${new URLSearchParams({
        criteria,
        entity: search.get("entity") || "song",
        offset: search.get("offset") || "0",
      }).toString()}`
    : "/search";
  const returnPath = `/details/${itunesId}${search.toString() ? `?${search.toString()}` : ""}`;

  const load = () => {
    lookupItunes(itunesId).then(setItem).catch(() => setError("iTunes did not return that item."));
    reviewClient.findReviews(itunesId).then(setReviews).catch(() => setReviews([]));
  };

  useEffect(() => {
    load();
  }, [itunesId]);

  useEffect(() => {
    if (!currentUser) return;
    bookmarkClient.findBookmarks(currentUser._id).then((rows) => {
      setSaved(rows.some((row) => row.track?.itunesId === itunesId));
    }).catch(() => undefined);
    portfolioClient.findPortfolio(currentUser._id).then((rows) => {
      setInPortfolio(rows.some((row) => row.itunesId === itunesId));
    }).catch(() => undefined);
  }, [currentUser, itunesId]);

  const requireLogin = () => {
    router.push(`/login?return=${encodeURIComponent(returnPath)}`);
  };

  const toggleBookmark = async () => {
    if (!currentUser || !item) {
      requireLogin();
      return;
    }
    if (saved) {
      await bookmarkClient.deleteBookmark(itunesId);
      setSaved(false);
    } else {
      await bookmarkClient.createBookmark(itunesId, item);
      setSaved(true);
    }
  };

  const postReview = async () => {
    if (!currentUser || !item) {
      requireLogin();
      return;
    }
    if (!body.trim()) {
      setError("Write a review before you post it.");
      return;
    }
    setError("");
    const created = await reviewClient.createReview(itunesId, body.trim(), item);
    setReviews((current) => [created, ...current]);
    setBody("");
  };

  const saveReview = async (reviewId: string) => {
    if (!editBody.trim()) {
      setError("Write a review before you save it.");
      return;
    }
    setError("");
    const updated = await reviewClient.updateReview(reviewId, editBody.trim());
    setReviews((current) =>
      current.map((review) => (review._id === reviewId ? { ...review, body: updated.body } : review)),
    );
    setEditingId(null);
  };

  const removeReview = async (reviewId: string) => {
    await reviewClient.deleteReview(reviewId);
    setReviews((current) => current.filter((review) => review._id !== reviewId));
  };

  const addToPortfolio = async () => {
    if (!currentUser || !item) {
      requireLogin();
      return;
    }
    await portfolioClient.createPortfolioItem(currentUser._id, {
      title: itemName(item),
      description: `${item.artistName ?? ""}`.trim(),
      roleOnTrack: "Artist",
      itunesId,
      year: item.releaseDate ? new Date(item.releaseDate).getFullYear() : undefined,
    });
    setInPortfolio(true);
  };

  if (!item && error) {
    return (
      <div>
        <ErrorText>{error}</ErrorText>
        <Link href={backHref} className="underline">Back to search</Link>
      </div>
    );
  }
  if (!item) return <p>Loading...</p>;

  return (
    <div>
      <p className="mb-3 text-sm">
        <Link href={backHref} className="underline">Back to search</Link>
      </p>
      <div className={`${card} flex flex-wrap gap-5 p-5`}>
        {item.artworkUrl100 && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={item.artworkUrl100.replace("100x100", "200x200")} alt="" className="h-40 w-40 rounded-2xl shadow-md" />
        )}
        <div>
          <h1 className="text-3xl text-ink">{itemName(item)}</h1>
          <p className="mt-1">{item.artistName}</p>
          {item.collectionName && <p className="text-stone-600">{item.collectionName}</p>}
          <p className="mt-2 text-sm text-stone-600">
            {[item.primaryGenreName, formatDate(item.releaseDate), item.trackTimeMillis ? formatDuration(item.trackTimeMillis) : ""]
              .filter(Boolean)
              .join(" · ")}
          </p>
          {item.previewUrl && (
            <audio controls src={item.previewUrl} className="mt-3 w-full max-w-md">
              Audio preview
            </audio>
          )}
        </div>
      </div>
      <div className="mt-4 flex flex-wrap gap-2">
        <PrimaryButton onClick={toggleBookmark}>{saved ? "Remove bookmark" : "Bookmark"}</PrimaryButton>
        {currentUser?.role === "ARTIST" && !inPortfolio && (
          <button type="button" onClick={addToPortfolio} className={quietButton}>
            Add to portfolio
          </button>
        )}
      </div>
      <Section title="Reviews">
        <ErrorText>{error}</ErrorText>
        <Field id="review" label="Your review">
          <textarea
            id="review"
            value={body}
            placeholder="What stands out in this recording?"
            onChange={(event) => setBody(event.target.value)}
            className={`${control} min-h-24`}
          />
        </Field>
        <PrimaryButton onClick={postReview}>Post review</PrimaryButton>
        <ul className="mt-4 space-y-3">
          {reviews.map((review) => (
            <li key={review._id} className={`${card} p-4`}>
              {editingId === review._id ? (
                <div>
                  <textarea
                    value={editBody}
                    placeholder="Update your review"
                    onChange={(event) => setEditBody(event.target.value)}
                    className={`${control} min-h-24`}
                    aria-label="Edit review"
                  />
                  <div className="mt-2 flex gap-2">
                    <PrimaryButton onClick={() => saveReview(review._id)}>Save review</PrimaryButton>
                    <button type="button" className={quietButton} onClick={() => setEditingId(null)}>
                      Cancel
                    </button>
                  </div>
                </div>
              ) : (
                <p>{review.body}</p>
              )}
              <p className="mt-2 text-sm">
                {review.author ? (
                  <Link href={`/profile/${review.author._id}`} className="underline">
                    {displayName(review.author)}
                  </Link>
                ) : (
                  "Member"
                )}
                <span className="ml-2 text-stone-500">{formatDate(review.createdAt)}</span>
              </p>
              {currentUser && review.author?._id === currentUser._id && editingId !== review._id && (
                <div className="mt-2 flex gap-3">
                  <button
                    type="button"
                    className="text-sm underline"
                    onClick={() => {
                      setEditingId(review._id);
                      setEditBody(review.body);
                    }}
                  >
                    Edit
                  </button>
                  <button type="button" className="text-sm underline" onClick={() => removeReview(review._id)}>
                    Delete
                  </button>
                </div>
              )}
            </li>
          ))}
          {reviews.length === 0 && <li>No reviews yet.</li>}
        </ul>
      </Section>
    </div>
  );
}

export default function DetailsPage() {
  return (
    <Suspense fallback={<p>Loading...</p>}>
      <DetailsScreen />
    </Suspense>
  );
}
