import mongoose from "mongoose";
import schema from "./schema";

const model = mongoose.model("ActivityModel", schema);
export default model;
