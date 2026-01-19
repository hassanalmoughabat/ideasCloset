import { db } from "./db";
import { 
  mindMaps, mapNodes, mapEdges, mapNotes_list, mapTasks,
  type MindMap, type InsertMindMap,
  type MapNode, type InsertMapNode,
  type MapEdge, type InsertMapEdge,
  type MapNote, type InsertMapNote,
  type MapTask, type InsertMapTask,
  users, type User
} from "@shared/schema";
import { eq, desc } from "drizzle-orm";

export interface IStorage {
  // Maps
  getMindMaps(userId: string): Promise<MindMap[]>;
  getMindMap(id: number): Promise<MindMap | undefined>;
  createMindMap(map: InsertMindMap): Promise<MindMap>;
  updateMindMap(id: number, map: Partial<InsertMindMap>): Promise<MindMap>;
  deleteMindMap(id: number): Promise<void>;

  // Nodes & Edges (Sync)
  getMapNodes(mapId: number): Promise<MapNode[]>;
  getMapEdges(mapId: number): Promise<MapEdge[]>;
  syncMap(mapId: number, nodes: InsertMapNode[], edges: InsertMapEdge[]): Promise<void>;
  
  // Auth stuff
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;

  // Notes
  getMapNotes(mapId: number): Promise<MapNote[]>;
  createMapNote(mapId: number, note: InsertMapNote): Promise<MapNote>;
  updateMapNote(id: number, note: Partial<InsertMapNote>): Promise<MapNote>;
  deleteMapNote(id: number): Promise<void>;

  // Tasks
  getMapTasks(mapId: number): Promise<MapTask[]>;
  createMapTask(mapId: number, task: InsertMapTask): Promise<MapTask>;
  updateMapTask(id: number, task: Partial<InsertMapTask>): Promise<MapTask>;
  deleteMapTask(id: number): Promise<void>;
}

export class DatabaseStorage implements IStorage {
  // Maps
  async getMindMaps(userId: string): Promise<MindMap[]> {
    return await db.select().from(mindMaps).where(eq(mindMaps.userId, userId)).orderBy(desc(mindMaps.createdAt));
  }

  async getMindMap(id: number): Promise<MindMap | undefined> {
    const [map] = await db.select().from(mindMaps).where(eq(mindMaps.id, id));
    return map;
  }

  async createMindMap(map: InsertMindMap): Promise<MindMap> {
    const [newMap] = await db.insert(mindMaps).values(map).returning();
    return newMap;
  }

  async updateMindMap(id: number, map: Partial<InsertMindMap>): Promise<MindMap> {
    const [updated] = await db.update(mindMaps).set(map).where(eq(mindMaps.id, id)).returning();
    return updated;
  }

  async deleteMindMap(id: number): Promise<void> {
    await db.delete(mindMaps).where(eq(mindMaps.id, id));
  }

  // Nodes & Edges
  async getMapNodes(mapId: number): Promise<MapNode[]> {
    return await db.select().from(mapNodes).where(eq(mapNodes.mapId, mapId));
  }

  async getMapEdges(mapId: number): Promise<MapEdge[]> {
    return await db.select().from(mapEdges).where(eq(mapEdges.mapId, mapId));
  }

  async syncMap(mapId: number, nodes: InsertMapNode[], edges: InsertMapEdge[]): Promise<void> {
    await db.transaction(async (tx) => {
      await tx.delete(mapNodes).where(eq(mapNodes.mapId, mapId));
      await tx.delete(mapEdges).where(eq(mapEdges.mapId, mapId));
      if (nodes.length > 0) {
        await tx.insert(mapNodes).values(nodes);
      }
      if (edges.length > 0) {
        await tx.insert(mapEdges).values(edges);
      }
    });
  }

  // User
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }
  
  async getUserByUsername(username: string): Promise<User | undefined> {
    return undefined; 
  }

  // Notes
  async getMapNotes(mapId: number): Promise<MapNote[]> {
    return await db.select().from(mapNotes_list).where(eq(mapNotes_list.mapId, mapId));
  }

  async createMapNote(mapId: number, note: InsertMapNote): Promise<MapNote> {
    const [newNote] = await db.insert(mapNotes_list).values({ ...note, mapId }).returning();
    return newNote;
  }

  async updateMapNote(id: number, note: Partial<InsertMapNote>): Promise<MapNote> {
    const [updated] = await db.update(mapNotes_list).set({ ...note, updatedAt: new Date() }).where(eq(mapNotes_list.id, id)).returning();
    return updated;
  }

  async deleteMapNote(id: number): Promise<void> {
    await db.delete(mapNotes_list).where(eq(mapNotes_list.id, id));
  }

  // Tasks
  async getMapTasks(mapId: number): Promise<MapTask[]> {
    return await db.select().from(mapTasks).where(eq(mapTasks.mapId, mapId));
  }

  async createMapTask(mapId: number, task: InsertMapTask): Promise<MapTask> {
    const [newTask] = await db.insert(mapTasks).values({ ...task, mapId }).returning();
    return newTask;
  }

  async updateMapTask(id: number, task: Partial<InsertMapTask>): Promise<MapTask> {
    const [updated] = await db.update(mapTasks).set(task).where(eq(mapTasks.id, id)).returning();
    return updated;
  }

  async deleteMapTask(id: number): Promise<void> {
    await db.delete(mapTasks).where(eq(mapTasks.id, id));
  }
}

export const storage = new DatabaseStorage();
