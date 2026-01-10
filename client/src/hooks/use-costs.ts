import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, buildUrl } from "@shared/routes";
import { useToast } from "@/hooks/use-toast";
import type { InsertCost, Cost } from "@shared/schema";
import { z } from "zod";

export function useCosts(projectId: number) {
  return useQuery({
    queryKey: [api.costs.list.path, projectId],
    queryFn: async () => {
      const url = buildUrl(api.costs.list.path, { id: projectId });
      const res = await fetch(url, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch costs");
      return api.costs.list.responses[200].parse(await res.json());
    },
    enabled: !!projectId,
  });
}

export function useCreateCost() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async (data: InsertCost) => {
      // Ensure numeric fields are numbers (Zod coerce handles this, but good to be safe)
      const res = await fetch(api.costs.create.path, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to add cost");
      return api.costs.create.responses[201].parse(await res.json());
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: [api.costs.list.path, variables.projectId] });
      queryClient.invalidateQueries({ queryKey: [api.projects.getFull.path, variables.projectId] });
      toast({ title: "Success", description: "Cost added successfully" });
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to add cost", variant: "destructive" });
    },
  });
}

export function useDeleteCost() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async ({ id, projectId }: { id: number; projectId: number }) => {
      const url = buildUrl(api.costs.delete.path, { id });
      const res = await fetch(url, { method: "DELETE", credentials: "include" });
      if (!res.ok) throw new Error("Failed to delete cost");
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: [api.costs.list.path, variables.projectId] });
      queryClient.invalidateQueries({ queryKey: [api.projects.getFull.path, variables.projectId] });
      toast({ title: "Deleted", description: "Cost removed successfully" });
    },
  });
}
