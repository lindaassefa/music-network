import { http } from "../http";
import type { ItunesItem } from "../itunes/client";

export type Bookmark = {
  _id: string;
  user: string;
  track: {
    _id: string;
    itunesId: string;
    name?: string;
    artistName?: string;
    artworkUrl?: string;
  } | null;
};

export const findBookmarks = async (userId: string) => {
  const response = await http.get(`/api/users/${userId}/bookmarks`);
  return response.data as Bookmark[];
};

export const createBookmark = async (itunesId: string, track: ItunesItem) => {
  const response = await http.post(`/api/tracks/${itunesId}/bookmarks`, { track });
  return response.data;
};

export const deleteBookmark = async (itunesId: string) => {
  await http.delete(`/api/tracks/${itunesId}/bookmarks`);
};
