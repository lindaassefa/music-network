import mongoose from "mongoose";

const bookmarkSchema = new mongoose.Schema(
  {
    _id: String,
    user: { type: String, ref: "UserModel", required: true },
    track: { type: String, ref: "TrackModel", required: true },
  },
  { collection: "bookmarks", timestamps: true },
);

bookmarkSchema.index({ user: 1, track: 1 }, { unique: true });

export default bookmarkSchema;
