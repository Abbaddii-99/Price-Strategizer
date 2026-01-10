import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, buildUrl, type InsertProject, type InsertCost, type InsertPricingStrategy, type InsertMarketTest, type InsertPackage } from "@shared/routes";
import { type ProjectWithDetails, type GenerateValueResponse } from "@shared/schema";
import { useToast } from "@/hooks/use-toast";

// === PROJECTS ===

export function useProjects() {
  return useQuery({
    queryKey: [api.projects.list.path],
    queryFn: async () => {
      const res = await fetch(api.projects.list.path);
      if (!res.ok) throw new Error("Failed to fetch projects");
      return api.projects.list.responses[200].parse(await res.json());
    },
  });
}

export function useProject(id: number) {
  return useQuery({
    queryKey: [api.projects.getFull.path, id],
    queryFn: async () => {
      const url = buildUrl(api.projects.getFull.path, { id });
      const res = await fetch(url);
      if (!res.ok) throw new Error("Failed to fetch project details");
      return res.json() as Promise<ProjectWithDetails>; 
    },
    enabled: !!id,
  });
}

export function useCreateProject() {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  
  return useMutation({
    mutationFn: async (data: InsertProject) => {
      const res = await fetch(api.projects.create.path, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error("Failed to create project");
      return api.projects.create.responses[201].parse(await res.json());
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.projects.list.path] });
      toast({ title: "Success", description: "Project created successfully" });
    },
    onError: (error) => {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    }
  });
}

// === COSTS ===

export function useCreateCost() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async (data: InsertCost) => {
      const res = await fetch(api.costs.create.path, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error("Failed to add cost");
      return api.costs.create.responses[201].parse(await res.json());
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: [api.projects.getFull.path, variables.projectId] });
      toast({ title: "Success", description: "Cost added successfully" });
    },
  });
}

export function useDeleteCost() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async ({ id, projectId }: { id: number, projectId: number }) => {
      const url = buildUrl(api.costs.delete.path, { id });
      const res = await fetch(url, { method: "DELETE" });
      if (!res.ok) throw new Error("Failed to delete cost");
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: [api.projects.getFull.path, variables.projectId] });
      toast({ title: "Success", description: "Cost deleted" });
    },
  });
}

// === PRICING STRATEGY ===

export function useUpsertPricingStrategy() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async (data: InsertPricingStrategy) => {
      const res = await fetch(api.pricing.upsert.path, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error("Failed to save pricing strategy");
      return api.pricing.upsert.responses[200].parse(await res.json());
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: [api.projects.getFull.path, variables.projectId] });
      toast({ title: "Saved", description: "Pricing strategy updated" });
    },
  });
}

// === MARKET TESTS ===

export function useCreateMarketTest() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async (data: InsertMarketTest) => {
      const res = await fetch(api.marketTests.create.path, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error("Failed to log market test");
      return api.marketTests.create.responses[201].parse(await res.json());
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: [api.projects.getFull.path, variables.projectId] });
      toast({ title: "Success", description: "Market test logged" });
    },
  });
}

// === PACKAGES ===

export function useCreatePackage() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async (data: InsertPackage) => {
      const res = await fetch(api.packages.create.path, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error("Failed to create package");
      return api.packages.create.responses[201].parse(await res.json());
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: [api.projects.getFull.path, variables.projectId] });
      toast({ title: "Success", description: "Package created" });
    },
  });
}

export function useDeletePackage() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async ({ id, projectId }: { id: number, projectId: number }) => {
      const url = buildUrl(api.packages.delete.path, { id });
      const res = await fetch(url, { method: "DELETE" });
      if (!res.ok) throw new Error("Failed to delete package");
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: [api.projects.getFull.path, variables.projectId] });
      toast({ title: "Success", description: "Package deleted" });
    },
  });
}

// === AI GENERATION ===

export function useGenerateValue() {
  return useMutation({
    mutationFn: async (data: { projectDescription: string, costs: any[] }) => {
      const res = await fetch(api.ai.generateValue.path, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error("AI generation failed");
      return await res.json() as GenerateValueResponse;
    },
  });
}
