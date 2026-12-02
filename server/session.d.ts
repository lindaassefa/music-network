import "express-session";
import type { UserRecord } from "./MuseLink/types";

declare module "express-session" {
  interface SessionData {
    currentUser?: UserRecord;
  }
}
