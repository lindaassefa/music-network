import type { Express, Request, Response } from "express";
import { param, requireUser, toPublic } from "../auth";
import ActivitiesDao from "../Activities/dao";
import OpportunitiesDao from "../Opportunities/dao";
import UsersDao from "../Users/dao";
import ApplicationsDao, { type ApplicationRecord } from "./dao";

export default function ApplicationRoutes(app: Express) {
  const dao = ApplicationsDao();
  const opportunitiesDao = OpportunitiesDao();
  const usersDao = UsersDao();
  const activities = ActivitiesDao();

  const decorate = async (rows: ApplicationRecord[]) => {
    return Promise.all(
      rows.map(async (row) => {
        const opportunity = await opportunitiesDao.findById(row.opportunity);
        const applicant = await usersDao.findUserById(row.applicant);
        return {
          ...row,
          opportunity,
          applicant: toPublic(applicant),
        };
      }),
    );
  };

  const listForOpportunity = async (req: Request, res: Response) => {
    const current = requireUser(req, res);
    if (!current) return;
    const opportunity = await opportunitiesDao.findById(param(req, "opportunityId"));
    if (!opportunity) {
      res.status(404).json({ message: "Opportunity not found." });
      return;
    }
    if (opportunity.postedBy !== current._id) {
      res.status(403).json({ message: "Only the poster can see applicants." });
      return;
    }
    res.json(await decorate(await dao.findByOpportunity(opportunity._id)));
  };

  const apply = async (req: Request, res: Response) => {
    const current = requireUser(req, res);
    if (!current) return;
    if (current.role !== "ARTIST") {
      res.status(403).json({ message: "Only artists can apply." });
      return;
    }
    const opportunity = await opportunitiesDao.findById(param(req, "opportunityId"));
    if (!opportunity || opportunity.status !== "OPEN") {
      res.status(404).json({ message: "That opportunity is not open." });
      return;
    }
    const existing = await dao.findOne(opportunity._id, current._id);
    if (existing) {
      res.status(400).json({ message: "You already applied to this opportunity." });
      return;
    }
    const message = String(req.body?.message ?? "").trim();
    if (!message) {
      res.status(400).json({ message: "Write a short note with your application." });
      return;
    }
    const created = await dao.createApplication({
      opportunity: opportunity._id,
      applicant: current._id,
      message,
    });
    await activities.record(
      current._id,
      "APPLIED",
      "Application",
      created._id,
      `${current.firstName ?? current.username} applied to “${opportunity.title}”.`,
    );
    res.json(created);
  };

  const update = async (req: Request, res: Response) => {
    const current = requireUser(req, res);
    if (!current) return;
    const application = await dao.findById(param(req, "applicationId"));
    if (!application) {
      res.status(404).json({ message: "Application not found." });
      return;
    }
    const opportunity = await opportunitiesDao.findById(application.opportunity);
    if (!opportunity || opportunity.postedBy !== current._id) {
      res.status(403).json({ message: "Only the poster can update an application." });
      return;
    }
    const status = req.body?.status;
    if (status !== "ACCEPTED" && status !== "DECLINED") {
      res.status(400).json({ message: "Status must be accepted or declined." });
      return;
    }
    res.json(await dao.updateStatus(application._id, status));
  };

  const mine = async (req: Request, res: Response) => {
    const current = requireUser(req, res);
    if (!current) return;
    const userId = param(req, "userId");
    if (current._id !== userId) {
      res.status(403).json({ message: "You can only view your own applications." });
      return;
    }
    if (current.role === "ARTIST") {
      res.json(await decorate(await dao.findByApplicant(userId)));
      return;
    }
    const posts = await opportunitiesDao.findByPoster(userId);
    res.json(await decorate(await dao.findByOpportunities(posts.map((post) => post._id))));
  };

  const withdraw = async (req: Request, res: Response) => {
    const current = requireUser(req, res);
    if (!current) return;
    const application = await dao.findById(param(req, "applicationId"));
    if (!application) {
      res.status(404).json({ message: "Application not found." });
      return;
    }
    if (application.applicant !== current._id) {
      res.status(403).json({ message: "You can only withdraw your own application." });
      return;
    }
    if (application.status !== "PENDING") {
      res.status(400).json({ message: "Only a pending application can be withdrawn." });
      return;
    }
    await dao.deleteApplication(application._id);
    res.sendStatus(200);
  };

  app.get("/api/opportunities/:opportunityId/applications", listForOpportunity);
  app.post("/api/opportunities/:opportunityId/applications", apply);
  app.put("/api/applications/:applicationId", update);
  app.delete("/api/applications/:applicationId", withdraw);
  app.get("/api/users/:userId/applications", mine);
}
