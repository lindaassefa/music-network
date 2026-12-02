import mongoose from "mongoose";

const artistBookmarkSchema = new mongoose.Schema(
  {
    _id: String,
    user: { type: String, ref: "UserModel", required: true },
    artist: { type: String, ref: "CatalogArtistModel", required: true },
  },
  { collection: "artistBookmarks", timestamps: true },
);

artistBookmarkSchema.index({ user: 1, artist: 1 }, { unique: true });

export default artistBookmarkSchema;
