import type { Express, Request, Response } from "express";
import BookmarksDao from "../Bookmarks/dao";
import ReviewsDao from "../Reviews/dao";
import TracksDao from "../Tracks/dao";

const entities = new Set(["song", "album", "musicArtist"]);

export function itunesIdOf(item: Record<string, unknown>) {
  return String(item.trackId || item.collectionId || item.artistId || "");
}

export function snapshotOf(item: Record<string, unknown>) {
  return {
    itunesId: itunesIdOf(item),
    kind: String(item.kind || item.wrapperType || "song"),
    name: String(item.trackName || item.collectionName || item.artistName || "Untitled"),
    artistName: String(item.artistName || ""),
    artworkUrl: String(item.artworkUrl100 || ""),
    collectionName: String(item.collectionName || ""),
  };
}

async function countsFor(ids: string[]) {
  const reviews = await ReviewsDao().findByItunesIds(ids);
  const tracks = await TracksDao().findByItunesIds(ids);
  const bookmarks = await BookmarksDao().countByTracks(tracks.map((track) => track._id));
  const trackByItunes = new Map(tracks.map((track) => [track.itunesId, track._id]));
  const reviewCount = new Map<string, number>();
  for (const review of reviews) {
    reviewCount.set(review.itunesId, (reviewCount.get(review.itunesId) ?? 0) + 1);
  }
  const bookmarkCount = new Map<string, number>();
  for (const bookmark of bookmarks) {
    bookmarkCount.set(bookmark.track, (bookmarkCount.get(bookmark.track) ?? 0) + 1);
  }
  return { reviewCount, bookmarkCount, trackByItunes };
}

export default function ItunesRoutes(app: Express) {
  const search = async (req: Request, res: Response) => {
    const term = String(req.query.term ?? "").trim();
    const entity = entities.has(String(req.query.entity)) ? String(req.query.entity) : "song";
    const offset = Math.min(200, Math.max(0, Math.floor(Number(req.query.offset ?? 0)) || 0));
    const limit = 12;
    if (!term) {
      res.json({ resultCount: 0, offset: 0, limit, hasMore: false, results: [] });
      return;
    }
    // iTunes ignores offset, so the server asks for the rows through this page and slices them.
    const fetchLimit = Math.min(200, offset + limit + 1);
    const url = `https://itunes.apple.com/search?term=${encodeURIComponent(term)}&entity=${entity}&limit=${fetchLimit}`;
    const response = await fetch(url);
    const data = (await response.json()) as { results?: Record<string, unknown>[] };
    const all = data.results ?? [];
    const results = all.slice(offset, offset + limit);
    const hasMore = all.length > offset + limit;
    const ids = results.map(itunesIdOf).filter(Boolean);
    const { reviewCount, bookmarkCount, trackByItunes } = await countsFor(ids);
    res.json({
      resultCount: results.length,
      offset,
      limit,
      hasMore,
      results: results.map((item) => {
        const itunesId = itunesIdOf(item);
        const trackId = trackByItunes.get(itunesId);
        return {
          ...item,
          itunesId,
          reviewCount: reviewCount.get(itunesId) ?? 0,
          bookmarkCount: trackId ? bookmarkCount.get(trackId) ?? 0 : 0,
        };
      }),
    });
  };

  const lookup = async (req: Request, res: Response) => {
    const itunesId = req.params.itunesId;
    const id = Array.isArray(itunesId) ? itunesId[0] : itunesId;
    const response = await fetch(`https://itunes.apple.com/lookup?id=${encodeURIComponent(id)}`);
    const data = (await response.json()) as { results?: Record<string, unknown>[] };
    const item = (data.results ?? []).find((result) => itunesIdOf(result) === id) ?? data.results?.[0];
    if (!item) {
      res.status(404).json({ message: "iTunes did not return that item." });
      return;
    }
    res.json({ ...item, itunesId: itunesIdOf(item) });
  };

  app.get("/api/itunes/search", search);
  app.get("/api/itunes/lookup/:itunesId", lookup);
}
