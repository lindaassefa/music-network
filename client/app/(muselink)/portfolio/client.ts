import { http } from "../http";

export type PortfolioItem = {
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

export const findPortfolio = async (userId: string) => {
  const response = await http.get(`/api/users/${userId}/portfolio`);
  return response.data as PortfolioItem[];
};

export const createPortfolioItem = async (userId: string, item: Partial<PortfolioItem>) => {
  const response = await http.post(`/api/users/${userId}/portfolio`, item);
  return response.data as PortfolioItem;
};

export const updatePortfolioItem = async (item: PortfolioItem) => {
  const response = await http.put(`/api/portfolio/${item._id}`, item);
  return response.data as PortfolioItem;
};

export const deletePortfolioItem = async (itemId: string) => {
  await http.delete(`/api/portfolio/${itemId}`);
};
