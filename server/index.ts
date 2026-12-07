import "dotenv/config";
import MongoStore from "connect-mongo";
import cors from "cors";
import express from "express";
import session from "express-session";
import mongoose from "mongoose";
import ActivityRoutes from "./music-network/Activities/routes";
import ApplicationRoutes from "./music-network/Applications/routes";
import BookmarkRoutes from "./music-network/Bookmarks/routes";
import FollowRoutes from "./music-network/Follows/routes";
import ArtistBookmarkRoutes from "./music-network/ArtistBookmarks/routes";
import ItunesRoutes from "./music-network/Itunes/routes";
import MusicBrainzRoutes from "./music-network/MusicBrainz/routes";
import OpportunityRoutes from "./music-network/Opportunities/routes";
import PortfolioRoutes from "./music-network/PortfolioItems/routes";
import ReviewRoutes from "./music-network/Reviews/routes";
import seed from "./music-network/seed";
import UserRoutes from "./music-network/Users/routes";

const CONNECTION_STRING =
  process.env.DATABASE_CONNECTION_STRING || "mongodb://127.0.0.1:27017/music-network";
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
  secret: process.env.SESSION_SECRET || "music-network-dev",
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
  res.json({ message: "music-network server" });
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
