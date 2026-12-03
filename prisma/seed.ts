import { PrismaClient } from "@prisma/client";
import { runSeed } from "../src/server/seed";

const db = new PrismaClient();
runSeed(db)
  .catch((e) => { console.error(e); process.exit(1); })
  .finally(() => db.$disconnect());
