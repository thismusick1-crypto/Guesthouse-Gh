import { pgTable, serial, text, real, boolean, jsonb, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema, createUpdateSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const guesthousesTable = pgTable("guesthouses", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  region: text("region").notNull(),
  city: text("city").notNull(),
  description: text("description").notNull(),
  phone: text("phone").notNull(),
  whatsapp: text("whatsapp"),
  pricePerNight: real("price_per_night").notNull(),
  rating: real("rating").notNull().default(0),
  featured: boolean("featured").notNull().default(false),
  images: jsonb("images").$type<string[]>().notNull().default([]),
  amenities: jsonb("amenities").$type<string[]>().notNull().default([]),
  latitude: real("latitude"),
  longitude: real("longitude"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const insertGuesthouseSchema = createInsertSchema(guesthousesTable).omit({ id: true, createdAt: true });
export const updateGuesthouseSchema = createUpdateSchema(guesthousesTable).omit({ id: true, createdAt: true });

export type InsertGuesthouse = z.infer<typeof insertGuesthouseSchema>;
export type UpdateGuesthouse = z.infer<typeof updateGuesthouseSchema>;
export type Guesthouse = typeof guesthousesTable.$inferSelect;
