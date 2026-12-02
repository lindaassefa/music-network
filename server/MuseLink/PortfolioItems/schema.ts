import mongoose from "mongoose";

const portfolioSchema = new mongoose.Schema(
  {
    _id: String,
    user: { type: String, ref: "UserModel", required: true },
    title: { type: String, required: true },
    description: String,
    roleOnTrack: String,
    year: Number,
    audioUrl: String,
    itunesId: String,
  },
  { collection: "portfolioItems", timestamps: true },
);

export default portfolioSchema;
