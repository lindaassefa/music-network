import mongoose from "mongoose";
import schema from "./schema";

const model = mongoose.model("ApplicationModel", schema);
export default model;
