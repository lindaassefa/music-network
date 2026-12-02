import mongoose from "mongoose";
import schema from "./schema";

const model = mongoose.model("OpportunityModel", schema);
export default model;
