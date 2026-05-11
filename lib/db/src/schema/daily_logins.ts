import { pgTable, serial, integer, date, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const dailyLoginsTable = pgTable("daily_logins", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull(),
  loginDate: date("login_date").notNull(),
  pointsEarned: integer("points_earned").notNull().default(0),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const insertDailyLoginSchema = createInsertSchema(dailyLoginsTable).omit({ id: true, createdAt: true });
export type InsertDailyLogin = z.infer<typeof insertDailyLoginSchema>;
export type DailyLogin = typeof dailyLoginsTable.$inferSelect;
