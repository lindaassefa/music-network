import { http } from "../http";
import type { User } from "../account/types";
import type { ItunesItem } from "../itunes/client";

export type Review = {
  _id: string;
  author: User | null;
  itunesId: string;
  body: string;
  createdAt?: string;
  track?: { name?: string; artistName?: string; itunesId: string } | null;
};

export const findReviews = async (itunesId: string) => {
  const response = await http.get(`/api/tracks/${itunesId}/reviews`);
  return response.data as Review[];
};

export const findReviewsByUser = async (userId: string) => {
  const response = await http.get(`/api/users/${userId}/reviews`);
  return response.data as Review[];
};

export const createReview = async (itunesId: string, body: string, track: ItunesItem) => {
  const response = await http.post(`/api/tracks/${itunesId}/reviews`, { body, track });
  return response.data as Review;
};

export const updateReview = async (reviewId: string, body: string) => {
  const response = await http.put(`/api/reviews/${reviewId}`, { body });
  return response.data as Review;
};

export const deleteReview = async (reviewId: string) => {
  await http.delete(`/api/reviews/${reviewId}`);
};
