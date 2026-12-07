import ActivitiesDao from "./Activities/dao";
import ApplicationsDao from "./Applications/dao";
import BookmarksDao from "./Bookmarks/dao";
import FollowsDao from "./Follows/dao";
import OpportunitiesDao from "./Opportunities/dao";
import PortfolioDao from "./PortfolioItems/dao";
import ReviewsDao from "./Reviews/dao";
import ActivityModel from "./Activities/model";
import BookmarkModel from "./Bookmarks/model";
import TracksDao from "./Tracks/dao";
import TrackModel from "./Tracks/model";
import ReviewModel from "./Reviews/model";
import { snapshotOf } from "./Itunes/routes";
import type { Role, UserRecord } from "./types";
import UsersDao from "./Users/dao";

const password = "password123";

export default async function seed() {
  const usersDao = UsersDao();
  await usersDao.hashStoredPasswords();
  if ((await usersDao.countUsers()) > 0) {
    await replaceFictionalTrack();
    await repairActivityLinks();
    return;
  }

  const make = async (
    user: Partial<UserRecord> & { username: string; role: Role; firstName: string; lastName: string },
  ) => usersDao.createUser({ ...user, password });

  const ada = await make({
    username: "ada",
    role: "ARTIST",
    firstName: "Ada",
    lastName: "Voss",
    email: "ada@example.com",
    phone: "617-555-0101",
    bio: "Vocalist and pianist looking for a producer for a winter EP.",
    location: "Boston, MA",
    stageName: "Ada Voss",
    genres: ["R&B", "Soul"],
    instruments: ["voice", "piano"],
    seeking: true,
  });
  const nina = await make({
    username: "nina",
    role: "ARTIST",
    firstName: "Nina",
    lastName: "Cole",
    email: "nina@example.com",
    phone: "617-555-0144",
    bio: "Guitarist writing songs for other people as often as for myself.",
    location: "Providence, RI",
    stageName: "Nina Cole",
    genres: ["Indie", "Folk"],
    instruments: ["guitar"],
    seeking: true,
  });
  const miles = await make({
    username: "miles",
    role: "PRODUCER",
    firstName: "Miles",
    lastName: "Hart",
    email: "miles@example.com",
    phone: "617-555-0188",
    bio: "I mix records and build tracks with singers who already have a point of view.",
    location: "Cambridge, MA",
    studioName: "North Studio",
    daw: "Ableton Live",
    specialties: ["mixing", "production"],
  });
  const jordan = await make({
    username: "jordan",
    role: "INDUSTRY",
    firstName: "Jordan",
    lastName: "Ellis",
    email: "jordan@example.com",
    phone: "212-555-0160",
    bio: "A&R at Harbor Records. I listen for writers who can hold a room.",
    location: "New York, NY",
    organization: "Harbor Records",
    jobTitle: "A&R",
    focusArea: "A&R",
  });

  const follows = FollowsDao();
  await follows.createFollow(ada._id, miles._id);
  await follows.createFollow(jordan._id, ada._id);
  await follows.createFollow(nina._id, ada._id);
  await follows.createFollow(nina._id, miles._id);

  const portfolio = PortfolioDao();
  const adaSong = await portfolio.createItem({
    user: ada._id,
    title: "Late Train",
    description: "A demo recorded at home, vocals and piano.",
    roleOnTrack: "Writer and vocalist",
    year: 2026,
  });
  await portfolio.createItem({
    user: miles._id,
    title: "North Studio mix reel",
    description: "Three recent mixes for vocal-led records.",
    roleOnTrack: "Mixer",
    year: 2025,
  });

  const opportunities = OpportunitiesDao();
  const collab = await opportunities.createOpportunity({
    postedBy: miles._id,
    title: "Vocalist for a late-night EP",
    description: "Four songs, mostly keys and voice. Paid studio days in Cambridge.",
    kind: "COLLABORATION",
    genres: ["R&B"],
    compensation: 1200,
    deadline: new Date("2026-12-15"),
  });
  const showcase = await opportunities.createOpportunity({
    postedBy: jordan._id,
    title: "Harbor Records songwriter session",
    description: "A paid writing day for artists with a finished demo.",
    kind: "PROFESSIONAL",
    genres: ["Pop", "R&B"],
    compensation: 2500,
    deadline: new Date("2026-12-01"),
  });

  const applications = ApplicationsDao();
  await applications.createApplication({
    opportunity: collab._id,
    applicant: nina._id,
    message: "I have a folk-leaning voice and can send a guitar demo this week.",
  });
  await applications.createApplication({
    opportunity: showcase._id,
    applicant: ada._id,
    message: "Late Train is the demo I would bring. I can write to a brief.",
  });

  const tracks = TracksDao();
  const track = await tracks.upsert(await realTrack());

  await BookmarksDao().createBookmark(ada._id, track._id);
  await ReviewsDao().createReview({
    author: miles._id,
    track: track._id,
    itunesId: track.itunesId,
    body: "The vocal sits forward. I would ask for a drier verse before the chorus.",
  });

  const activities = ActivitiesDao();
  const note = async (
    actor: string,
    verb: "JOINED" | "POSTED_OPPORTUNITY" | "ADDED_PORTFOLIO" | "REVIEWED" | "BOOKMARKED" | "APPLIED",
    objectType: string,
    objectId: string,
    summary: string,
  ) => activities.record(actor, verb, objectType, objectId, summary);

  await note(ada._id, "JOINED", "User", ada._id, "Ada Voss joined music-network.");
  await note(nina._id, "JOINED", "User", nina._id, "Nina Cole joined music-network.");
  await note(miles._id, "JOINED", "User", miles._id, "Miles Hart joined music-network.");
  await note(jordan._id, "JOINED", "User", jordan._id, "Jordan Ellis joined music-network.");
  await note(ada._id, "ADDED_PORTFOLIO", "PortfolioItem", adaSong._id, "Ada Voss added “Late Train” to their portfolio.");
  await note(miles._id, "POSTED_OPPORTUNITY", "Opportunity", collab._id, "Miles Hart posted “Vocalist for a late-night EP”.");
  await note(jordan._id, "POSTED_OPPORTUNITY", "Opportunity", showcase._id, "Jordan Ellis posted “Harbor Records songwriter session”.");
  await note(miles._id, "REVIEWED", "Track", track.itunesId, `Miles Hart reviewed ${track.name ?? "a track"}.`);
}

