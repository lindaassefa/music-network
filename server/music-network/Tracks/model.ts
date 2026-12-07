import mongoose from "mongoose";
import schema from "./schema";

const model = mongoose.model("TrackModel", schema);
export default model;
