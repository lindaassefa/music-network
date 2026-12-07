import { http } from "../http";

export type CatalogArtist = {
  mbid: string;
  name?: string;
  sortName?: string;
  disambiguation?: string;
  artistType?: string;
  country?: string;
  genres?: string[];
  credits?: { mbid?: string; name?: string; type?: string }[];
};

export type ReleaseGroup = {
  mbid?: string;
  title?: string;
  primaryType?: string;
  firstReleaseDate?: string;
};

export type ArtistPage = {
  count: number;
  offset: number;
  limit: number;
  artists: CatalogArtist[];
};

export type ReleasePage = {
  count: number;
  offset: number;
  limit: number;
  releases: ReleaseGroup[];
};

export const searchArtists = async (query: string, offset = 0) => {
  const response = await http.get("/api/musicbrainz/artists", { params: { query, offset } });
  return response.data as ArtistPage;
};

export const findArtist = async (mbid: string) => {
  const response = await http.get(`/api/musicbrainz/artists/${mbid}`);
  return response.data as CatalogArtist;
};

export const findReleases = async (mbid: string, offset = 0) => {
  const response = await http.get(`/api/musicbrainz/artists/${mbid}/releases`, { params: { offset } });
  return response.data as ReleasePage;
};

export function catalogMessage(error: unknown) {
  const response = (error as { response?: { data?: { message?: string } } }).response;
  return response?.data?.message || "MusicBrainz did not respond. Try again in a moment.";
}
