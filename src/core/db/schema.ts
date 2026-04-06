import { sqliteTable, text, integer } from "drizzle-orm/sqlite-core";

export const users = sqliteTable("users", {
  id: text("id").primaryKey(),
  currentLp: integer("current_lp").notNull().default(0),
  rankTier: text("rank_tier").notNull().default("BRONZE"),
  createdAt: integer("created_at").notNull(),
  updatedAt: integer("updated_at").notNull(),
});

export const tasks = sqliteTable("tasks", {
  id: text("id").primaryKey(),
  userId: text("user_id")
    .notNull()
    .references(() => users.id),
  title: text("title").notNull(),
  difficulty: text("difficulty").notNull(), // 'LOW', 'MEDIUM', 'HIGH'
  status: text("status").notNull(), // 'TODO', 'DONE'
  createdAt: integer("created_at").notNull(),
  updatedAt: integer("updated_at").notNull(),
});

export const seasons = sqliteTable("seasons", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  startDate: integer("start_date").notNull(),
  endDate: integer("end_date").notNull(),
});

export const lpLogs = sqliteTable("lp_logs", {
  id: text("id").primaryKey(),
  userId: text("user_id")
    .notNull()
    .references(() => users.id),
  taskId: text("task_id").references(() => tasks.id),
  lpChange: integer("lp_change").notNull(),
  reason: text("reason").notNull(),
  seasonId: text("season_id")
    .notNull()
    .references(() => seasons.id),
  createdAt: integer("created_at").notNull(),
});