async function realTrack() {
  try {
    const response = await fetch("https://itunes.apple.com/lookup?id=295784003");
    const data = (await response.json()) as { results?: Record<string, unknown>[] };
    const item = data.results?.find((result) => result.wrapperType === "track") ?? data.results?.[0];
    if (!item) throw new Error("empty");
    return snapshotOf(item);
  } catch {
    return {
      itunesId: "295784003",
      kind: "song",
      name: "Halo",
      artistName: "Beyoncé",
      artworkUrl: "",
      collectionName: "I AM...SASHA FIERCE",
    };
  }
}

async function repairActivityLinks() {
  const tracks = await TrackModel.find().lean<{ _id: string; itunesId: string; name?: string }[]>();
  const trackById = new Map(tracks.map((track) => [track._id, track]));
  const reviews = await ReviewModel.find().lean<{ _id: string; author: string; itunesId: string }[]>();
  const bookmarks = await BookmarkModel.find().lean<{ _id: string; track: string }[]>();
  const bookmarkById = new Map(bookmarks.map((bookmark) => [bookmark._id, bookmark]));
  const reviewed = await ActivityModel.find({ verb: "REVIEWED" }).lean<{
    _id: string;
    actor: string;
    objectId?: string;
    summary?: string;
  }[]>();
  for (const activity of reviewed) {
    const owned = reviews.filter((review) => review.author === activity.actor);
    const review = reviews.find((item) => item._id === activity.objectId) ?? (owned.length === 1 ? owned[0] : undefined);
    if (!review?.itunesId) continue;
    const track = tracks.find((item) => item.itunesId === review.itunesId);
    const name = track?.name && track.name !== "Seed track" ? track.name : "Halo";
    const summary = (activity.summary ?? "").includes("Seed track")
      ? (activity.summary ?? "").split("Seed track").join(name)
      : activity.summary;
    if (activity.objectId === review.itunesId && summary === activity.summary) continue;
    await ActivityModel.updateOne(
      { _id: activity._id },
      { $set: { objectId: review.itunesId, objectType: "Track", summary } },
    );
  }
  const bookmarked = await ActivityModel.find({ verb: "BOOKMARKED" }).lean<{ _id: string; objectId?: string }[]>();
  for (const activity of bookmarked) {
    const bookmark = bookmarkById.get(activity.objectId ?? "");
    const track = bookmark ? trackById.get(bookmark.track) : undefined;
    if (!track?.itunesId || activity.objectId === track.itunesId) continue;
    await ActivityModel.updateOne(
      { _id: activity._id },
      { $set: { objectId: track.itunesId, objectType: "Track" } },
    );
  }
}

async function replaceFictionalTrack() {
  try {
    const existing = await TrackModel.findOne({ name: "Seed track" }).lean<{ _id: string; itunesId: string } | null>();
    if (!existing) return;
    const real = await realTrack();
    const taken = await TrackModel.findOne({
      itunesId: real.itunesId,
      _id: { $ne: existing._id },
    }).lean<{ _id: string } | null>();
    if (taken) {
      const bookmarks = await BookmarkModel.find({ track: existing._id }).lean<{ _id: string; user: string }[]>();
      for (const bookmark of bookmarks) {
        const clash = await BookmarkModel.findOne({ user: bookmark.user, track: taken._id });
        if (clash) await BookmarkModel.deleteOne({ _id: bookmark._id });
        else await BookmarkModel.updateOne({ _id: bookmark._id }, { $set: { track: taken._id } });
      }
      await ReviewModel.updateMany({ itunesId: existing.itunesId }, { $set: { itunesId: real.itunesId } });
      await TrackModel.deleteOne({ _id: existing._id });
      return;
    }
    await TrackModel.updateOne({ _id: existing._id }, { $set: real });
    await ReviewModel.updateMany({ itunesId: existing.itunesId }, { $set: { itunesId: real.itunesId } });
  } catch (error) {
    console.log("Catalog track refresh skipped", error instanceof Error ? error.message : error);
  }
}
