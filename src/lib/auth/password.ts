import bcrypt from "bcryptjs";

const ROUNDS = 12;
export const hashPassword = (pw: string) => bcrypt.hash(pw, ROUNDS);
export const verifyPassword = (pw: string, hash: string) => bcrypt.compare(pw, hash);

// Used to keep login timing constant when the email does not exist.
let dummy: Promise<string> | null = null;
export const dummyHash = () => (dummy ??= bcrypt.hash("timing-equaliser-not-a-password", ROUNDS));

export function passwordProblems(pw: string): string[] {
  const p: string[] = [];
  if (pw.length < 12) p.push("at least 12 characters");
  if (!/[a-z]/.test(pw) || !/[A-Z]/.test(pw)) p.push("upper and lower case letters");
  if (!/\d/.test(pw)) p.push("a number");
  return p;
}
