import type { Express, Request, Response } from "express";
import { param, requireUser, sessionUser, toOwner, toPublic } from "../auth";
import type { Role, UserRecord } from "../types";
import UsersDao from "./dao";

const roles: Role[] = ["ARTIST", "PRODUCER", "INDUSTRY"];

const emailOk = (value: unknown) => {
  const email = String(value ?? "").trim();
  if (!email) return true;
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
};

const present = (user: UserRecord | null, viewerId?: string) => {
  if (!user) return null;
  if (viewerId && viewerId === user._id) return toOwner(user);
  return toPublic(user);
};

export default function UserRoutes(app: Express) {
  const dao = UsersDao();

  const signup = async (req: Request, res: Response) => {
    const { username, password, firstName, lastName, role } = req.body ?? {};
    if (!username || !password || !firstName || !lastName || !role) {
      res.status(400).json({ message: "Username, password, name, and role are required." });
      return;
    }
    if (!roles.includes(role)) {
      res.status(400).json({ message: "Choose Artist, Producer, or Industry professional." });
      return;
    }
    if (!emailOk(req.body?.email)) {
      res.status(400).json({ message: "Enter a valid email address." });
      return;
    }
    const existing = await dao.findUserByUsername(username);
    if (existing) {
      res.status(400).json({ message: "That username is already taken." });
      return;
    }
    const created = await dao.createUser(req.body);
    const safe = toOwner(created);
    req.session.currentUser = safe ?? undefined;
    res.json(safe);
  };

  const signin = async (req: Request, res: Response) => {
    const { username, password } = req.body ?? {};
    if (!username || !password) {
      res.status(400).json({ message: "Enter your username and password." });
      return;
    }
    const user = await dao.findUserByCredentials(username, password);
    if (!user) {
      res.status(401).json({ message: "Username or password is incorrect." });
      return;
    }
    const safe = toOwner(user);
    req.session.currentUser = safe ?? undefined;
    res.json(safe);
  };

  const profile = (req: Request, res: Response) => {
    const current = sessionUser(req);
    if (!current) {
      res.status(401).json({ message: "Sign in required." });
      return;
    }
    res.json(current);
  };

  const signout = (req: Request, res: Response) => {
    req.session.destroy(() => {
      res.sendStatus(200);
    });
  };

  const findAllUsers = async (req: Request, res: Response) => {
    const viewer = sessionUser(req);
    const { role, name } = req.query;
    const users = name
      ? await dao.findUsersByPartialName(String(name))
      : role
        ? await dao.findUsersByRole(String(role))
        : await dao.findAllUsers();
    res.json(users.map((user) => present(user, viewer?._id)));
  };

  const findUserById = async (req: Request, res: Response) => {
    const user = await dao.findUserById(param(req, "userId"));
    if (!user) {
      res.status(404).json({ message: "User not found." });
      return;
    }
    res.json(present(user, sessionUser(req)?._id));
  };

  const updateUser = async (req: Request, res: Response) => {
    const current = requireUser(req, res);
    if (!current) return;
    const userId = param(req, "userId");
    if (current._id !== userId) {
      res.status(403).json({ message: "You can only edit your own profile." });
      return;
    }
    if (!emailOk(req.body?.email)) {
      res.status(400).json({ message: "Enter a valid email address." });
      return;
    }
    const updated = await dao.updateUser(userId, req.body ?? {});
    const safe = toOwner(updated);
    if (safe) req.session.currentUser = safe;
    res.json(safe);
  };

  const deleteUser = async (req: Request, res: Response) => {
    const current = requireUser(req, res);
    if (!current) return;
    const userId = param(req, "userId");
    if (current._id !== userId) {
      res.status(403).json({ message: "You can only delete your own account." });
      return;
    }
    await dao.deleteUser(userId);
    req.session.destroy(() => {
      res.sendStatus(200);
    });
  };

  app.post("/api/users/signup", signup);
  app.post("/api/users/signin", signin);
  app.post("/api/users/signout", signout);
  app.post("/api/users/profile", profile);
  app.get("/api/users", findAllUsers);
  app.get("/api/users/:userId", findUserById);
  app.put("/api/users/:userId", updateUser);
  app.delete("/api/users/:userId", deleteUser);
}
