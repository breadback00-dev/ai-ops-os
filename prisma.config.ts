// prisma.config.ts — Prisma 7 configuration
// dotenv/config loads .env; also load .env.local for Next.js local dev
import "dotenv/config";
import { config } from "dotenv";
config({ path: ".env.local", override: true });
import { defineConfig } from "prisma/config";

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: {
    path: "prisma/migrations",
  },
  datasource: {
    url: process.env["DATABASE_URL"],
  },
});
