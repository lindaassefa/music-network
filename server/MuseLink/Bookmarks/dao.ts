import { v4 as uuidv4 } from "uuid";
import model from "./model";

export type BookmarkRecord = {
  _id: string;
  user: string;
  track: string;
  createdAt?: string;
};

export default function BookmarksDao() {
  const findByUser = (userId: string) =>
    model.find({ user: userId }).sort({ createdAt: -1 }).lean<BookmarkRecord[]>();
  const findByTrack = (trackId: string) => model.find({ track: trackId }).lean<BookmarkRecord[]>();
  const findOne = (userId: string, trackId: string) =>
    model.findOne({ user: userId, track: trackId }).lean<BookmarkRecord | null>();
  const countByTracks = (trackIds: string[]) =>
    model.find({ track: { $in: trackIds } }).lean<BookmarkRecord[]>();
  const createBookmark = async (user: string, track: string) => {
    const created = await model.create({ _id: uuidv4(), user, track });
    return created.toObject() as BookmarkRecord;
  };
  const deleteBookmark = (user: string, track: string) => model.deleteOne({ user, track });
  const deleteByUser = (userId: string) => model.deleteMany({ user: userId });

  return {
    findByUser,
    findByTrack,
    findOne,
    countByTracks,
    createBookmark,
    deleteBookmark,
    deleteByUser,
  };
}
