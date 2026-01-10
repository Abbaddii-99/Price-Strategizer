import { pgTable, text, serial, integer, boolean, timestamp, jsonb, decimal } from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// === TABLE DEFINITIONS ===

export const projects = pgTable("projects", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  description: text("description").notNull(), // The "Idea"
  currency: text("currency").default("USD").notNull(), // EGP, USD, etc.
  language: text("language").default("en").notNull(), // en, ar
  createdAt: timestamp("created_at").defaultNow(),
});

export const costs = pgTable("costs", {
  id: serial("id").primaryKey(),
  projectId: integer("project_id").notNull(),
  name: text("name").notNull(), // e.g., "Server", "Design", "My Time"
  type: text("type").notNull(), // "development", "operation", "time", "tools"
  amount: decimal("amount", { precision: 10, scale: 2 }).notNull(),
  frequency: text("frequency").notNull(), // "one_time", "monthly", "yearly"
  description: text("description"),
});

export const pricingStrategies = pgTable("pricing_strategies", {
  id: serial("id").primaryKey(),
  projectId: integer("project_id").notNull(),
  marginPercentage: integer("margin_percentage").default(20), // Target margin
  minPrice: decimal("min_price", { precision: 10, scale: 2 }), // Calculated
  estimatedValue: text("estimated_value"), // AI Generated or user input
  initialPrice: decimal("initial_price", { precision: 10, scale: 2 }), // Set by user
  growthStrategy: text("growth_strategy"), // "penetration", "value", "subscription"
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const marketTests = pgTable("market_tests", {
  id: serial("id").primaryKey(),
  projectId: integer("project_id").notNull(),
  pricePoint: decimal("price_point", { precision: 10, scale: 2 }).notNull(),
  salesCount: integer("sales_count").default(0),
  feedbackScore: integer("feedback_score"), // 1-10
  feedbackNotes: text("feedback_notes"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const packages = pgTable("packages", {
  id: serial("id").primaryKey(),
  projectId: integer("project_id").notNull(),
  name: text("name").notNull(), // "Basic", "Pro", "Premium"
  price: decimal("price", { precision: 10, scale: 2 }).notNull(),
  features: text("features").array(), // List of features
  isActive: boolean("is_active").default(true),
});

// === RELATIONS ===

export const costsRelations = relations(costs, ({ one }) => ({
  project: one(projects, {
    fields: [costs.projectId],
    references: [projects.id],
  }),
}));

export const pricingStrategiesRelations = relations(pricingStrategies, ({ one }) => ({
  project: one(projects, {
    fields: [pricingStrategies.projectId],
    references: [projects.id],
  }),
}));

export const marketTestsRelations = relations(marketTests, ({ one }) => ({
  project: one(projects, {
    fields: [marketTests.projectId],
    references: [projects.id],
  }),
}));

export const packagesRelations = relations(packages, ({ one }) => ({
  project: one(projects, {
    fields: [packages.projectId],
    references: [projects.id],
  }),
}));

// === BASE SCHEMAS ===

export const insertProjectSchema = createInsertSchema(projects).omit({ id: true, createdAt: true });
export const insertCostSchema = createInsertSchema(costs).omit({ id: true });
export const insertPricingStrategySchema = createInsertSchema(pricingStrategies).omit({ id: true, updatedAt: true });
export const insertMarketTestSchema = createInsertSchema(marketTests).omit({ id: true, createdAt: true });
export const insertPackageSchema = createInsertSchema(packages).omit({ id: true });

// === TYPES ===

export type Project = typeof projects.$inferSelect;
export type InsertProject = z.infer<typeof insertProjectSchema>;

export type Cost = typeof costs.$inferSelect;
export type InsertCost = z.infer<typeof insertCostSchema>;

export type PricingStrategy = typeof pricingStrategies.$inferSelect;
export type InsertPricingStrategy = z.infer<typeof insertPricingStrategySchema>;

export type MarketTest = typeof marketTests.$inferSelect;
export type InsertMarketTest = z.infer<typeof insertMarketTestSchema>;

export type Package = typeof packages.$inferSelect;
export type InsertPackage = z.infer<typeof insertPackageSchema>;

// === API CONTRACT TYPES ===

// Project + Relations
export type ProjectWithDetails = Project & {
  costs?: Cost[];
  pricingStrategy?: PricingStrategy;
  marketTests?: MarketTest[];
  packages?: Package[];
};

// AI Request
export type GenerateValueRequest = {
  projectDescription: string;
  costs: Cost[];
};

export type GenerateValueResponse = {
  estimatedValue: string;
  suggestedGrowthStrategy: string;
  reasoning: string;
};
