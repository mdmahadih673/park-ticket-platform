import { config } from "dotenv";
import { fileURLToPath } from "node:url";
import { createAuth } from "../src/lib/auth.js";
import { connectToMongoDB, db, disconnectFromMongoDB, mongoClient } from "../src/config/db.js";
import { getBackendEnv } from "../src/config/env.js";

config({ path: fileURLToPath(new URL("../../frontend/.env.local", import.meta.url)) });

const demoRoles = [
  { role: "CUSTOMER", label: "Customer", name: "Demo Customer", emailKey: "DEMO_CUSTOMER_EMAIL", passwordKey: "DEMO_CUSTOMER_PASSWORD" },
  { role: "PARK_STAFF", label: "Park Staff", name: "Demo Park Staff", emailKey: "DEMO_PARK_STAFF_EMAIL", passwordKey: "DEMO_PARK_STAFF_PASSWORD" },
  { role: "SHOP_OWNER", label: "Shop Owner", name: "Demo Shop Owner", emailKey: "DEMO_SHOP_OWNER_EMAIL", passwordKey: "DEMO_SHOP_OWNER_PASSWORD" },
  { role: "ENTERTAINMENT_OPERATOR", label: "Entertainment Center Operator", name: "Demo Entertainment Operator", emailKey: "DEMO_ENTERTAINMENT_OPERATOR_EMAIL", passwordKey: "DEMO_ENTERTAINMENT_OPERATOR_PASSWORD" },
  { role: "PRIMARY_PARK_MANAGER", label: "Primary Park Manager", name: "Demo Park Manager", emailKey: "DEMO_PRIMARY_PARK_MANAGER_EMAIL", passwordKey: "DEMO_PRIMARY_PARK_MANAGER_PASSWORD" },
  { role: "SUPER_ADMIN", label: "Super Admin", name: "Demo Super Admin", emailKey: "DEMO_SUPER_ADMIN_EMAIL", passwordKey: "DEMO_SUPER_ADMIN_PASSWORD" },
] as const;

function requiredDemoValue(key: string) {
  const value = process.env[key]?.trim();
  if (!value) throw new Error(`Missing ${key} in frontend/.env.local.`);
  return value;
}

async function seedDemoAccounts() {
  const env = getBackendEnv();
  if (env.NODE_ENV !== "development") {
    throw new Error("Demo accounts can only be seeded when NODE_ENV=development.");
  }

  const accounts = demoRoles.map((demo) => ({
    ...demo,
    email: requiredDemoValue(demo.emailKey),
    password: requiredDemoValue(demo.passwordKey),
  }));

  if (new Set(accounts.map((account) => account.email.toLowerCase())).size !== accounts.length) {
    throw new Error("Each demo role must use a different email address.");
  }

  await connectToMongoDB();
  const auth = createAuth(db, mongoClient);

  for (const account of accounts) {
    const existing = await db.collection("user").findOne({ email: account.email });
    if (existing) {
      if (existing.role !== account.role || existing.is_active !== true) {
        throw new Error(`Existing demo user does not match the expected role or active state: ${account.label}.`);
      }
      console.log(`${account.label}: already seeded`);
      continue;
    }

    await auth.api.signUpEmail({
      body: { name: account.name, email: account.email, password: account.password },
      headers: new Headers({ origin: env.FRONTEND_URL }),
    });

    const result = await db.collection("user").updateOne(
      { email: account.email },
      { $set: { role: account.role, is_active: true } },
    );
    if (result.matchedCount !== 1) {
      throw new Error(`Could not assign the expected demo role: ${account.label}.`);
    }

    console.log(`${account.label}: created`);
  }

  console.log("Additional Manager: skipped because it is not a separate role in the current role catalog.");
}

try {
  await seedDemoAccounts();
} finally {
  await disconnectFromMongoDB();
}
