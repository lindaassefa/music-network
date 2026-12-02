import { v4 as uuidv4 } from "uuid";
import model from "./model";

export type ActivityVerb =
  | "JOINED"
  | "POSTED_OPPORTUNITY"
  | "ADDED_PORTFOLIO"
  | "REVIEWED"
  | "BOOKMARKED"
  | "APPLIED";

export type ActivityRecord = {
  _id: string;
  actor: string;
  verb: ActivityVerb;
  objectType?: string;
  objectId?: string;
  summary?: string;
  createdAt?: string;
};

const publicVerbs: ActivityVerb[] = [
  "JOINED",
  "POSTED_OPPORTUNITY",
  "ADDED_PORTFOLIO",
  "REVIEWED",
];

export default function ActivitiesDao() {
  const findPublic = () =>
    model
      .find({ verb: { $in: publicVerbs } })
      .sort({ createdAt: -1 })
      .limit(20)
      .lean<ActivityRecord[]>();
  const findByActor = (userId: string) =>
    model.find({ actor: userId }).sort({ createdAt: -1 }).limit(20).lean<ActivityRecord[]>();
  const record = async (
    actor: string,
    verb: ActivityVerb,
    objectType: string,
    objectId: string,
    summary: string,
  ) => {
    const created = await model.create({
      _id: uuidv4(),
      actor,
      verb,
      objectType,
      objectId,
      summary,
    });
    return created.toObject() as ActivityRecord;
  };
  const deleteByObject = (objectType: string, objectId: string) =>
    model.deleteMany({ objectType, objectId });

  return { findPublic, findByActor, record, deleteByObject };
}
