import { v4 as uuidv4 } from "uuid";
import model from "./model";

export type ReviewRecord = {
  _id: string;
  author: string;
  track: string;
  itunesId: string;
  body: string;
  createdAt?: string;
};

export default function ReviewsDao() {
  const findByItunesId = (itunesId: string) =>
    model.find({ itunesId }).sort({ createdAt: -1 }).lean<ReviewRecord[]>();
  const findByAuthor = (userId: string) =>
    model.find({ author: userId }).sort({ createdAt: -1 }).lean<ReviewRecord[]>();
  const findByItunesIds = (ids: string[]) =>
    model.find({ itunesId: { $in: ids } }).lean<ReviewRecord[]>();
  const findById = (reviewId: string) => model.findById(reviewId).lean<ReviewRecord | null>();
  const createReview = async (item: Omit<ReviewRecord, "_id">) => {
    const created = await model.create({ ...item, _id: uuidv4() });
    return created.toObject() as ReviewRecord;
  };
  const updateBody = async (reviewId: string, body: string) => {
    await model.updateOne({ _id: reviewId }, { $set: { body } });
    return model.findById(reviewId).lean<ReviewRecord | null>();
  };
  const deleteReview = (reviewId: string) => model.deleteOne({ _id: reviewId });
  const deleteByAuthor = (userId: string) => model.deleteMany({ author: userId });

  return {
    findByItunesId,
    findByAuthor,
    findByItunesIds,
    findById,
    createReview,
    updateBody,
    deleteReview,
    deleteByAuthor,
  };
}
