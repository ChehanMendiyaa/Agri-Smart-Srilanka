import { loadEnvConfig } from "@next/env";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { connectDB, disconnectDB } from "../src/lib/server/db";
import { User } from "../src/lib/server/models";

const adminArgsSchema = z.object({
  email: z.string().trim().toLowerCase().email("Valid email address is required."),
  password: z
    .string()
    .min(12, "Admin password must be at least 12 characters long.")
    .max(128, "Password must not exceed 128 characters.")
    .regex(/[A-Za-z]/, "Password must contain at least one letter.")
    .regex(/[0-9]/, "Password must contain at least one number.")
    .refine(
      (value) => Buffer.byteLength(value, "utf8") <= 72,
      "Password must not exceed 72 UTF-8 bytes."
    ),
  name: z.string().trim().min(2).max(100),
});

function readArg(flag: string): string | undefined {
  const args = process.argv.slice(2);
  const idx = args.indexOf(flag);
  if (idx !== -1 && args[idx + 1]) return args[idx + 1];
  const prefix = `${flag}=`;
  const eqArg = args.find((a) => a.startsWith(prefix));
  return eqArg ? eqArg.slice(prefix.length) : undefined;
}

async function main() {
  loadEnvConfig(process.cwd());

  const email = readArg("--email") || process.env.ADMIN_EMAIL || "";
  const password = readArg("--password") || process.env.ADMIN_PASSWORD || "";
  const name = readArg("--name") || process.env.ADMIN_NAME || "System Administrator";

  const parsed = adminArgsSchema.safeParse({ email, password, name });
  if (!parsed.success) {
    console.error("Invalid arguments:", parsed.error.issues.map((i) => i.message).join(" "));
    console.error(
      "Usage: npm run create-admin -- --email admin@example.lk --password <StrongPassword12+> --name \"Admin Name\""
    );
    process.exit(1);
  }

  await connectDB();

  const passwordHash = await bcrypt.hash(parsed.data.password, 12);
  const existing = await User.findOne({ email: parsed.data.email });
  const isFirstAdmin = (await User.countDocuments({ role: "admin" })) === 0;

  if (existing) {
    existing.name = parsed.data.name;
    existing.role = "admin";
    existing.passwordHash = passwordHash;
    existing.active = true;
    existing.sessionVersion = (existing.sessionVersion ?? 0) + 1;
    if (isFirstAdmin) existing.isInitialAdmin = true;
    await existing.save();
    console.log(`Updated existing admin user: ${existing.email}`);
  } else {
    const created = await User.create({
      name: parsed.data.name,
      email: parsed.data.email,
      passwordHash,
      role: "admin",
      district: "Colombo",
      preferredLanguage: "en",
      active: true,
      isInitialAdmin: isFirstAdmin,
    });
    console.log(`Created new admin user: ${created.email} (id=${created._id})`);
  }

  await disconnectDB();
  process.exit(0);
}

main().catch(async (err) => {
  console.error("Failed to create admin user:", err instanceof Error ? err.message : err);
  await disconnectDB().catch(() => undefined);
  process.exit(1);
});
