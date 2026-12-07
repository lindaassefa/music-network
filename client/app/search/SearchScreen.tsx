"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { itemName, searchItunes, type ItunesItem } from "../(music-network)/itunes/client";
import { ErrorText, Field, PrimaryButton, card, control } from "../(music-network)/ui";

export default function SearchScreen() {
  const router = useRouter();
  const params = useSearchParams();
  const criteria = params.get("criteria") || "";
  const entity = params.get("entity") || "song";
  const offset = Math.max(0, Number(params.get("offset") || 0) || 0);
  const [term, setTerm] = useState(criteria);
  const [kind, setKind] = useState(entity);
  const [results, setResults] = useState<ItunesItem[]>([]);
  const [hasMore, setHasMore] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(Boolean(criteria));

  useEffect(() => {
    setTerm(criteria);
    setKind(entity);
    if (!criteria) {
      setResults([]);
      setHasMore(false);
      setLoading(false);
      return;
    }
    let ignore = false;
    setLoading(true);
    setError("");
    searchItunes(criteria, entity, offset)
      .then((data) => {
        if (ignore) return;
        setResults(data.results);
        setHasMore(Boolean(data.hasMore));
      })
      .catch(() => {
        if (!ignore) setError("Search did not reach iTunes. Check that the server is running.");
      })
      .finally(() => {
        if (!ignore) setLoading(false);
      });
    return () => {
      ignore = true;
    };
  }, [criteria, entity, offset]);

  const submit = () => {
    const next = term.trim();
    if (!next) return;
    router.push(`/search?criteria=${encodeURIComponent(next)}&entity=${kind}&offset=0`);
  };

  const go = (nextOffset: number) => {
    router.push(`/search?criteria=${encodeURIComponent(criteria)}&entity=${entity}&offset=${nextOffset}`);
  };

  return (
    <div>
      <h1 className="text-3xl text-ink">Search music</h1>
      <p className="mb-5 mt-2 text-sm text-stone-600">Results come from the iTunes Search API.</p>
      <ErrorText>{error}</ErrorText>
      <form
        className="mb-6 grid gap-3 sm:grid-cols-[1fr_180px_auto] sm:items-end"
        onSubmit={(event) => {
          event.preventDefault();
          submit();
        }}
      >
        <Field id="criteria" label="Search">
          <input
            id="criteria"
            value={term}
            placeholder="Artist, song, or album"
            onChange={(event) => setTerm(event.target.value)}
            className={control}
          />
        </Field>
        <Field id="entity" label="Type">
          <select id="entity" value={kind} onChange={(event) => setKind(event.target.value)} className={control}>
            <option value="" disabled>
              Song, album, or artist
            </option>
            <option value="song">Song</option>
            <option value="album">Album</option>
            <option value="musicArtist">Artist</option>
          </select>
        </Field>
        <PrimaryButton type="submit">Search</PrimaryButton>
      </form>
      {loading && <p>Searching iTunes...</p>}
      {!loading && criteria && results.length === 0 && !error && <p>No results for “{criteria}”.</p>}
      <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {results.map((item) => (
          <li key={item.itunesId}>
            <Link
              href={`/details/${item.itunesId}?${new URLSearchParams({
                criteria,
                entity,
                offset: String(offset),
              }).toString()}`}
              className={`${card} block h-full p-3 transition hover:-translate-y-0.5`}
            >
              {item.artworkUrl100 && (
                <div className="mb-3 flex h-28 items-end rounded-xl bg-[#ffe0b8] p-3">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={item.artworkUrl100} alt="" className="h-20 w-20 rounded-lg shadow-md" />
                </div>
              )}
              <p className="font-display text-lg leading-snug text-ink">{itemName(item)}</p>
              <p className="text-sm text-stone-600">{item.artistName}</p>
              {item.collectionName && item.trackName && (
                <p className="text-sm text-stone-600">{item.collectionName}</p>
              )}
              <p className="mt-3 text-sm tabular-nums text-stone-500">
                {item.reviewCount ?? 0} reviews · {item.bookmarkCount ?? 0} bookmarks
              </p>
            </Link>
          </li>
        ))}
      </ul>
      {!loading && (offset > 0 || hasMore) && (
        <div className="mt-4 flex items-center justify-between text-sm">
          <button type="button" className="underline disabled:text-stone-400" disabled={offset === 0} onClick={() => go(Math.max(0, offset - 12))}>
            Previous
          </button>
          <span className="tabular-nums">Page {offset / 12 + 1}</span>
          <button type="button" className="underline disabled:text-stone-400" disabled={!hasMore} onClick={() => go(offset + 12)}>
            Next
          </button>
        </div>
      )}
    </div>
  );
}
