import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, buildUrl } from "@shared/routes";
import { useToast } from "@/hooks/use-toast";
import type { InsertMarketTest } from "@shared/schema";

export function useMarketTests(projectId: number) {
  return useQuery({
    queryKey: [api.marketTests.list.path, projectId],
    queryFn: async () => {
      const url = buildUrl(api.marketTests.list.path, { id: projectId });
      const res = await fetch(url, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch market tests");
      return api.marketTests.list.responses[200].parse(await res.json());
    },
    enabled: !!projectId,
  });
}

export function useCreateMarketTest() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async (data: InsertMarketTest) => {
      const res = await fetch(api.marketTests.create.path, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to log market test");
      return api.marketTests.create.responses[201].parse(await res.json());
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: [api.marketTests.list.path, variables.projectId] });
      queryClient.invalidateQueries({ queryKey: [api.projects.getFull.path, variables.projectId] });
      toast({ title: "Success", description: "Market test logged" });
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to log test", variant: "destructive" });
    },
  });
}
