import { sql } from "drizzle-orm";
import { pgTable, text, varchar, timestamp, integer } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const rooms = pgTable("rooms", {
  id: varchar("id").primaryKey(),
  createdAt: timestamp("created_at").default(sql`now()`).notNull(),
});

export const textEntries = pgTable("text_entries", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  roomId: varchar("room_id").notNull(),
  content: text("content").notNull(),
  createdAt: timestamp("created_at").default(sql`now()`).notNull(),
});

export const fileEntries = pgTable("file_entries", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  roomId: varchar("room_id").notNull(),
  filename: text("filename").notNull(),
  originalName: text("original_name").notNull(),
  size: integer("size").notNull(),
  mimeType: text("mime_type").notNull(),
  filePath: text("file_path").notNull(),
  createdAt: timestamp("created_at").default(sql`now()`).notNull(),
});

export const insertRoomSchema = createInsertSchema(rooms).omit({
  createdAt: true,
});

export const insertTextEntrySchema = createInsertSchema(textEntries).omit({
  id: true,
  createdAt: true,
});

export const insertFileEntrySchema = createInsertSchema(fileEntries).omit({
  id: true,
  createdAt: true,
});

export type InsertRoom = z.infer<typeof insertRoomSchema>;
export type Room = typeof rooms.$inferSelect;
export type InsertTextEntry = z.infer<typeof insertTextEntrySchema>;
export type TextEntry = typeof textEntries.$inferSelect;
export type InsertFileEntry = z.infer<typeof insertFileEntrySchema>;
export type FileEntry = typeof fileEntries.$inferSelect;

export type RoomData = {
  room: Room;
  textEntries: TextEntry[];
  fileEntries: FileEntry[];
};
