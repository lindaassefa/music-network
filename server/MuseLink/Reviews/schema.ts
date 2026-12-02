import mongoose from "mongoose";

const reviewSchema = new mongoose.Schema(
  {
    _id: String,
    author: { type: String, ref: "UserModel", required: true },
    track: { type: String, ref: "TrackModel", required: true },
    itunesId: { type: String, required: true },
    body: { type: String, required: true },
  },
  { collection: "reviews", timestamps: true },
);

export default reviewSchema;
