import mongoose from "mongoose";
import schema from "./schema";

const model = mongoose.model("ArtistBookmarkModel", schema);
export default model;
