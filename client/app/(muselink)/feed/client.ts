import { http } from "../http";

export type Activity = {
  _id: string;
  actor: string;
  verb: string;
  objectType?: string;
  objectId?: string;
  summary?: string;
  createdAt?: string;
};

export const findFeed = async () => {
  const response = await http.get("/api/feed");
  return response.data as Activity[];
};

export const findMyFeed = async () => {
  const response = await http.get("/api/feed/me");
  return response.data as Activity[];
};
