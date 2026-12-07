import { v4 as uuidv4 } from "uuid";
import model from "./model";

export type PortfolioRecord = {
  _id: string;
  user: string;
  title: string;
  description?: string;
  roleOnTrack?: string;
  year?: number;
  audioUrl?: string;
  itunesId?: string;
  createdAt?: string;
};

export default function PortfolioDao() {
  const findByUser = (userId: string) =>
    model.find({ user: userId }).sort({ createdAt: -1 }).lean<PortfolioRecord[]>();
  const findById = (itemId: string) => model.findById(itemId).lean<PortfolioRecord | null>();
  const createItem = async (item: Omit<PortfolioRecord, "_id">) => {
    const created = await model.create({ ...item, _id: uuidv4() });
    return created.toObject() as PortfolioRecord;
  };
  const updateItem = async (itemId: string, item: Partial<PortfolioRecord>) => {
    const { _id, user, ...updates } = item;
    await model.updateOne({ _id: itemId }, { $set: updates });
    return model.findById(itemId).lean<PortfolioRecord | null>();
  };
  const deleteItem = (itemId: string) => model.deleteOne({ _id: itemId });
  const deleteByUser = (userId: string) => model.deleteMany({ user: userId });

  return { findByUser, findById, createItem, updateItem, deleteItem, deleteByUser };
}
