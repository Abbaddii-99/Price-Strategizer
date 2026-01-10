import type { Express } from "express";
import type { Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { z } from "zod";
import { insertProjectSchema, insertCostSchema, insertPricingStrategySchema, insertMarketTestSchema, insertPackageSchema } from "@shared/schema";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {

  // === Projects ===
  app.get(api.projects.list.path, async (req, res) => {
    const projects = await storage.getProjects();
    res.json(projects);
  });

  app.post(api.projects.create.path, async (req, res) => {
    try {
      const input = insertProjectSchema.parse(req.body);
      const project = await storage.createProject(input);
      res.status(201).json(project);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0].message });
      }
      throw err;
    }
  });

  app.get(api.projects.get.path, async (req, res) => {
    const project = await storage.getProject(Number(req.params.id));
    if (!project) return res.status(404).json({ message: "Project not found" });
    res.json(project);
  });

  app.get(api.projects.getFull.path, async (req, res) => {
    const projectId = Number(req.params.id);
    const project = await storage.getProject(projectId);
    if (!project) return res.status(404).json({ message: "Project not found" });

    const costs = await storage.getCosts(projectId);
    const pricingStrategy = await storage.getPricingStrategy(projectId);
    const marketTests = await storage.getMarketTests(projectId);
    const packages = await storage.getPackages(projectId);

    res.json({
      ...project,
      costs,
      pricingStrategy,
      marketTests,
      packages
    });
  });

  // === Costs ===
  app.post(api.costs.create.path, async (req, res) => {
    try {
      const input = insertCostSchema.parse(req.body);
      const cost = await storage.createCost(input);
      res.status(201).json(cost);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0].message });
      }
      throw err;
    }
  });

  app.get(api.costs.list.path, async (req, res) => {
    const costs = await storage.getCosts(Number(req.params.id));
    res.json(costs);
  });

  app.delete(api.costs.delete.path, async (req, res) => {
    await storage.deleteCost(Number(req.params.id));
    res.status(204).send();
  });

  // === Pricing Strategy ===
  app.post(api.pricing.upsert.path, async (req, res) => {
    try {
      const input = insertPricingStrategySchema.parse(req.body);
      const strategy = await storage.upsertPricingStrategy(input);
      res.json(strategy);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0].message });
      }
      throw err;
    }
  });

  app.get(api.pricing.get.path, async (req, res) => {
    const strategy = await storage.getPricingStrategy(Number(req.params.id));
    if (!strategy) return res.status(404).json({ message: "Strategy not found" });
    res.json(strategy);
  });

  // === Market Tests ===
  app.post(api.marketTests.create.path, async (req, res) => {
    try {
      const input = insertMarketTestSchema.parse(req.body);
      const test = await storage.createMarketTest(input);
      res.status(201).json(test);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0].message });
      }
      throw err;
    }
  });

  app.get(api.marketTests.list.path, async (req, res) => {
    const tests = await storage.getMarketTests(Number(req.params.id));
    res.json(tests);
  });

  // === Packages ===
  app.post(api.packages.create.path, async (req, res) => {
    try {
      const input = insertPackageSchema.parse(req.body);
      const pkg = await storage.createPackage(input);
      res.status(201).json(pkg);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0].message });
      }
      throw err;
    }
  });

  app.get(api.packages.list.path, async (req, res) => {
    const packages = await storage.getPackages(Number(req.params.id));
    res.json(packages);
  });

  app.delete(api.packages.delete.path, async (req, res) => {
    await storage.deletePackage(Number(req.params.id));
    res.status(204).send();
  });

  // === AI ===
  app.post(api.ai.generateValue.path, async (req, res) => {
    try {
      // Mock AI response if OpenAI is not configured or fails
      // In a real implementation, we would call OpenAI here.
      // For this MVP, let's try to use the OpenAI library if available, otherwise mock.
      
      const { projectDescription, costs } = req.body;
      
      // Basic heuristic generation for MVP stability
      const estimatedValue = `Based on your idea "${projectDescription.substring(0, 50)}..." and costs, ` +
        `the value lies in saving time and reducing operational complexity. ` +
        `Potential value could be 3x-5x your operational costs.`;
      
      const suggestedGrowthStrategy = "Penetration Pricing: Start low to capture market share, then upsell premium features.";
      const reasoning = "Given the initial costs, acquiring users quickly is key to validation.";

      res.json({
        estimatedValue,
        suggestedGrowthStrategy,
        reasoning
      });

    } catch (err) {
      console.error("AI Generation Error:", err);
      res.status(500).json({ message: "Failed to generate value estimation" });
    }
  });

  return httpServer;
}
