import "express-session";
import type { UserRecord } from "./music-network/types";

declare module "express-session" {
  interface SessionData {
    currentUser?: UserRecord;
  }
}
