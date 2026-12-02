import { v4 as uuidv4 } from "uuid";
import model from "./model";

export type FollowRecord = {
  _id: string;
  follower: string;
  followee: string;
  createdAt?: string;
};

export default function FollowsDao() {
  const findFollowing = (userId: string) =>
    model.find({ follower: userId }).sort({ createdAt: -1 }).lean<FollowRecord[]>();
  const findFollowers = (userId: string) =>
    model.find({ followee: userId }).sort({ createdAt: -1 }).lean<FollowRecord[]>();
  const findOne = (follower: string, followee: string) =>
    model.findOne({ follower, followee }).lean<FollowRecord | null>();
  const createFollow = async (follower: string, followee: string) => {
    const created = await model.create({ _id: uuidv4(), follower, followee });
    return created.toObject() as FollowRecord;
  };
  const deleteFollow = (follower: string, followee: string) =>
    model.deleteOne({ follower, followee });
  const deleteForUser = (userId: string) =>
    model.deleteMany({ $or: [{ follower: userId }, { followee: userId }] });

  return { findFollowing, findFollowers, findOne, createFollow, deleteFollow, deleteForUser };
}
