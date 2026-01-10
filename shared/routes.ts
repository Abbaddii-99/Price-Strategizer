import { z } from 'zod';
import { 
  insertProjectSchema, 
  insertCostSchema, 
  insertPricingStrategySchema, 
  insertMarketTestSchema, 
  insertPackageSchema,
  projects,
  costs,
  pricingStrategies,
  marketTests,
  packages
} from './schema';

// Shared error schemas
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
  projects: {
    list: {
      method: 'GET' as const,
      path: '/api/projects',
      responses: {
        200: z.array(z.custom<typeof projects.$inferSelect>()),
      },
    },
    create: {
      method: 'POST' as const,
      path: '/api/projects',
      input: insertProjectSchema,
      responses: {
        201: z.custom<typeof projects.$inferSelect>(),
        400: errorSchemas.validation,
      },
    },
    get: {
      method: 'GET' as const,
      path: '/api/projects/:id',
      responses: {
        200: z.custom<typeof projects.$inferSelect>(),
        404: errorSchemas.notFound,
      },
    },
    getFull: { // Get project with all relations
      method: 'GET' as const,
      path: '/api/projects/:id/full',
      responses: {
        200: z.custom<any>(), // Typed manually in implementation as ProjectWithDetails
        404: errorSchemas.notFound,
      },
    }
  },
  costs: {
    create: {
      method: 'POST' as const,
      path: '/api/costs',
      input: insertCostSchema,
      responses: {
        201: z.custom<typeof costs.$inferSelect>(),
        400: errorSchemas.validation,
      },
    },
    delete: {
      method: 'DELETE' as const,
      path: '/api/costs/:id',
      responses: {
        204: z.void(),
        404: errorSchemas.notFound,
      },
    },
    list: {
      method: 'GET' as const,
      path: '/api/projects/:id/costs',
      responses: {
        200: z.array(z.custom<typeof costs.$inferSelect>()),
      },
    }
  },
  pricing: {
    upsert: {
      method: 'POST' as const,
      path: '/api/pricing',
      input: insertPricingStrategySchema,
      responses: {
        200: z.custom<typeof pricingStrategies.$inferSelect>(),
        400: errorSchemas.validation,
      },
    },
    get: {
      method: 'GET' as const,
      path: '/api/projects/:id/pricing',
      responses: {
        200: z.custom<typeof pricingStrategies.$inferSelect>(),
        404: errorSchemas.notFound,
      },
    }
  },
  marketTests: {
    create: {
      method: 'POST' as const,
      path: '/api/market-tests',
      input: insertMarketTestSchema,
      responses: {
        201: z.custom<typeof marketTests.$inferSelect>(),
        400: errorSchemas.validation,
      },
    },
    list: {
      method: 'GET' as const,
      path: '/api/projects/:id/market-tests',
      responses: {
        200: z.array(z.custom<typeof marketTests.$inferSelect>()),
      },
    }
  },
  packages: {
    create: {
      method: 'POST' as const,
      path: '/api/packages',
      input: insertPackageSchema,
      responses: {
        201: z.custom<typeof packages.$inferSelect>(),
        400: errorSchemas.validation,
      },
    },
    list: {
      method: 'GET' as const,
      path: '/api/projects/:id/packages',
      responses: {
        200: z.array(z.custom<typeof packages.$inferSelect>()),
      },
    },
    delete: {
      method: 'DELETE' as const,
      path: '/api/packages/:id',
      responses: {
        204: z.void(),
        404: errorSchemas.notFound,
      },
    }
  },
  ai: {
    generateValue: {
      method: 'POST' as const,
      path: '/api/ai/generate-value',
      input: z.object({
        projectDescription: z.string(),
        costs: z.array(z.any()), // Partial cost objects
      }),
      responses: {
        200: z.object({
          estimatedValue: z.string(),
          suggestedGrowthStrategy: z.string(),
          reasoning: z.string(),
        }),
        500: errorSchemas.internal,
      },
    }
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
