import type { Express, Request, Response } from "express";
import { param, profileIsHidden, requireUser, sessionUser, toPublic } from "../auth";
import ActivitiesDao from "../Activities/dao";
import ApplicationsDao from "../Applications/dao";
import UsersDao from "../Users/dao";
import OpportunitiesDao, { type OpportunityRecord } from "./dao";

const withPoster = async (
  rows: OpportunityRecord[],
  usersDao: ReturnType<typeof UsersDao>,
  viewerId?: string,
) => {
  return Promise.all(
    rows.map(async (row) => {
      const poster = await usersDao.findUserById(row.postedBy);
      const visible =
        poster && viewerId === poster._id ? { ...poster, password: undefined } : toPublic(poster);
      return { ...row, poster: visible };
    }),
  );
};

export default function OpportunityRoutes(app: Express) {
  const dao = OpportunitiesDao();
  const usersDao = UsersDao();
  const applicationsDao = ApplicationsDao();
  const activities = ActivitiesDao();

  const list = async (req: Request, res: Response) => {
    const postedBy = req.query.postedBy ? String(req.query.postedBy) : "";
    if (postedBy) {
      const poster = await usersDao.findUserById(postedBy);
      if (profileIsHidden(poster, sessionUser(req)?._id)) {
        res.json([]);
        return;
      }
    }
    const rows = postedBy ? await dao.findByPoster(postedBy) : await dao.findOpen();
    res.json(await withPoster(rows, usersDao, sessionUser(req)?._id));
  };

  const create = async (req: Request, res: Response) => {
    const current = requireUser(req, res);
    if (!current) return;
    if (current.role !== "PRODUCER" && current.role !== "INDUSTRY") {
      res.status(403).json({ message: "Only producers and industry professionals can post opportunities." });
      return;
    }
    const title = String(req.body?.title ?? "").trim();
    const rawCompensation = req.body?.compensation;
    const compensationText = typeof rawCompensation === "number" ? String(rawCompensation) : String(rawCompensation ?? "").trim();
    const compensation = Number(compensationText);
    if (!title || compensationText === "" || Number.isNaN(compensation)) {
      res.status(400).json({ message: "Title and compensation are required." });
      return;
    }
    const kind = current.role === "PRODUCER" ? "COLLABORATION" : "PROFESSIONAL";
    const created = await dao.createOpportunity({
      postedBy: current._id,
      title,
      description: req.body?.description ?? "",
      kind,
      genres: Array.isArray(req.body?.genres) ? req.body.genres : [],
      compensation,
      deadline: req.body?.deadline,
    });
    await activities.record(
      current._id,
      "POSTED_OPPORTUNITY",
      "Opportunity",
      created._id,
      `${current.firstName ?? current.username} posted “${created.title}”.`,
    );
    res.json(created);
  };

  const details = async (req: Request, res: Response) => {
    const opportunity = await dao.findById(param(req, "opportunityId"));
    if (!opportunity) {
      res.status(404).json({ message: "Opportunity not found." });
      return;
    }
    const [withPeople] = await withPoster([opportunity], usersDao, sessionUser(req)?._id);
    res.json(withPeople);
  };

  const update = async (req: Request, res: Response) => {
    const current = requireUser(req, res);
    if (!current) return;
    const opportunity = await dao.findById(param(req, "opportunityId"));
    if (!opportunity) {
      res.status(404).json({ message: "Opportunity not found." });
      return;
    }
    if (opportunity.postedBy !== current._id) {
      res.status(403).json({ message: "You can only edit your own opportunities." });
      return;
    }
    res.json(await dao.updateOpportunity(opportunity._id, req.body ?? {}));
  };

  const remove = async (req: Request, res: Response) => {
    const current = requireUser(req, res);
    if (!current) return;
    const opportunity = await dao.findById(param(req, "opportunityId"));
    if (!opportunity) {
      res.status(404).json({ message: "Opportunity not found." });
      return;
    }
    if (opportunity.postedBy !== current._id) {
      res.status(403).json({ message: "You can only delete your own opportunities." });
      return;
    }
    await applicationsDao.deleteByOpportunity(opportunity._id);
    await activities.deleteByObject("Opportunity", opportunity._id);
    await dao.deleteOpportunity(opportunity._id);
    res.sendStatus(200);
  };

  app.get("/api/opportunities", list);
  app.post("/api/opportunities", create);
  app.get("/api/opportunities/:opportunityId", details);
  app.put("/api/opportunities/:opportunityId", update);
  app.delete("/api/opportunities/:opportunityId", remove);
}
