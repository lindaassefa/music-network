import mongoose from "mongoose";

const applicationSchema = new mongoose.Schema(
  {
    _id: String,
    opportunity: { type: String, ref: "OpportunityModel", required: true },
    applicant: { type: String, ref: "UserModel", required: true },
    message: String,
    status: {
      type: String,
      enum: ["PENDING", "ACCEPTED", "DECLINED"],
      default: "PENDING",
    },
  },
  { collection: "applications", timestamps: true },
);

applicationSchema.index({ opportunity: 1, applicant: 1 }, { unique: true });

export default applicationSchema;
