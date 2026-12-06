import type { Express, Request, Response } from "express";
import { param, requireUser, sessionUser } from "../auth";
import ActivitiesDao from "../Activities/dao";
import UsersDao from "../Users/dao";
import PortfolioDao from "./dao";

export default function PortfolioRoutes(app: Express) {
  const dao = PortfolioDao();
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
    res.json(await dao.findByUser(userId));
  };

  const create = async (req: Request, res: Response) => {
    const current = requireUser(req, res);
    if (!current) return;
    const userId = param(req, "userId");
    if (current._id !== userId) {
      res.status(403).json({ message: "You can only edit your own portfolio." });
      return;
    }
    if (!req.body?.title) {
      res.status(400).json({ message: "A portfolio item needs a title." });
      return;
    }
    const created = await dao.createItem({ ...req.body, user: userId });
    const itunesId = req.body?.itunesId ? String(req.body.itunesId) : "";
    await activities.record(
      userId,
      "ADDED_PORTFOLIO",
      itunesId ? "Track" : "PortfolioItem",
      itunesId || created._id,
      `${current.firstName ?? current.username} added “${created.title}” to their portfolio.`,
    );
    res.json(created);
  };

  const update = async (req: Request, res: Response) => {
    const current = requireUser(req, res);
    if (!current) return;
    const item = await dao.findById(param(req, "itemId"));
    if (!item) {
      res.status(404).json({ message: "Portfolio item not found." });
      return;
    }
    if (item.user !== current._id) {
      res.status(403).json({ message: "You can only edit your own portfolio." });
      return;
    }
    res.json(await dao.updateItem(item._id, req.body ?? {}));
  };

  const remove = async (req: Request, res: Response) => {
    const current = requireUser(req, res);
    if (!current) return;
    const item = await dao.findById(param(req, "itemId"));
    if (!item) {
      res.status(404).json({ message: "Portfolio item not found." });
      return;
    }
    if (item.user !== current._id) {
      res.status(403).json({ message: "You can only edit your own portfolio." });
      return;
    }
    await dao.deleteItem(item._id);
    res.sendStatus(200);
  };

  app.get("/api/users/:userId/portfolio", list);
  app.post("/api/users/:userId/portfolio", create);
  app.put("/api/portfolio/:itemId", update);
  app.delete("/api/portfolio/:itemId", remove);
}
