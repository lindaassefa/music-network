import mongoose from "mongoose";
import schema from "./schema";

const model = mongoose.model("BookmarkModel", schema);
export default model;
