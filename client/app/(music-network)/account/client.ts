import { http } from "../http";
import type { Role, User } from "./types";

export const signup = async (user: {
  username: string;
  password: string;
  firstName: string;
  lastName: string;
  email: string;
  role: Role;
}) => {
  const response = await http.post("/api/users/signup", user);
  return response.data as User;
};

export const signin = async (credentials: { username: string; password: string }) => {
  const response = await http.post("/api/users/signin", credentials);
  return response.data as User;
};

export const signout = async () => {
  await http.post("/api/users/signout");
};

export const profile = async () => {
  const response = await http.post("/api/users/profile");
  return response.data as User;
};

export const updateUser = async (user: User & { password?: string }) => {
  const response = await http.put(`/api/users/${user._id}`, user);
  return response.data as User;
};

export const findUsers = async () => {
  const response = await http.get("/api/users");
  return response.data as User[];
};

export const findUserById = async (userId: string) => {
  const response = await http.get(`/api/users/${userId}`);
  return response.data as User;
};
