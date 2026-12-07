import { v4 as uuidv4 } from "uuid";
import model from "./model";

export type OpportunityRecord = {
  _id: string;
  postedBy: string;
  title: string;
  description?: string;
  kind: "COLLABORATION" | "PROFESSIONAL";
  genres?: string[];
  compensation: number;
  deadline?: string;
  status: "OPEN" | "CLOSED";
  createdAt?: string;
};

export default function OpportunitiesDao() {
  const findOpen = () =>
    model.find({ status: "OPEN" }).sort({ createdAt: -1 }).lean<OpportunityRecord[]>();
  const findByPoster = (userId: string) =>
    model.find({ postedBy: userId }).sort({ createdAt: -1 }).lean<OpportunityRecord[]>();
  const findById = (opportunityId: string) =>
    model.findById(opportunityId).lean<OpportunityRecord | null>();
  const createOpportunity = async (item: Omit<OpportunityRecord, "_id" | "status"> & { status?: string }) => {
    const created = await model.create({ ...item, status: item.status ?? "OPEN", _id: uuidv4() });
    return created.toObject() as OpportunityRecord;
  };
  const updateOpportunity = async (opportunityId: string, item: Partial<OpportunityRecord>) => {
    const { _id, postedBy, kind, ...updates } = item;
    if (updates.status && updates.status !== "OPEN" && updates.status !== "CLOSED") {
      delete updates.status;
    }
    await model.updateOne({ _id: opportunityId }, { $set: updates });
    return model.findById(opportunityId).lean<OpportunityRecord | null>();
  };
  const deleteOpportunity = (opportunityId: string) => model.deleteOne({ _id: opportunityId });
  const deleteByPoster = (userId: string) => model.deleteMany({ postedBy: userId });

  return {
    findOpen,
    findByPoster,
    findById,
    createOpportunity,
    updateOpportunity,
    deleteOpportunity,
    deleteByPoster,
  };
}
