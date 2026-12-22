/**
 * Creates or resets an administrator account. Passwords are never stored in code.
 *   npm run admin:create                      (interactive prompts)
 *   ADMIN_EMAIL=.. ADMIN_PASSWORD=.. npm run admin:create
 */
import "dotenv/config";
import readline from "node:readline";
import mongoose from "mongoose";
import { connectDB } from "../src/lib/db/connect";
import { AdminUser } from "../src/models/AdminUser";
import { AdminSession } from "../src/models/AdminSession";
import { hashPassword, passwordProblems } from "../src/lib/auth/password";

function ask(question: string, hidden = false): Promise<string> {
  const rl = readline.createInterface({ input: process.stdin, output: process.stdout, terminal: true });
  if (hidden) {
    const out = rl as unknown as { _writeToOutput: (s: string) => void; output: NodeJS.WriteStream };
    out._writeToOutput = (s: string) => { if (s.includes(question)) out.output.write(s); else out.output.write("*"); };
  }
  return new Promise((resolve) => rl.question(question, (a) => { rl.close(); if (hidden) process.stdout.write("\n"); resolve(a.trim()); }));
}

async function main() {
  const email = (process.env.ADMIN_EMAIL || (await ask("Admin email: "))).toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new Error("Invalid email address");
  const password = process.env.ADMIN_PASSWORD || (await ask("Password (min 12 chars, upper/lower case, number): ", true));
  const problems = passwordProblems(password);
  if (problems.length) throw new Error(`Password needs ${problems.join(", ")}`);
  if (!process.env.ADMIN_PASSWORD) {
    const again = await ask("Confirm password: ", true);
    if (again !== password) throw new Error("Passwords do not match");
  }
  const name = process.env.ADMIN_NAME || "Administrator";

  await connectDB();
  const existing = await AdminUser.findOne({ email });
  const passwordHash = await hashPassword(password);
  if (existing) {
    existing.set({ passwordHash, active: true });
    await existing.save();
    await AdminSession.deleteMany({ user: existing._id });
    console.log(`Password reset for ${email}. Existing sessions were signed out.`);
  } else {
    await AdminUser.create({ email, name, passwordHash });
    console.log(`Administrator ${email} created.`);
  }
}

main()
  .catch((e) => { console.error("Failed:", e instanceof Error ? e.message : e); process.exitCode = 1; })
  .finally(() => mongoose.disconnect());
