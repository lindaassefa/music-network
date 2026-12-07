import type { Express, Request, Response } from "express";
import { param, requireUser, sessionUser } from "../auth";
import ActivitiesDao from "../Activities/dao";
import CatalogArtistsDao from "../CatalogArtists/dao";
import UsersDao from "../Users/dao";
import ArtistBookmarksDao from "./dao";

export default function ArtistBookmarkRoutes(app: Express) {
  const dao = ArtistBookmarksDao();
  const artistsDao = CatalogArtistsDao();
  const usersDao = UsersDao();
  const activities = ActivitiesDao();

  const list = async (req: Request, res: Response) => {
    const userId = param(req, "userId");
    const owner = await usersDao.findUserById(userId);
    const viewer = sessionUser(req);
    if (owner?.profileVisibility === "PRIVATE" && viewer?._id !== userId) {
      res.json([]);
      return;
    }
    const rows = await dao.findByUser(userId);
    const bookmarks = [];
    for (const row of rows) {
      const artist = await artistsDao.findById(row.artist);
      bookmarks.push({ ...row, artist });
    }
    res.json(bookmarks);
  };

  const create = async (req: Request, res: Response) => {
    const current = requireUser(req, res);
    if (!current) return;
    const mbid = param(req, "mbid");
    const body = req.body?.artist ?? {};
    const artist = await artistsDao.upsert({
      mbid,
      name: body.name || "Unknown artist",
      sortName: body.sortName || "",
      disambiguation: body.disambiguation || "",
      artistType: body.artistType || "",
      country: body.country || "",
      genres: Array.isArray(body.genres) ? body.genres : [],
    });
    const existing = await dao.findOne(current._id, artist._id);
    if (existing) {
      res.json({ ...existing, artist });
      return;
    }
    const created = await dao.createBookmark(current._id, artist._id);
    await activities.record(
      current._id,
      "BOOKMARKED",
      "CatalogArtist",
      created._id,
      `${current.firstName ?? current.username} bookmarked the catalog artist ${artist.name}.`,
    );
    res.json({ ...created, artist });
  };

  const remove = async (req: Request, res: Response) => {
    const current = requireUser(req, res);
    if (!current) return;
    const artist = await artistsDao.findByMbid(param(req, "mbid"));
    if (artist) await dao.deleteBookmark(current._id, artist._id);
    res.sendStatus(200);
  };

  app.get("/api/users/:userId/artist-bookmarks", list);
  app.post("/api/artists/:mbid/bookmarks", create);
  app.delete("/api/artists/:mbid/bookmarks", remove);
}
