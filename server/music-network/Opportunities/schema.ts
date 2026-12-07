import mongoose from "mongoose";

const opportunitySchema = new mongoose.Schema(
  {
    _id: String,
    postedBy: { type: String, ref: "UserModel", required: true },
    title: { type: String, required: true },
    description: String,
    kind: { type: String, enum: ["COLLABORATION", "PROFESSIONAL"], required: true },
    genres: [String],
    compensation: { type: Number, required: true },
    deadline: Date,
    status: { type: String, enum: ["OPEN", "CLOSED"], default: "OPEN" },
  },
  { collection: "opportunities", timestamps: true },
);

export default opportunitySchema;
