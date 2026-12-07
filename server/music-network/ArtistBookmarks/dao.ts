import { v4 as uuidv4 } from "uuid";
import model from "./model";

export type ArtistBookmarkRecord = {
  _id: string;
  user: string;
  artist: string;
  createdAt?: string;
};

export default function ArtistBookmarksDao() {
  const findByUser = (userId: string) =>
    model.find({ user: userId }).sort({ createdAt: -1 }).lean<ArtistBookmarkRecord[]>();
  const findOne = (userId: string, artistId: string) =>
    model.findOne({ user: userId, artist: artistId }).lean<ArtistBookmarkRecord | null>();
  const createBookmark = async (user: string, artist: string) => {
    const created = await model.create({ _id: uuidv4(), user, artist });
    return created.toObject() as unknown as ArtistBookmarkRecord;
  };
  const deleteBookmark = (user: string, artist: string) => model.deleteOne({ user, artist });

  return { findByUser, findOne, createBookmark, deleteBookmark };
}
