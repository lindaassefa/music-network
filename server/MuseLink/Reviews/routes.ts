import type { Express, Request, Response } from "express";
import { param, profileIsHidden, requireUser, sessionUser, toPublic } from "../auth";
import ActivitiesDao from "../Activities/dao";
import { snapshotOf } from "../Itunes/routes";
import TracksDao from "../Tracks/dao";
import UsersDao from "../Users/dao";
import ReviewsDao from "./dao";

export default function ReviewRoutes(app: Express) {
  const dao = ReviewsDao();
  const tracksDao = TracksDao();
  const usersDao = UsersDao();
  const activities = ActivitiesDao();

  const list = async (req: Request, res: Response) => {
    const reviews = await dao.findByItunesId(param(req, "itunesId"));
    const withAuthors = await Promise.all(
      reviews.map(async (review) => ({
        ...review,
        author: toPublic(await usersDao.findUserById(review.author)),
      })),
    );
    res.json(withAuthors);
  };

  const byAuthor = async (req: Request, res: Response) => {
    const userId = param(req, "userId");
    const owner = await usersDao.findUserById(userId);
    if (profileIsHidden(owner, sessionUser(req)?._id)) {
      res.json([]);
      return;
    }
    const reviews = await dao.findByAuthor(userId);
    const withTracks = await Promise.all(
      reviews.map(async (review) => ({
        ...review,
        track: await tracksDao.findByItunesId(review.itunesId),
      })),
    );
    res.json(withTracks);
  };

  const create = async (req: Request, res: Response) => {
    const current = requireUser(req, res);
    if (!current) return;
    const body = String(req.body?.body ?? "").trim();
    if (!body) {
      res.status(400).json({ message: "Write a review before you post it." });
      return;
    }
    const itunesId = param(req, "itunesId");
    const snapshot = req.body?.track ? snapshotOf(req.body.track) : null;
    const track = await tracksDao.upsert(
      snapshot?.itunesId
        ? snapshot
        : { itunesId, name: req.body?.name ?? "Track", artistName: req.body?.artistName ?? "" },
    );
    const created = await dao.createReview({
      author: current._id,
      track: track._id,
      itunesId,
      body,
    });
    await activities.record(
      current._id,
      "REVIEWED",
      "Review",
      created._id,
      `${current.firstName ?? current.username} reviewed ${track.name ?? "a track"}.`,
    );
    res.json({ ...created, author: toPublic(current) });
  };

  const update = async (req: Request, res: Response) => {
    const current = requireUser(req, res);
    if (!current) return;
    const review = await dao.findById(param(req, "reviewId"));
    if (!review) {
      res.status(404).json({ message: "Review not found." });
      return;
    }
    if (review.author !== current._id) {
      res.status(403).json({ message: "You can only edit your own review." });
      return;
    }
    const body = String(req.body?.body ?? "").trim();
    if (!body) {
      res.status(400).json({ message: "Write a review before you save it." });
      return;
    }
    const updated = await dao.updateBody(review._id, body);
    res.json({ ...updated, author: toPublic(await usersDao.findUserById(current._id)) });
  };

  const remove = async (req: Request, res: Response) => {
    const current = requireUser(req, res);
    if (!current) return;
    const review = await dao.findById(param(req, "reviewId"));
    if (!review) {
      res.status(404).json({ message: "Review not found." });
      return;
    }
    if (review.author !== current._id) {
      res.status(403).json({ message: "You can only delete your own review." });
      return;
    }
    await dao.deleteReview(review._id);
    res.sendStatus(200);
  };

  app.get("/api/tracks/:itunesId/reviews", list);
  app.get("/api/users/:userId/reviews", byAuthor);
  app.post("/api/tracks/:itunesId/reviews", create);
  app.put("/api/reviews/:reviewId", update);
  app.delete("/api/reviews/:reviewId", remove);
}
