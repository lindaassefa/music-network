import { http } from "../http";
import type { User } from "../account/types";

export type Opportunity = {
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
  poster?: User | null;
};

export const findOpportunities = async (postedBy?: string) => {
  const response = await http.get("/api/opportunities", {
    params: postedBy ? { postedBy } : undefined,
  });
  return response.data as Opportunity[];
};

export const findOpportunity = async (opportunityId: string) => {
  const response = await http.get(`/api/opportunities/${opportunityId}`);
  return response.data as Opportunity;
};

export const createOpportunity = async (opportunity: {
  title: string;
  description: string;
  genres: string[];
  compensation: number;
  deadline?: string;
}) => {
  const response = await http.post("/api/opportunities", opportunity);
  return response.data as Opportunity;
};

export const updateOpportunity = async (opportunityId: string, updates: Partial<Opportunity>) => {
  const response = await http.put(`/api/opportunities/${opportunityId}`, updates);
  return response.data as Opportunity;
};

export const deleteOpportunity = async (opportunityId: string) => {
  await http.delete(`/api/opportunities/${opportunityId}`);
};
