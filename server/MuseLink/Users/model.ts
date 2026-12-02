import mongoose from "mongoose";
import userSchema, { artistSchema, industrySchema, producerSchema } from "./schema";

const UserModel = mongoose.model("UserModel", userSchema);

export const ArtistModel = UserModel.discriminator("ARTIST", artistSchema);
export const ProducerModel = UserModel.discriminator("PRODUCER", producerSchema);
export const IndustryModel = UserModel.discriminator("INDUSTRY", industrySchema);

export default UserModel;
