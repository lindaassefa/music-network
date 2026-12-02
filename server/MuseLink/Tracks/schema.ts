import mongoose from "mongoose";

const trackSchema = new mongoose.Schema(
  {
    _id: String,
    itunesId: { type: String, required: true, unique: true },
    kind: String,
    name: String,
    artistName: String,
    artworkUrl: String,
    collectionName: String,
  },
  { collection: "tracks", timestamps: true },
);

export default trackSchema;
