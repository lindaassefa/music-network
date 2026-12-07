import { http } from "../http";
import type { User } from "../account/types";

export const findFollowing = async (userId: string) => {
  const response = await http.get(`/api/users/${userId}/following`);
  return response.data as User[];
};

export const findFollowers = async (userId: string) => {
  const response = await http.get(`/api/users/${userId}/followers`);
  return response.data as User[];
};

export const follow = async (userId: string) => {
  const response = await http.post(`/api/users/${userId}/follows`);
  return response.data;
};

export const unfollow = async (userId: string) => {
  await http.delete(`/api/users/${userId}/follows`);
};
