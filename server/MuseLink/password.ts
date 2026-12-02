import bcrypt from "bcryptjs";

const ROUNDS = 10;

export function isHashedPassword(password: string) {
  return password.startsWith("$2a$") || password.startsWith("$2b$") || password.startsWith("$2y$");
}

export const hashPassword = (password: string) => bcrypt.hash(password, ROUNDS);

export const passwordsMatch = (password: string, hashed: string) => bcrypt.compare(password, hashed);
