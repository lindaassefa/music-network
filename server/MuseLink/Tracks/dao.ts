import { v4 as uuidv4 } from "uuid";
import model from "./model";

export type TrackRecord = {
  _id: string;
  itunesId: string;
  kind?: string;
  name?: string;
  artistName?: string;
  artworkUrl?: string;
  collectionName?: string;
};

export type TrackInput = Omit<TrackRecord, "_id">;

export default function TracksDao() {
  const findById = (trackId: string) => model.findById(trackId).lean<TrackRecord | null>();
  const findByItunesId = (itunesId: string) =>
    model.findOne({ itunesId }).lean<TrackRecord | null>();
  const findByItunesIds = (ids: string[]) =>
    model.find({ itunesId: { $in: ids } }).lean<TrackRecord[]>();
  const upsert = async (snapshot: TrackInput) => {
    const existing = await model.findOne({ itunesId: snapshot.itunesId }).lean<TrackRecord | null>();
    if (existing) return existing;
    const created = await model.create({ ...snapshot, _id: uuidv4() });
    return created.toObject() as TrackRecord;
  };

  return { findById, findByItunesId, findByItunesIds, upsert };
}
