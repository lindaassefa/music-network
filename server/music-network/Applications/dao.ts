import { v4 as uuidv4 } from "uuid";
import model from "./model";

export type ApplicationRecord = {
  _id: string;
  opportunity: string;
  applicant: string;
  message?: string;
  status: "PENDING" | "ACCEPTED" | "DECLINED";
  createdAt?: string;
};

export default function ApplicationsDao() {
  const findByOpportunity = (opportunityId: string) =>
    model.find({ opportunity: opportunityId }).sort({ createdAt: -1 }).lean<ApplicationRecord[]>();
  const findByApplicant = (userId: string) =>
    model.find({ applicant: userId }).sort({ createdAt: -1 }).lean<ApplicationRecord[]>();
  const findByOpportunities = (ids: string[]) =>
    model.find({ opportunity: { $in: ids } }).sort({ createdAt: -1 }).lean<ApplicationRecord[]>();
  const findOne = (opportunityId: string, applicantId: string) =>
    model.findOne({ opportunity: opportunityId, applicant: applicantId }).lean<ApplicationRecord | null>();
  const findById = (applicationId: string) =>
    model.findById(applicationId).lean<ApplicationRecord | null>();
  const createApplication = async (item: Omit<ApplicationRecord, "_id" | "status">) => {
    const created = await model.create({ ...item, status: "PENDING", _id: uuidv4() });
    return created.toObject() as ApplicationRecord;
  };
  const updateStatus = async (applicationId: string, status: ApplicationRecord["status"]) => {
    await model.updateOne({ _id: applicationId }, { $set: { status } });
    return model.findById(applicationId).lean<ApplicationRecord | null>();
  };
  const deleteApplication = (applicationId: string) => model.deleteOne({ _id: applicationId });
  const deleteByOpportunity = (opportunityId: string) =>
    model.deleteMany({ opportunity: opportunityId });
  const deleteForUser = (userId: string) => model.deleteMany({ applicant: userId });

  return {
    findByOpportunity,
    findByApplicant,
    findByOpportunities,
    findOne,
    findById,
    createApplication,
    updateStatus,
    deleteApplication,
    deleteByOpportunity,
    deleteForUser,
  };
}
