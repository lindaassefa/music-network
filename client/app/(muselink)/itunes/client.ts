import { http } from "../http";

export type ItunesItem = {
  itunesId: string;
  trackName?: string;
  collectionName?: string;
  artistName?: string;
  artworkUrl100?: string;
  previewUrl?: string;
  primaryGenreName?: string;
  releaseDate?: string;
  trackTimeMillis?: number;
  kind?: string;
  wrapperType?: string;
  reviewCount?: number;
  bookmarkCount?: number;
};

export const PAGE_SIZE = 12;

export const searchItunes = async (term: string, entity: string, offset = 0) => {
  const response = await http.get("/api/itunes/search", { params: { term, entity, offset } });
  return response.data as {
    resultCount: number;
    offset: number;
    limit: number;
    hasMore: boolean;
    results: ItunesItem[];
  };
};

export const lookupItunes = async (itunesId: string) => {
  const response = await http.get(`/api/itunes/lookup/${itunesId}`);
  return response.data as ItunesItem;
};

export function itemName(item: ItunesItem) {
  return item.trackName || item.collectionName || item.artistName || "Untitled";
}
