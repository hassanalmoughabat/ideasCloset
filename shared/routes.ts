import { z } from 'zod';
import { 
  insertMindMapSchema, 
  insertMapNodeSchema, 
  insertMapEdgeSchema,
  insertMapNoteSchema,
  insertMapTaskSchema,
  mindMaps,
  mapNodes,
  mapEdges,
  mapNotes_list,
  mapTasks,
  generateIdeasSchema
} from './schema';

export const errorSchemas = {
  validation: z.object({
    message: z.string(),
    field: z.string().optional(),
  }),
  notFound: z.object({
    message: z.string(),
  }),
  internal: z.object({
    message: z.string(),
  }),
};

export const api = {
  maps: {
    list: {
      method: 'GET' as const,
      path: '/api/maps',
      responses: {
        200: z.array(z.custom<typeof mindMaps.$inferSelect>()),
      },
    },
    create: {
      method: 'POST' as const,
      path: '/api/maps',
      input: insertMindMapSchema,
      responses: {
        201: z.custom<typeof mindMaps.$inferSelect>(),
        400: errorSchemas.validation,
      },
    },
    get: {
      method: 'GET' as const,
      path: '/api/maps/:id',
      responses: {
        200: z.custom<typeof mindMaps.$inferSelect & { nodes: typeof mapNodes.$inferSelect[], edges: typeof mapEdges.$inferSelect[] }>(),
        404: errorSchemas.notFound,
      },
    },
    update: {
      method: 'PUT' as const,
      path: '/api/maps/:id',
      input: insertMindMapSchema.partial(),
      responses: {
        200: z.custom<typeof mindMaps.$inferSelect>(),
        404: errorSchemas.notFound,
      },
    },
    delete: {
      method: 'DELETE' as const,
      path: '/api/maps/:id',
      responses: {
        204: z.void(),
        404: errorSchemas.notFound,
      },
    },
  },
  nodes: {
    sync: { // Bulk update/create/delete for a map
      method: 'POST' as const,
      path: '/api/maps/:id/sync',
      input: z.object({
        nodes: z.array(insertMapNodeSchema),
        edges: z.array(insertMapEdgeSchema),
      }),
      responses: {
        200: z.object({ success: z.boolean() }),
        404: errorSchemas.notFound,
      },
    }
  },
  ai: {
    generate: {
      method: 'POST' as const,
      path: '/api/ai/generate',
      input: generateIdeasSchema,
      responses: {
        200: z.object({
          ideas: z.array(z.string()),
        }),
      },
    }
  },
  notes: {
    list: {
      method: 'GET' as const,
      path: '/api/maps/:mapId/notes',
      responses: {
        200: z.array(z.custom<typeof mapNotes_list.$inferSelect>()),
      },
    },
    create: {
      method: 'POST' as const,
      path: '/api/maps/:mapId/notes',
      input: insertMapNoteSchema,
      responses: {
        201: z.custom<typeof mapNotes_list.$inferSelect>(),
      },
    },
    update: {
      method: 'PATCH' as const,
      path: '/api/notes/:id',
      input: insertMapNoteSchema.partial(),
      responses: {
        200: z.custom<typeof mapNotes_list.$inferSelect>(),
      },
    },
    delete: {
      method: 'DELETE' as const,
      path: '/api/notes/:id',
      responses: {
        204: z.void(),
      },
    },
  },
  tasks: {
    list: {
      method: 'GET' as const,
      path: '/api/maps/:mapId/tasks',
      responses: {
        200: z.array(z.custom<typeof mapTasks.$inferSelect>()),
      },
    },
    create: {
      method: 'POST' as const,
      path: '/api/maps/:mapId/tasks',
      input: insertMapTaskSchema,
      responses: {
        201: z.custom<typeof mapTasks.$inferSelect>(),
      },
    },
    update: {
      method: 'PATCH' as const,
      path: '/api/tasks/:id',
      input: insertMapTaskSchema.partial(),
      responses: {
        200: z.custom<typeof mapTasks.$inferSelect>(),
      },
    },
    delete: {
      method: 'DELETE' as const,
      path: '/api/tasks/:id',
      responses: {
        204: z.void(),
      },
    },
  }
};

export function buildUrl(path: string, params?: Record<string, string | number>): string {
  let url = path;
  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      if (url.includes(`:${key}`)) {
        url = url.replace(`:${key}`, String(value));
      }
    });
  }
  return url;
}
