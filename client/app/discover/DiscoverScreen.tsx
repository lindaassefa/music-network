"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { catalogMessage, searchArtists, type CatalogArtist } from "../(music-network)/musicbrainz/client";
import { ErrorText, Field, PrimaryButton, card, control } from "../(music-network)/ui";

export default function DiscoverScreen() {
  const router = useRouter();
  const params = useSearchParams();
  const criteria = params.get("criteria") || "";
  const offset = Math.max(0, Number(params.get("offset") || 0) || 0);
  const [term, setTerm] = useState(criteria);
  const [artists, setArtists] = useState<CatalogArtist[]>([]);
  const [count, setCount] = useState(0);
  const [limit, setLimit] = useState(12);
  const [loading, setLoading] = useState(Boolean(criteria));
  const [error, setError] = useState("");

  useEffect(() => {
    setTerm(criteria);
    if (!criteria) {
      setArtists([]);
      setCount(0);
      setLoading(false);
      return;
    }
    let ignore = false;
    setLoading(true);
    setError("");
    searchArtists(criteria, offset)
      .then((data) => {
        if (ignore) return;
        setArtists(data.artists);
        setCount(data.count);
        setLimit(data.limit || 12);
      })
      .catch((err: unknown) => {
        if (!ignore) setError(catalogMessage(err));
      })
      .finally(() => {
        if (!ignore) setLoading(false);
      });
    return () => {
      ignore = true;
    };
  }, [criteria, offset]);

  const go = (nextOffset: number) => {
    router.push(`/discover?criteria=${encodeURIComponent(criteria)}&offset=${nextOffset}`);
  };

  return (
    <div>
      <h1 className="text-3xl text-ink">Discover artists</h1>
      <p className="mb-4 max-w-2xl text-sm text-stone-600">
        These listings come from MusicBrainz. They are not music-network profiles, and saving one does
        not create an account.
      </p>
      <ErrorText>{error}</ErrorText>
      <form
        className="mb-6 flex flex-wrap items-end gap-3"
        onSubmit={(event) => {
          event.preventDefault();
          const next = term.trim();
          if (!next) return;
          router.push(`/discover?criteria=${encodeURIComponent(next)}&offset=0`);
        }}
      >
        <div className="min-w-64 flex-1">
          <Field id="artist-search" label="Artist">
            <input
              id="artist-search"
              value={term}
              placeholder="Artist name"
              onChange={(event) => setTerm(event.target.value)}
              className={control}
            />
          </Field>
        </div>
        <PrimaryButton type="submit">Search</PrimaryButton>
      </form>
      {loading && <p>Searching MusicBrainz...</p>}
      {!loading && criteria && artists.length === 0 && !error && <p>No artists for “{criteria}”.</p>}
      <ul className="space-y-3">
        {artists.map((artist) => {
          const query = new URLSearchParams({
            ...(criteria ? { criteria } : {}),
            ...(offset ? { listOffset: String(offset) } : {}),
          }).toString();
          return (
          <li key={artist.mbid}>
            <Link
              href={query ? `/artists/${artist.mbid}?${query}` : `/artists/${artist.mbid}`}
              className={`${card} block p-4 transition hover:-translate-y-0.5`}
            >
              <p className="font-medium">{artist.name}</p>
              <p className="text-sm text-stone-600">
                {[artist.artistType, artist.country, artist.disambiguation].filter(Boolean).join(" · ")}
              </p>
              <p className="mt-2 text-xs uppercase tracking-wide text-stone-500">MusicBrainz listing</p>
            </Link>
          </li>
          );
        })}
      </ul>
      {!loading && count > limit && (
        <div className="mt-4 flex items-center justify-between text-sm">
          <button
            type="button"
            className="underline disabled:text-stone-400"
            disabled={offset === 0}
            onClick={() => go(Math.max(0, offset - limit))}
          >
            Previous
          </button>
          <span className="tabular-nums">
            {offset + 1}–{Math.min(offset + artists.length, count)} of {count}
          </span>
          <button
            type="button"
            className="underline disabled:text-stone-400"
            disabled={offset + limit >= count}
            onClick={() => go(offset + limit)}
          >
            Next
          </button>
        </div>
      )}
    </div>
  );
}
