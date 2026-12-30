import dotenv from "dotenv";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.resolve(__dirname, "../../.env") });

const rawGoogleClientId = (
  process.env.GOOGLE_CLIENT_ID ||
  process.env.VITE_GOOGLE_CLIENT_ID ||
  ""
).trim();
if (rawGoogleClientId.startsWith("GOCSPX-")) {
  console.warn(
    "[Config] Ignoring GOOGLE_CLIENT_ID because it starts with 'GOCSPX-' (that is a Google Client Secret). Use the Client ID ending in '.apps.googleusercontent.com'."
  );
}

export const env = {
  nodeEnv: process.env.NODE_ENV ?? "development",
  port: Number(process.env.PORT ?? 4000),
  mongodbUri:
    process.env.MONGODB_URI ?? "mongodb://127.0.0.1:27017/sabi-return-gifts",
  corsOrigin: process.env.CORS_ORIGIN ?? "http://localhost:5173",
  apiPrefix: process.env.API_PREFIX ?? "/api",
  storeName: process.env.STORE_NAME ?? "Sabi Return Gifts",
  storeCurrency: process.env.STORE_CURRENCY ?? "INR",
  whatsappNumber: process.env.WHATSAPP_NUMBER ?? "919363438753",
  memberDiscountPercent: Number(process.env.MEMBER_DISCOUNT_PERCENT ?? 5),
  adminEmail: process.env.ADMIN_EMAIL ?? "admin@sabireturngifts.com",
  adminPassword: process.env.ADMIN_PASSWORD ?? "SabiAdmin@2026",
  masterAdminId: (process.env.MASTER_ADMIN_ID ?? "SUBASH G").trim(),
  masterAdminPassword: process.env.MASTER_ADMIN_PASSWORD ?? "561997",
  customerAuthSecret:
    process.env.CUSTOMER_AUTH_SECRET ?? "sabi-return-gifts-member-secret-2026",
  googleClientId: rawGoogleClientId.startsWith("GOCSPX-") ? "" : rawGoogleClientId,
};

if (env.nodeEnv === "production") {
  if (env.adminPassword === "SabiAdmin@2026") {
    console.warn(
      "[Security] Using default ADMIN_PASSWORD in production. Set a strong ADMIN_PASSWORD in Render environment variables."
    );
  }
  if (env.masterAdminPassword === "561997") {
    console.warn(
      "[Security] Using default MASTER_ADMIN_PASSWORD in production. You can override MASTER_ADMIN_ID and MASTER_ADMIN_PASSWORD in Render environment variables."
    );
  }
  if (env.customerAuthSecret === "sabi-return-gifts-member-secret-2026") {
    console.warn(
      "[Security] Using default CUSTOMER_AUTH_SECRET in production. Set a random 32+ char secret in Render environment variables."
    );
  }
}
