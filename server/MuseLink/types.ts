export type Role = "ARTIST" | "PRODUCER" | "INDUSTRY";

export type UserRecord = {
  _id: string;
  username: string;
  password?: string;
  firstName?: string;
  lastName?: string;
  email?: string;
  phone?: string;
  bio?: string;
  location?: string;
  profileImage?: string;
  role: Role;
  profileVisibility?: "PUBLIC" | "PRIVATE";
  stageName?: string;
  genres?: string[];
  instruments?: string[];
  seeking?: boolean;
  studioName?: string;
  daw?: string;
  specialties?: string[];
  organization?: string;
  jobTitle?: string;
  focusArea?: string;
  createdAt?: string;
  updatedAt?: string;
};
