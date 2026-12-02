import "dotenv/config";
import MongoStore from "connect-mongo";
import cors from "cors";
import express from "express";
import session from "express-session";
import mongoose from "mongoose";
import ActivityRoutes from "./MuseLink/Activities/routes";
import ApplicationRoutes from "./MuseLink/Applications/routes";
import BookmarkRoutes from "./MuseLink/Bookmarks/routes";
import FollowRoutes from "./MuseLink/Follows/routes";
import ArtistBookmarkRoutes from "./MuseLink/ArtistBookmarks/routes";
import ItunesRoutes from "./MuseLink/Itunes/routes";
import MusicBrainzRoutes from "./MuseLink/MusicBrainz/routes";
import OpportunityRoutes from "./MuseLink/Opportunities/routes";
import PortfolioRoutes from "./MuseLink/PortfolioItems/routes";
import ReviewRoutes from "./MuseLink/Reviews/routes";
import seed from "./MuseLink/seed";
import UserRoutes from "./MuseLink/Users/routes";

const CONNECTION_STRING =
  process.env.DATABASE_CONNECTION_STRING || "mongodb://127.0.0.1:27017/muselink";
const production = process.env.SERVER_ENV !== "development";

if (production && !process.env.SESSION_SECRET) {
  throw new Error("SESSION_SECRET is required when SERVER_ENV is not development.");
}
if (production && !process.env.CLIENT_URL) {
  throw new Error("CLIENT_URL is required when SERVER_ENV is not development.");
}

mongoose.connect(CONNECTION_STRING).then(seed).catch((error) => {
  console.log("MongoDB connection failed", error.message);
});

const clientOrigin = process.env.CLIENT_URL || "http://localhost:3000";
const allowedOrigins = production
  ? [clientOrigin]
  : [clientOrigin, "http://localhost:3000", "http://localhost:3001"];

const app = express();
app.use(
  cors({
    credentials: true,
    origin: [...new Set(allowedOrigins)],
  }),
);

const sessionOptions: session.SessionOptions = {
  secret: process.env.SESSION_SECRET || "muselink-dev",
  resave: false,
  saveUninitialized: false,
  store: MongoStore.create({ mongoUrl: CONNECTION_STRING }),
};
if (production) {
  sessionOptions.proxy = true;
  sessionOptions.cookie = {
    sameSite: "none",
    secure: true,
    ...(process.env.COOKIE_DOMAIN ? { domain: process.env.COOKIE_DOMAIN } : {}),
  };
}
app.use(session(sessionOptions));
app.use(express.json());

app.get("/api/hello", (_req, res) => {
  res.json({ message: "MuseLink server" });
});

UserRoutes(app);
FollowRoutes(app);
PortfolioRoutes(app);
OpportunityRoutes(app);
ApplicationRoutes(app);
ItunesRoutes(app);
MusicBrainzRoutes(app);
ReviewRoutes(app);
BookmarkRoutes(app);
ArtistBookmarkRoutes(app);
ActivityRoutes(app);

app.listen(process.env.PORT || 4000);
