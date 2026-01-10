import { db } from "./db";
import {
  projects, costs, pricingStrategies, marketTests, packages,
  type InsertProject, type InsertCost, type InsertPricingStrategy,
  type InsertMarketTest, type InsertPackage,
  type Project, type Cost, type PricingStrategy, type MarketTest, type Package
} from "@shared/schema";
import { eq, desc } from "drizzle-orm";

export interface IStorage {
  // Projects
  getProjects(): Promise<Project[]>;
  getProject(id: number): Promise<Project | undefined>;
  createProject(project: InsertProject): Promise<Project>;
  
  // Costs
  getCosts(projectId: number): Promise<Cost[]>;
  createCost(cost: InsertCost): Promise<Cost>;
  deleteCost(id: number): Promise<void>;

  // Pricing Strategy
  getPricingStrategy(projectId: number): Promise<PricingStrategy | undefined>;
  upsertPricingStrategy(strategy: InsertPricingStrategy): Promise<PricingStrategy>;

  // Market Tests
  getMarketTests(projectId: number): Promise<MarketTest[]>;
  createMarketTest(test: InsertMarketTest): Promise<MarketTest>;

  // Packages
  getPackages(projectId: number): Promise<Package[]>;
  createPackage(pkg: InsertPackage): Promise<Package>;
  deletePackage(id: number): Promise<void>;
}

export class DatabaseStorage implements IStorage {
  // Projects
  async getProjects(): Promise<Project[]> {
    return await db.select().from(projects).orderBy(desc(projects.createdAt));
  }

  async getProject(id: number): Promise<Project | undefined> {
    const [project] = await db.select().from(projects).where(eq(projects.id, id));
    return project;
  }

  async createProject(insertProject: InsertProject): Promise<Project> {
    const [project] = await db.insert(projects).values(insertProject).returning();
    return project;
  }

  // Costs
  async getCosts(projectId: number): Promise<Cost[]> {
    return await db.select().from(costs).where(eq(costs.projectId, projectId));
  }

  async createCost(insertCost: InsertCost): Promise<Cost> {
    const [cost] = await db.insert(costs).values(insertCost).returning();
    return cost;
  }

  async deleteCost(id: number): Promise<void> {
    await db.delete(costs).where(eq(costs.id, id));
  }

  // Pricing Strategy
  async getPricingStrategy(projectId: number): Promise<PricingStrategy | undefined> {
    const [strategy] = await db.select().from(pricingStrategies).where(eq(pricingStrategies.projectId, projectId));
    return strategy;
  }

  async upsertPricingStrategy(insertStrategy: InsertPricingStrategy): Promise<PricingStrategy> {
    // Check if exists
    const [existing] = await db.select().from(pricingStrategies).where(eq(pricingStrategies.projectId, insertStrategy.projectId));
    
    if (existing) {
      const [updated] = await db.update(pricingStrategies)
        .set({ ...insertStrategy, updatedAt: new Date() })
        .where(eq(pricingStrategies.id, existing.id))
        .returning();
      return updated;
    } else {
      const [created] = await db.insert(pricingStrategies).values(insertStrategy).returning();
      return created;
    }
  }

  // Market Tests
  async getMarketTests(projectId: number): Promise<MarketTest[]> {
    return await db.select().from(marketTests)
      .where(eq(marketTests.projectId, projectId))
      .orderBy(desc(marketTests.createdAt));
  }

  async createMarketTest(insertTest: InsertMarketTest): Promise<MarketTest> {
    const [test] = await db.insert(marketTests).values(insertTest).returning();
    return test;
  }

  // Packages
  async getPackages(projectId: number): Promise<Package[]> {
    return await db.select().from(packages).where(eq(packages.projectId, projectId));
  }

  async createPackage(insertPackage: InsertPackage): Promise<Package> {
    const [pkg] = await db.insert(packages).values(insertPackage).returning();
    return pkg;
  }

  async deletePackage(id: number): Promise<void> {
    await db.delete(packages).where(eq(packages.id, id));
  }
}

export const storage = new DatabaseStorage();
