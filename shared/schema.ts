import { pgTable, text, serial, integer, boolean, timestamp, jsonb, varchar } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";
import { relations } from "drizzle-orm";

// Export Auth and Chat models from integrations
export * from "./models/auth";
export * from "./models/chat";

import { users } from "./models/auth";

// Mind Maps
export const mindMaps = pgTable("mind_maps", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").notNull().references(() => users.id),
  title: text("title").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Nodes (ReactFlow structure)
export const mapNodes = pgTable("map_nodes", {
  id: text("id").primaryKey(), // ReactFlow uses string IDs
  mapId: integer("map_id").notNull().references(() => mindMaps.id, { onDelete: "cascade" }),
  type: text("type").default("default"), // 'input', 'output', 'default', 'mindMapNode'
  position: jsonb("position").$type<{ x: number; y: number }>().notNull(),
  data: jsonb("data").$type<{ label: string; [key: string]: any }>().notNull(),
  width: integer("width"),
  height: integer("height"),
  parentId: text("parent_id"), // For grouping/nesting
  extent: text("extent"), // 'parent'
});

// Edges (ReactFlow structure)
export const mapEdges = pgTable("map_edges", {
  id: text("id").primaryKey(), // ReactFlow uses string IDs
  mapId: integer("map_id").notNull().references(() => mindMaps.id, { onDelete: "cascade" }),
  source: text("source").notNull(),
  target: text("target").notNull(),
  type: text("type").default("smoothstep"),
  animated: boolean("animated").default(false),
  label: text("label"),
});

// Notes per map
export const mapNotes_list = pgTable("map_notes_list", {
  id: serial("id").primaryKey(),
  mapId: integer("map_id").notNull().references(() => mindMaps.id, { onDelete: "cascade" }),
  title: text("title").notNull(),
  content: text("content").notNull().default(""),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Tasks per map
export const mapTasks = pgTable("map_tasks", {
  id: serial("id").primaryKey(),
  mapId: integer("map_id").notNull().references(() => mindMaps.id, { onDelete: "cascade" }),
  content: text("content").notNull(),
  completed: boolean("completed").default(false),
  createdAt: timestamp("created_at").defaultNow(),
});

// Relations
export const mindMapsRelations = relations(mindMaps, ({ one, many }) => ({
  user: one(users, {
    fields: [mindMaps.userId],
    references: [users.id],
  }),
  nodes: many(mapNodes),
  edges: many(mapEdges),
  notes: many(mapNotes_list),
  tasks: many(mapTasks),
}));

export const mapNotesListRelations = relations(mapNotes_list, ({ one }) => ({
  map: one(mindMaps, {
    fields: [mapNotes_list.mapId],
    references: [mindMaps.id],
  }),
}));

export const mapTasksRelations = relations(mapTasks, ({ one }) => ({
  map: one(mindMaps, {
    fields: [mapTasks.mapId],
    references: [mindMaps.id],
  }),
}));

// Schemas
export const insertMindMapSchema = createInsertSchema(mindMaps).omit({ id: true, createdAt: true, updatedAt: true });
export const insertMapNodeSchema = createInsertSchema(mapNodes);
export const insertMapEdgeSchema = createInsertSchema(mapEdges);
export const insertMapNoteSchema = createInsertSchema(mapNotes_list).omit({ id: true, createdAt: true, updatedAt: true });
export const insertMapTaskSchema = createInsertSchema(mapTasks).omit({ id: true, createdAt: true });

// Types
export type MindMap = typeof mindMaps.$inferSelect;
export type InsertMindMap = z.infer<typeof insertMindMapSchema>;
export type MapNode = typeof mapNodes.$inferSelect;
export type InsertMapNode = z.infer<typeof insertMapNodeSchema>;
export type MapEdge = typeof mapEdges.$inferSelect;
export type InsertMapEdge = z.infer<typeof insertMapEdgeSchema>;
export type MapNote = typeof mapNotes_list.$inferSelect;
export type InsertMapNote = z.infer<typeof insertMapNoteSchema>;
export type MapTask = typeof mapTasks.$inferSelect;
export type InsertMapTask = z.infer<typeof insertMapTaskSchema>;

// AI Types
export const generateIdeasSchema = z.object({
  topic: z.string(),
  context: z.string().optional(),
  nodeId: z.string().optional(), // Parent node to attach to
});

export type GenerateIdeasRequest = z.infer<typeof generateIdeasSchema>;
