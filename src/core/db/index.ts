import { drizzle } from "drizzle-orm/d1";
import * as schema from "./schema";

export function getDb(envDB: D1Database) {
  return drizzle(envDB, { schema });
}
