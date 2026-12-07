import mongoose from "mongoose";
import schema from "./schema";

const model = mongoose.model("CatalogArtistModel", schema);
export default model;
