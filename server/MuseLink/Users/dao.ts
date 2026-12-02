import { v4 as uuidv4 } from "uuid";
import { hashPassword, isHashedPassword, passwordsMatch } from "../password";
import type { Role, UserRecord } from "../types";
import UserModel, { ArtistModel, IndustryModel, ProducerModel } from "./model";

export function escapeRegex(value: string) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

const models = {
  ARTIST: ArtistModel,
  PRODUCER: ProducerModel,
  INDUSTRY: IndustryModel,
};

const commonFields = [
  "firstName",
  "lastName",
  "email",
  "phone",
  "bio",
  "location",
  "profileImage",
  "profileVisibility",
  "password",
] as const;

const roleFields: Record<Role, string[]> = {
  ARTIST: ["stageName", "genres", "instruments", "seeking"],
  PRODUCER: ["studioName", "daw", "specialties"],
  INDUSTRY: ["organization", "jobTitle", "focusArea"],
};

const pickUpdates = (user: UserRecord, incoming: Record<string, unknown>) => {
  const updates: Record<string, unknown> = {};
  for (const field of [...commonFields, ...roleFields[user.role]]) {
    if (incoming[field] !== undefined) updates[field] = incoming[field];
  }
  if (!updates.password) delete updates.password;
  return updates;
};

export default function UsersDao() {
  const findAllUsers = () =>
    UserModel.find().sort({ createdAt: -1 }).limit(24).lean<UserRecord[]>();
  const findUserById = (userId: string) =>
    UserModel.findById(userId).lean<UserRecord | null>();
  const findUserByUsername = (username: string) =>
    UserModel.findOne({ username }).lean<UserRecord | null>();
  const findUserByCredentials = async (username: string, password: string) => {
    const user = await UserModel.findOne({ username }).lean<UserRecord | null>();
    if (!user?.password) return null;
    const matches = await passwordsMatch(password, user.password);
    return matches ? user : null;
  };
  const findUsersByRole = (role: string) =>
    UserModel.find({ role }).sort({ createdAt: -1 }).lean<UserRecord[]>();
  const findUsersByPartialName = (partialName: string) => {
    const regex = new RegExp(escapeRegex(partialName), "i");
    return UserModel.find({
      $or: [
        { firstName: { $regex: regex } },
        { lastName: { $regex: regex } },
        { username: { $regex: regex } },
        { stageName: { $regex: regex } },
      ],
    }).lean<UserRecord[]>();
  };
  const createUser = async (user: Partial<UserRecord> & { password: string; username: string; role: Role }) => {
    const Model = models[user.role] ?? ArtistModel;
    const password = isHashedPassword(user.password) ? user.password : await hashPassword(user.password);
    const created = await Model.create({ ...user, password, _id: uuidv4() });
    return created.toObject() as UserRecord;
  };
  const updateUser = async (userId: string, incoming: Record<string, unknown>) => {
    const existing = await UserModel.findById(userId).lean<UserRecord | null>();
    if (!existing) return null;
    const Model = models[existing.role];
    const updates = pickUpdates(existing, incoming);
    if (typeof updates.password === "string") {
      updates.password = await hashPassword(updates.password);
    }
    await Model.updateOne({ _id: userId }, { $set: updates });
    return Model.findById(userId).lean<UserRecord | null>();
  };
  const hashStoredPasswords = async () => {
    const users = await UserModel.find().lean<UserRecord[]>();
    for (const user of users) {
      if (!user.password || isHashedPassword(user.password)) continue;
      await UserModel.updateOne({ _id: user._id }, { $set: { password: await hashPassword(user.password) } });
    }
  };
  const deleteUser = (userId: string) => UserModel.deleteOne({ _id: userId });
  const countUsers = () => UserModel.countDocuments();

  return {
    findAllUsers,
    findUserById,
    findUserByUsername,
    findUserByCredentials,
    findUsersByRole,
    findUsersByPartialName,
    createUser,
    updateUser,
    deleteUser,
    countUsers,
    hashStoredPasswords,
  };
}
