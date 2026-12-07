import { http } from "../http";
import type { User } from "../account/types";
import type { Opportunity } from "../opportunities/client";

export type Application = {
  _id: string;
  opportunity: Opportunity | string;
  applicant: User | string;
  message?: string;
  status: "PENDING" | "ACCEPTED" | "DECLINED";
  createdAt?: string;
};

export const findApplicationsForOpportunity = async (opportunityId: string) => {
  const response = await http.get(`/api/opportunities/${opportunityId}/applications`);
  return response.data as Application[];
};

export const applyToOpportunity = async (opportunityId: string, message: string) => {
  const response = await http.post(`/api/opportunities/${opportunityId}/applications`, { message });
  return response.data as Application;
};

export const updateApplication = async (applicationId: string, status: "ACCEPTED" | "DECLINED") => {
  const response = await http.put(`/api/applications/${applicationId}`, { status });
  return response.data as Application;
};

export const findMyApplications = async (userId: string) => {
  const response = await http.get(`/api/users/${userId}/applications`);
  return response.data as Application[];
};

export const withdrawApplication = async (applicationId: string) => {
  await http.delete(`/api/applications/${applicationId}`);
};
