import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
  {
    _id: String,
    username: { type: String, required: true, unique: true },
    password: { type: String, required: true },
    firstName: String,
    lastName: String,
    email: String,
    phone: String,
    bio: String,
    location: String,
    profileImage: String,
    profileVisibility: {
      type: String,
      enum: ["PUBLIC", "PRIVATE"],
      default: "PUBLIC",
    },
    role: {
      type: String,
      enum: ["ARTIST", "PRODUCER", "INDUSTRY"],
      required: true,
    },
  },
  { collection: "users", discriminatorKey: "role", timestamps: true },
);

export const artistSchema = new mongoose.Schema({
  stageName: String,
  genres: [String],
  instruments: [String],
  seeking: { type: Boolean, default: false },
});

export const producerSchema = new mongoose.Schema({
  studioName: String,
  daw: String,
  specialties: [String],
});

export const industrySchema = new mongoose.Schema({
  organization: String,
  jobTitle: String,
  focusArea: String,
});

export default userSchema;
