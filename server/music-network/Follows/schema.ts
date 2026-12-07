import mongoose from "mongoose";

const followSchema = new mongoose.Schema(
  {
    _id: String,
    follower: { type: String, ref: "UserModel", required: true },
    followee: { type: String, ref: "UserModel", required: true },
  },
  { collection: "follows", timestamps: true },
);

followSchema.index({ follower: 1, followee: 1 }, { unique: true });

export default followSchema;
