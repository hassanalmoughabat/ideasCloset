import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { z } from "zod";
import OpenAI from "openai";

// Initialize OpenAI client (optional - only if using AI features)
const openai = process.env.AI_INTEGRATIONS_OPENAI_API_KEY
  ? new OpenAI({
      apiKey: process.env.AI_INTEGRATIONS_OPENAI_API_KEY,
      baseURL: process.env.AI_INTEGRATIONS_OPENAI_BASE_URL,
    })
  : null;

// Default user ID for local development (no auth)
const DEFAULT_USER_ID = "local-user";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  // No auth setup needed for local development

  // === Maps Routes ===

  app.get(api.maps.list.path, async (req, res) => {
    const maps = await storage.getMindMaps(DEFAULT_USER_ID);
    res.json(maps);
  });

  app.post(api.maps.create.path, async (req, res) => {
    try {
      const input = api.maps.create.input.parse(req.body);
      const map = await storage.createMindMap({ ...input, userId: DEFAULT_USER_ID });
      res.status(201).json(map);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0].message });
      }
      throw err;
    }
  });

  app.get(api.maps.get.path, async (req, res) => {
    const mapId = parseInt(req.params.id);
    const map = await storage.getMindMap(mapId);
    if (!map) return res.status(404).json({ message: "Map not found" });

    const nodes = await storage.getMapNodes(mapId);
    const edges = await storage.getMapEdges(mapId);

    res.json({ ...map, nodes, edges });
  });

  app.put(api.maps.update.path, async (req, res) => {
    const mapId = parseInt(req.params.id);
    const input = api.maps.update.input.parse(req.body);
    const updated = await storage.updateMindMap(mapId, input);
    res.json(updated);
  });

  app.delete(api.maps.delete.path, async (req, res) => {
    const mapId = parseInt(req.params.id);
    await storage.deleteMindMap(mapId);
    res.status(204).send();
  });

  // === Sync Route ===
  app.post(api.nodes.sync.path, async (req, res) => {
    const mapId = parseInt(req.params.id);
    const { nodes, edges } = api.nodes.sync.input.parse(req.body);

    // Verify map exists
    const map = await storage.getMindMap(mapId);
    if (!map) return res.status(404).json({ message: "Map not found" });

    await storage.syncMap(mapId, nodes, edges);
    res.json({ success: true });
  });

  // === AI Generation Route ===
  app.post(api.ai.generate.path, async (req, res) => {
    try {
      if (!openai) {
        return res.status(503).json({
          message: "AI features are not configured. Please set AI_INTEGRATIONS_OPENAI_API_KEY in your .env file."
        });
      }

      const { topic, context } = api.ai.generate.input.parse(req.body);

      const prompt = `
        Generate 5 related sub-topics or ideas for the mind map node: "${topic}".
        ${context ? `Context: The parent context is "${context}".` : ""}
        Return ONLY a JSON array of strings. Example: ["Idea 1", "Idea 2"]
      `;

      const response = await openai.chat.completions.create({
        model: "gpt-5.1",
        messages: [
          { role: "system", content: "You are a helpful brainstorming assistant." },
          { role: "user", content: prompt }
        ],
        response_format: { type: "json_object" },
      });

      const content = response.choices[0].message.content || "{}";
      const result = JSON.parse(content);
      
      // Handle various JSON structures the model might return
      let ideas: string[] = [];
      if (Array.isArray(result)) {
        ideas = result;
      } else if (result.ideas && Array.isArray(result.ideas)) {
        ideas = result.ideas;
      } else {
        // Fallback: split by newlines if it failed to return JSON properly or returned unexpected key
        ideas = Object.values(result).flat() as string[];
      }

      res.json({ ideas: ideas.slice(0, 5) });

    } catch (error) {
      console.error("AI Generation error:", error);
      res.status(500).json({ message: "Failed to generate ideas" });
    }
  });

  // === Notes Routes ===
  app.get(api.notes.list.path, async (req, res) => {
    const mapId = parseInt(req.params.mapId);
    const notes = await storage.getMapNotes(mapId);
    res.json(notes);
  });

  app.post(api.notes.create.path, async (req, res) => {
    const mapId = parseInt(req.params.mapId);
    const input = api.notes.create.input.parse(req.body);
    const note = await storage.createMapNote(mapId, { ...input, mapId });
    res.status(201).json(note);
  });

  app.patch(api.notes.update.path, async (req, res) => {
    const id = parseInt(req.params.id);
    const input = api.notes.update.input.parse(req.body);
    const updated = await storage.updateMapNote(id, input);
    res.json(updated);
  });

  app.delete(api.notes.delete.path, async (req, res) => {
    const id = parseInt(req.params.id);
    await storage.deleteMapNote(id);
    res.status(204).send();
  });

  // === Tasks Routes ===
  app.get(api.tasks.list.path, async (req, res) => {
    const mapId = parseInt(req.params.mapId);
    const tasks = await storage.getMapTasks(mapId);
    res.json(tasks);
  });

  app.post(api.tasks.create.path, async (req, res) => {
    const mapId = parseInt(req.params.mapId);
    const input = api.tasks.create.input.parse(req.body);
    const task = await storage.createMapTask(mapId, { ...input, mapId });
    res.status(201).json(task);
  });

  app.patch(api.tasks.update.path, async (req, res) => {
    const id = parseInt(req.params.id);
    const input = api.tasks.update.input.parse(req.body);
    const updated = await storage.updateMapTask(id, input);
    res.json(updated);
  });

  app.delete(api.tasks.delete.path, async (req, res) => {
    const id = parseInt(req.params.id);
    await storage.deleteMapTask(id);
    res.status(204).send();
  });

  return httpServer;
}
