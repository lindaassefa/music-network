import mongoose from "mongoose";

const catalogArtistSchema = new mongoose.Schema(
  {
    _id: String,
    mbid: { type: String, required: true, unique: true },
    name: String,
    sortName: String,
    disambiguation: String,
    artistType: String,
    country: String,
    genres: [String],
  },
  { collection: "catalogArtists", timestamps: true },
);

export default catalogArtistSchema;
