import { pgTable, text, serial, timestamp, integer, real, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const analysesTable = pgTable("analyses", {
  id: serial("id").primaryKey(),
  uuid: text("uuid").notNull().unique(),
  source: text("source").notNull(),
  status: text("status").notNull().default("processing"),
  totalBalls: integer("total_balls").notNull().default(0),
  runs: integer("runs").notNull().default(0),
  fours: integer("fours").notNull().default(0),
  sixes: integer("sixes").notNull().default(0),
  ones: integer("ones").notNull().default(0),
  twos: integer("twos").notNull().default(0),
  threes: integer("threes").notNull().default(0),
  wickets: integer("wickets").notNull().default(0),
  extras: integer("extras").notNull().default(0),
  strikeRate: real("strike_rate"),
  overData: jsonb("over_data").notNull().default([]),
  trajectory: jsonb("trajectory").notNull().default([]),
  wagonWheel: jsonb("wagon_wheel").notNull().default([]),
  modelComparison: jsonb("model_comparison"),
  videoUrl: text("video_url"),
  processingTimeSeconds: real("processing_time_seconds"),
  errorMessage: text("error_message"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow().$onUpdate(() => new Date()),
});

export const insertAnalysisSchema = createInsertSchema(analysesTable).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});
export type InsertAnalysis = z.infer<typeof insertAnalysisSchema>;
export type Analysis = typeof analysesTable.$inferSelect;
