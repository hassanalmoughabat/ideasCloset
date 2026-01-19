import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, buildUrl, type GenerateIdeasRequest } from "@shared/routes";
import { type InsertMindMap, type InsertMapNode, type InsertMapEdge, type MindMap } from "@shared/schema";
import { useToast } from "@/hooks/use-toast";
import { z } from "zod";

// ============================================
// MAPS HOOKS
// ============================================

export function useMaps() {
  return useQuery({
    queryKey: [api.maps.list.path],
    queryFn: async () => {
      const res = await fetch(api.maps.list.path, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch maps");
      return api.maps.list.responses[200].parse(await res.json());
    },
  });
}

export function useMap(id: number | null) {
  return useQuery({
    queryKey: [api.maps.get.path, id],
    enabled: !!id,
    queryFn: async () => {
      if (!id) throw new Error("ID required");
      const url = buildUrl(api.maps.get.path, { id });
      const res = await fetch(url, { credentials: "include" });
      if (res.status === 404) return null;
      if (!res.ok) throw new Error("Failed to fetch map");
      return api.maps.get.responses[200].parse(await res.json());
    },
  });
}

export function useCreateMap() {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  
  return useMutation({
    mutationFn: async (data: InsertMindMap) => {
      const res = await fetch(api.maps.create.path, {
        method: api.maps.create.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to create map");
      return api.maps.create.responses[201].parse(await res.json());
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.maps.list.path] });
      toast({ title: "Map created", description: "Start brainstorming!" });
    },
    onError: (err) => {
      toast({ title: "Error", description: err.message, variant: "destructive" });
    }
  });
}

export function useUpdateMap() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async ({ id, ...updates }: { id: number } & Partial<InsertMindMap>) => {
      const url = buildUrl(api.maps.update.path, { id });
      const res = await fetch(url, {
        method: api.maps.update.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updates),
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to update map");
      return api.maps.update.responses[200].parse(await res.json());
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: [api.maps.list.path] });
      queryClient.invalidateQueries({ queryKey: [api.maps.get.path, data.id] });
    },
    onError: (err) => {
      toast({ title: "Error", description: err.message, variant: "destructive" });
    }
  });
}

export function useDeleteMap() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async (id: number) => {
      const url = buildUrl(api.maps.delete.path, { id });
      const res = await fetch(url, { 
        method: api.maps.delete.method, 
        credentials: "include" 
      });
      if (!res.ok) throw new Error("Failed to delete map");
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.maps.list.path] });
      toast({ title: "Map deleted" });
    },
    onError: (err) => {
      toast({ title: "Error", description: err.message, variant: "destructive" });
    }
  });
}

// ============================================
// NODES & SYNC HOOKS
// ============================================

export function useSyncMap() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async ({ id, nodes, edges }: { id: number, nodes: InsertMapNode[], edges: InsertMapEdge[] }) => {
      const url = buildUrl(api.nodes.sync.path, { id });
      const res = await fetch(url, {
        method: api.nodes.sync.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ nodes, edges }),
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to sync map");
      return api.nodes.sync.responses[200].parse(await res.json());
    },
    onError: (err) => {
      toast({ title: "Sync failed", description: err.message, variant: "destructive" });
    }
  });
}

// ============================================
// AI HOOKS
// ============================================

export function useGenerateIdeas() {
  const { toast } = useToast();

  return useMutation({
    mutationFn: async (data: GenerateIdeasRequest) => {
      const res = await fetch(api.ai.generate.path, {
        method: api.ai.generate.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to generate ideas");
      return api.ai.generate.responses[200].parse(await res.json());
    },
    onError: (err) => {
      toast({ title: "AI Error", description: err.message, variant: "destructive" });
    }
  });
}
