import type { Express, Request, Response } from "express";
import { param, profileIsHidden, requireUser, sessionUser, toPublic } from "../auth";
import UsersDao from "../Users/dao";
import FollowsDao from "./dao";

export default function FollowRoutes(app: Express) {
  const dao = FollowsDao();
  const usersDao = UsersDao();

  const usersFor = async (ids: string[]) => {
    const users = await Promise.all(ids.map((id) => usersDao.findUserById(id)));
    return users.filter((user) => user).map((user) => toPublic(user));
  };

  const hidden = async (req: Request) => {
    const userId = param(req, "userId");
    const owner = await usersDao.findUserById(userId);
    return profileIsHidden(owner, sessionUser(req)?._id);
  };
  const following = async (req: Request, res: Response) => {
    if (await hidden(req)) {
      res.json([]);
      return;
    }
    const rows = await dao.findFollowing(param(req, "userId"));
    res.json(await usersFor(rows.map((row) => row.followee)));
  };
  const followers = async (req: Request, res: Response) => {
    if (await hidden(req)) {
      res.json([]);
      return;
    }
    const rows = await dao.findFollowers(param(req, "userId"));
    res.json(await usersFor(rows.map((row) => row.follower)));
  };
  const follow = async (req: Request, res: Response) => {
    const current = requireUser(req, res);
    if (!current) return;
    const followee = param(req, "userId");
    if (current._id === followee) {
      res.status(400).json({ message: "You cannot follow yourself." });
      return;
    }
    const person = await usersDao.findUserById(followee);
    if (!person) {
      res.status(404).json({ message: "User not found." });
      return;
    }
    const existing = await dao.findOne(current._id, followee);
    if (existing) {
      res.json(existing);
      return;
    }
    res.json(await dao.createFollow(current._id, followee));
  };
  const unfollow = async (req: Request, res: Response) => {
    const current = requireUser(req, res);
    if (!current) return;
    await dao.deleteFollow(current._id, param(req, "userId"));
    res.sendStatus(200);
  };

  app.get("/api/users/:userId/following", following);
  app.get("/api/users/:userId/followers", followers);
  app.post("/api/users/:userId/follows", follow);
  app.delete("/api/users/:userId/follows", unfollow);
}
