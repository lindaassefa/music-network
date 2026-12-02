import mongoose from "mongoose";
import schema from "./schema";

const model = mongoose.model("PortfolioItemModel", schema);
export default model;
