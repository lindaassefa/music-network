import mongoose from "mongoose";

const activitySchema = new mongoose.Schema(
  {
    _id: String,
    actor: { type: String, ref: "UserModel", required: true },
    verb: {
      type: String,
      enum: [
        "JOINED",
        "POSTED_OPPORTUNITY",
        "ADDED_PORTFOLIO",
        "REVIEWED",
        "BOOKMARKED",
        "APPLIED",
      ],
      required: true,
    },
    objectType: String,
    objectId: String,
    summary: String,
  },
  { collection: "activities", timestamps: true },
);

export default activitySchema;
