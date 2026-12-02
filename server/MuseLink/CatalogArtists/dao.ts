import { v4 as uuidv4 } from "uuid";
import model from "./model";

export type CatalogArtistRecord = {
  _id: string;
  mbid: string;
  name?: string;
  sortName?: string;
  disambiguation?: string;
  artistType?: string;
  country?: string;
  genres?: string[];
};

export type CatalogArtistInput = Omit<CatalogArtistRecord, "_id">;

export default function CatalogArtistsDao() {
  const findById = (id: string) => model.findById(id).lean<CatalogArtistRecord | null>();
  const findByMbid = (mbid: string) => model.findOne({ mbid }).lean<CatalogArtistRecord | null>();
  const upsert = async (snapshot: CatalogArtistInput) => {
    const existing = await model.findOne({ mbid: snapshot.mbid }).lean<CatalogArtistRecord | null>();
    if (existing) {
      await model.updateOne({ _id: existing._id }, { $set: snapshot });
      return { ...existing, ...snapshot };
    }
    const created = await model.create({ ...snapshot, _id: uuidv4() });
    return created.toObject() as unknown as CatalogArtistRecord;
  };

  return { findById, findByMbid, upsert };
}
