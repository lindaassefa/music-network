import type { Express, Request, Response } from "express";
import { param, requireUser, sessionUser } from "../auth";
import ActivitiesDao from "../Activities/dao";
import { snapshotOf } from "../Itunes/routes";
import TracksDao from "../Tracks/dao";
import UsersDao from "../Users/dao";
import BookmarksDao from "./dao";

export default function BookmarkRoutes(app: Express) {
  const dao = BookmarksDao();
  const tracksDao = TracksDao();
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
      const track = await tracksDao.findById(row.track);
      bookmarks.push({ ...row, track });
    }
    res.json(bookmarks);
  };

  const create = async (req: Request, res: Response) => {
    const current = requireUser(req, res);
    if (!current) return;
    const itunesId = param(req, "itunesId");
    const snapshot = req.body?.track ? snapshotOf(req.body.track) : null;
    const track = await tracksDao.upsert(
      snapshot?.itunesId
        ? { ...snapshot, itunesId }
        : { itunesId, name: req.body?.name ?? "Track", artistName: req.body?.artistName ?? "" },
    );
    const existing = await dao.findOne(current._id, track._id);
    if (existing) {
      res.json({ ...existing, track });
      return;
    }
    const created = await dao.createBookmark(current._id, track._id);
    await activities.record(
      current._id,
      "BOOKMARKED",
      "Bookmark",
      created._id,
      `${current.firstName ?? current.username} bookmarked ${track.name ?? "a track"}.`,
    );
    res.json({ ...created, track });
  };

  const remove = async (req: Request, res: Response) => {
    const current = requireUser(req, res);
    if (!current) return;
    const track = await tracksDao.findByItunesId(param(req, "itunesId"));
    if (track) await dao.deleteBookmark(current._id, track._id);
    res.sendStatus(200);
  };

  app.get("/api/users/:userId/bookmarks", list);
  app.post("/api/tracks/:itunesId/bookmarks", create);
  app.delete("/api/tracks/:itunesId/bookmarks", remove);
}
