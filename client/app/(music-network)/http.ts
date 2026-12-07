import axios from "axios";

const configured = process.env.NEXT_PUBLIC_HTTP_SERVER;
if (!configured && process.env.NODE_ENV === "production") {
  throw new Error("NEXT_PUBLIC_HTTP_SERVER is required in production.");
}

export const HTTP_SERVER = configured || "http://localhost:4000";

export const http = axios.create({
  baseURL: HTTP_SERVER,
  withCredentials: true,
});
