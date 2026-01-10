import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, buildUrl } from "@shared/routes";
import { useToast } from "@/hooks/use-toast";
import type { InsertPricingStrategy, PricingStrategy } from "@shared/schema";

export function usePricingStrategy(projectId: number) {
  return useQuery({
    queryKey: [api.pricing.get.path, projectId],
    queryFn: async () => {
      const url = buildUrl(api.pricing.get.path, { id: projectId });
      const res = await fetch(url, { credentials: "include" });
      if (res.status === 404) return null;
      if (!res.ok) throw new Error("Failed to fetch pricing strategy");
      return api.pricing.get.responses[200].parse(await res.json());
    },
    enabled: !!projectId,
  });
}

export function useUpsertPricing() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async (data: InsertPricingStrategy) => {
      const res = await fetch(api.pricing.upsert.path, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to save pricing strategy");
      return api.pricing.upsert.responses[200].parse(await res.json());
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: [api.pricing.get.path, variables.projectId] });
      queryClient.invalidateQueries({ queryKey: [api.projects.getFull.path, variables.projectId] });
      toast({ title: "Saved", description: "Pricing strategy updated" });
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to save pricing", variant: "destructive" });
    },
  });
}
