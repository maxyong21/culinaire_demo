// Build-time helpers (server side) for generateStaticParams — read the same hardcoded data.
import seed from "@/data/demo.json";
import type { DB } from "./types";
import { activeEdition } from "./queries";

export const seedDb = seed as unknown as DB;
export const seedActive = () => activeEdition(seedDb);
