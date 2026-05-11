import { pgTable, serial, integer, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const gamePlaysTable = pgTable("game_plays", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull(),
  score: integer("score").notNull(),
  pointsEarned: integer("points_earned").notNull(),
  playedAt: timestamp("played_at").notNull().defaultNow(),
});

export const insertGamePlaySchema = createInsertSchema(gamePlaysTable).omit({ id: true, playedAt: true });
export type InsertGamePlay = z.infer<typeof insertGamePlaySchema>;
export type GamePlay = typeof gamePlaysTable.$inferSelect;
