import type { Express, Request, Response } from "express";
import { requireUser } from "../auth";
import ActivitiesDao from "./dao";

export default function ActivityRoutes(app: Express) {
  const dao = ActivitiesDao();

  const feed = async (_req: Request, res: Response) => {
    res.json(await dao.findPublic());
  };
  const mine = async (req: Request, res: Response) => {
    const current = requireUser(req, res);
    if (!current) return;
    res.json(await dao.findByActor(current._id));
  };

  app.get("/api/feed", feed);
  app.get("/api/feed/me", mine);
}
