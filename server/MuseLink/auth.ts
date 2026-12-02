import type { Request, Response } from "express";
import type { UserRecord } from "./types";

export function sessionUser(req: Request) {
  return req.session.currentUser ?? null;
}

export function requireUser(req: Request, res: Response) {
  const user = sessionUser(req);
  if (!user) {
    res.status(401).json({ message: "Sign in required." });
    return null;
  }
  return user;
}

export function toOwner(user: UserRecord | null) {
  if (!user) return null;
  const copy = { ...user } as UserRecord & { __v?: number };
  delete copy.password;
  delete copy.__v;
  return copy;
}

export function toPublic(user: UserRecord | null) {
  if (!user) return null;
  if (user.profileVisibility === "PRIVATE") {
    return {
      _id: user._id,
      username: user.username,
      firstName: user.firstName,
      lastName: user.lastName,
      role: user.role,
      bio: user.bio,
      profileVisibility: user.profileVisibility,
    };
  }
  const copy = { ...user } as UserRecord & { __v?: number };
  delete copy.password;
  delete copy.email;
  delete copy.phone;
  delete copy.__v;
  return copy;
}

export function profileIsHidden(
  user: { _id: string; profileVisibility?: string } | null | undefined,
  viewerId?: string,
) {
  return Boolean(user && user.profileVisibility === "PRIVATE" && viewerId !== user._id);
}

export function param(req: Request, name: string) {
  const value = req.params[name];
  return Array.isArray(value) ? value[0] : value;
}
