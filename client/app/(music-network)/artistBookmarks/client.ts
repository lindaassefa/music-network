import { http } from "../http";
import type { CatalogArtist } from "../musicbrainz/client";

export type ArtistBookmark = {
  _id: string;
  user: string;
  artist: {
    _id: string;
    mbid: string;
    name?: string;
    artistType?: string;
    country?: string;
  } | null;
};

export const findArtistBookmarks = async (userId: string) => {
  const response = await http.get(`/api/users/${userId}/artist-bookmarks`);
  return response.data as ArtistBookmark[];
};

export const createArtistBookmark = async (mbid: string, artist: CatalogArtist) => {
  const response = await http.post(`/api/artists/${mbid}/bookmarks`, { artist });
  return response.data;
};

export const deleteArtistBookmark = async (mbid: string) => {
  await http.delete(`/api/artists/${mbid}/bookmarks`);
};
