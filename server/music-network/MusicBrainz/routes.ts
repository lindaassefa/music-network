import type { Express, Request, Response } from "express";
import { CatalogError, musicbrainz } from "../musicbrainz";

const PAGE = 12;

type MbArtist = {
  id?: string;
  name?: string;
  "sort-name"?: string;
  disambiguation?: string;
  type?: string;
  country?: string;
  score?: number;
  tags?: { name?: string; count?: number }[];
  genres?: { name?: string; count?: number }[];
  relations?: {
    type?: string;
    artist?: { id?: string; name?: string };
  }[];
};

type MbReleaseGroup = {
  id?: string;
  title?: string;
  "primary-type"?: string;
  "first-release-date"?: string;
};

function pageOffset(value: unknown) {
  const offset = Number(value ?? 0);
  if (!Number.isFinite(offset) || offset < 0) return 0;
  return Math.floor(offset);
}

function genresFrom(artist: MbArtist) {
  const names = [...(artist.genres ?? []), ...(artist.tags ?? [])]
    .sort((left, right) => (right.count ?? 0) - (left.count ?? 0))
    .map((item) => item.name)
    .filter((name): name is string => Boolean(name));
  return [...new Set(names)].slice(0, 8);
}

function summary(artist: MbArtist) {
  return {
    mbid: artist.id,
    name: artist.name,
    sortName: artist["sort-name"] || "",
    disambiguation: artist.disambiguation || "",
    artistType: artist.type || "",
    country: artist.country || "",
  };
}

async function send<T>(res: Response, task: () => Promise<T>) {
  try {
    res.json(await task());
  } catch (error) {
    const status = error instanceof CatalogError ? error.status : 502;
    const message = error instanceof Error ? error.message : "MusicBrainz request failed.";
    res.status(status).json({ message });
  }
}

export default function MusicBrainzRoutes(app: Express) {
  const search = async (req: Request, res: Response) => {
    const query = String(req.query.query ?? "").trim();
    const offset = pageOffset(req.query.offset);
    if (!query) {
      res.json({ count: 0, offset: 0, limit: PAGE, artists: [] });
      return;
    }
    const term = query.replaceAll('"', "");
    await send(res, async () => {
      const data = await musicbrainz<{ count?: number; artists?: MbArtist[] }>(
        `artist/?query=${encodeURIComponent(`artist:"${term}"`)}&fmt=json&limit=${PAGE}&offset=${offset}`,
      );
      return {
        count: data.count ?? 0,
        offset,
        limit: PAGE,
        artists: (data.artists ?? []).map(summary),
      };
    });
  };

  const artist = async (req: Request, res: Response) => {
    const mbid = String(req.params.mbid);
    await send(res, async () => {
      const data = await musicbrainz<MbArtist>(
        `artist/${encodeURIComponent(mbid)}?inc=genres+tags+artist-rels&fmt=json`,
      );
      if (!data.id) {
        throw new CatalogError(404, "MusicBrainz did not return that artist.");
      }
      const credits = (data.relations ?? [])
        .filter((relation) => relation.artist?.id && relation.artist.name)
        .slice(0, 12)
        .map((relation) => ({
          mbid: relation.artist?.id,
          name: relation.artist?.name,
          type: relation.type || "credit",
        }));
      return {
        ...summary(data),
        genres: genresFrom(data),
        credits,
      };
    });
  };

  const releases = async (req: Request, res: Response) => {
    const mbid = String(req.params.mbid);
    const offset = pageOffset(req.query.offset);
    await send(res, async () => {
      const data = await musicbrainz<{
        count?: number;
        "release-group-count"?: number;
        "release-groups"?: MbReleaseGroup[];
      }>(
        `release-group?artist=${encodeURIComponent(mbid)}&fmt=json&limit=${PAGE}&offset=${offset}`,
      );
      return {
        count: data["release-group-count"] ?? data.count ?? 0,
        offset,
        limit: PAGE,
        releases: (data["release-groups"] ?? []).map((group) => ({
          mbid: group.id,
          title: group.title,
          primaryType: group["primary-type"] || "",
          firstReleaseDate: group["first-release-date"] || "",
        })),
      };
    });
  };

  app.get("/api/musicbrainz/artists", search);
  app.get("/api/musicbrainz/artists/:mbid/releases", releases);
  app.get("/api/musicbrainz/artists/:mbid", artist);
}
