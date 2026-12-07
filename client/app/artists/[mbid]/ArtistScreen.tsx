"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { useAccountContext } from "../../(music-network)/account/AccountContext";
import * as bookmarkClient from "../../(music-network)/artistBookmarks/client";
import { formatDate } from "../../(music-network)/format";
import {
  catalogMessage,
  findArtist,
  findReleases,
  type CatalogArtist,
  type ReleaseGroup,
} from "../../(music-network)/musicbrainz/client";
import { ErrorText, PrimaryButton, Section, card } from "../../(music-network)/ui";

export default function ArtistScreen({ mbid }: { mbid: string }) {
  const router = useRouter();
  const params = useSearchParams();
  const offset = Math.max(0, Number(params.get("offset") || 0) || 0);
  const criteria = params.get("criteria") || "";
  const listOffset = params.get("listOffset") || "0";
  const backHref = criteria
    ? `/discover?${new URLSearchParams({ criteria, offset: listOffset }).toString()}`
    : "/discover";
  const withReturn = (id: string, releaseOffset = 0) => {
    const query = new URLSearchParams();
    if (criteria) query.set("criteria", criteria);
    if (listOffset && listOffset !== "0") query.set("listOffset", listOffset);
    if (releaseOffset) query.set("offset", String(releaseOffset));
    const text = query.toString();
    return `/artists/${id}${text ? `?${text}` : ""}`;
  };
  const { currentUser } = useAccountContext();
  const [artist, setArtist] = useState<CatalogArtist | null>(null);
  const [releases, setReleases] = useState<ReleaseGroup[]>([]);
  const [count, setCount] = useState(0);
  const [limit, setLimit] = useState(12);
  const [loading, setLoading] = useState(true);
  const [releasesLoading, setReleasesLoading] = useState(true);
  const [error, setError] = useState("");
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    let ignore = false;
    setLoading(true);
    setError("");
    findArtist(mbid)
      .then((data) => {
        if (!ignore) setArtist(data);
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
  }, [mbid]);

  useEffect(() => {
    let ignore = false;
    setReleasesLoading(true);
    findReleases(mbid, offset)
      .then((data) => {
        if (ignore) return;
        setReleases(data.releases);
        setCount(data.count);
        setLimit(data.limit || 12);
      })
      .catch((err: unknown) => {
        if (!ignore) setError(catalogMessage(err));
      })
      .finally(() => {
        if (!ignore) setReleasesLoading(false);
      });
    return () => {
      ignore = true;
    };
  }, [mbid, offset]);

  useEffect(() => {
    if (!currentUser) return;
    bookmarkClient.findArtistBookmarks(currentUser._id).then((rows) => {
      setSaved(rows.some((row) => row.artist?.mbid === mbid));
    }).catch(() => undefined);
  }, [currentUser, mbid]);

  const toggle = async () => {
    if (!currentUser || !artist) {
      router.push(`/login?return=${encodeURIComponent(withReturn(mbid, offset))}`);
      return;
    }
    if (saved) {
      await bookmarkClient.deleteArtistBookmark(mbid);
      setSaved(false);
    } else {
      await bookmarkClient.createArtistBookmark(mbid, artist);
      setSaved(true);
    }
  };

  if (loading) return <p>Loading artist from MusicBrainz...</p>;
  if (!artist) {
    return (
      <div>
        <ErrorText>{error || "MusicBrainz did not return that artist."}</ErrorText>
        <Link href={backHref} className="underline">Back to Discover</Link>
      </div>
    );
  }

  return (
    <div>
      <p className="mb-3 text-sm">
        <Link href={backHref} className="underline">Back to Discover</Link>
      </p>
      <p className="mb-2 text-xs font-medium uppercase tracking-[0.18em] text-pop">MusicBrainz listing</p>
      <h1 className="text-3xl text-ink">{artist.name}</h1>
      <p className="mt-1 text-stone-600">
        {[artist.artistType, artist.country, artist.disambiguation].filter(Boolean).join(" · ")}
      </p>
      <p className="mt-3 max-w-2xl text-sm">
        This is a public catalog record. It is not a music-network profile, and music-network does not create
        an account for this artist.
      </p>
      <ErrorText>{error}</ErrorText>
      <div className="mt-4">
        <PrimaryButton onClick={toggle}>{saved ? "Remove bookmark" : "Bookmark artist"}</PrimaryButton>
      </div>
      {artist.genres && artist.genres.length > 0 && (
        <Section title="Genres">
          <p>{artist.genres.join(", ")}</p>
        </Section>
      )}
      <Section title="Discography">
        {releasesLoading && <p>Loading releases...</p>}
        {!releasesLoading && releases.length === 0 && <p>No release groups were returned.</p>}
        <ul className="space-y-3">
          {releases.map((release) => (
            <li key={release.mbid} className={`${card} flex items-start justify-between gap-4 p-3`}>
              <div className="flex gap-3">
                {release.mbid && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={`https://coverartarchive.org/release-group/${release.mbid}/front-250`}
                    alt=""
                    className="h-16 w-16 rounded bg-stone-100 object-cover"
                    onError={(event) => {
                      event.currentTarget.style.display = "none";
                    }}
                  />
                )}
                <div>
                  <p className="font-medium">{release.title}</p>
                  <p className="text-sm text-stone-600">{release.primaryType}</p>
                </div>
              </div>
              <span className="text-right text-sm">{formatDate(release.firstReleaseDate)}</span>
            </li>
          ))}
        </ul>
        {!releasesLoading && count > limit && (
          <div className="mt-4 flex items-center justify-between text-sm">
            <button
              type="button"
              className="underline disabled:text-stone-400"
              disabled={offset === 0}
              onClick={() => router.push(withReturn(mbid, Math.max(0, offset - limit)))}
            >
              Previous
            </button>
            <span className="tabular-nums">
              {offset + 1}–{Math.min(offset + releases.length, count)} of {count}
            </span>
            <button
              type="button"
              className="underline disabled:text-stone-400"
              disabled={offset + limit >= count}
              onClick={() => router.push(withReturn(mbid, offset + limit))}
            >
              Next
            </button>
          </div>
        )}
      </Section>
      <Section title="Collaboration credits">
        {artist.credits && artist.credits.length > 0 ? (
          <ul className="space-y-2">
            {artist.credits.map((credit) => (
              <li key={`${credit.mbid ?? credit.name}-${credit.type}`}>
                {credit.mbid ? (
                  <Link href={withReturn(credit.mbid)} className="underline">
                    {credit.name}
                  </Link>
                ) : (
                  <span>{credit.name}</span>
                )}
                <span className="ml-2 text-sm text-stone-500">{credit.type}</span>
              </li>
            ))}
          </ul>
        ) : (
          <p>MusicBrainz did not list artist relationships for this record.</p>
        )}
      </Section>
    </div>
  );
}
