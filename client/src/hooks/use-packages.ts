import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, buildUrl } from "@shared/routes";
import { useToast } from "@/hooks/use-toast";
import type { InsertPackage } from "@shared/schema";

export function usePackages(projectId: number) {
  return useQuery({
    queryKey: [api.packages.list.path, projectId],
    queryFn: async () => {
      const url = buildUrl(api.packages.list.path, { id: projectId });
      const res = await fetch(url, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch packages");
      return api.packages.list.responses[200].parse(await res.json());
    },
    enabled: !!projectId,
  });
}

export function useCreatePackage() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async (data: InsertPackage) => {
      const res = await fetch(api.packages.create.path, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to create package");
      return api.packages.create.responses[201].parse(await res.json());
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: [api.packages.list.path, variables.projectId] });
      queryClient.invalidateQueries({ queryKey: [api.projects.getFull.path, variables.projectId] });
      toast({ title: "Success", description: "Package created" });
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to create package", variant: "destructive" });
    },
  });
}

export function useDeletePackage() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async ({ id, projectId }: { id: number; projectId: number }) => {
      const url = buildUrl(api.packages.delete.path, { id });
      const res = await fetch(url, { method: "DELETE", credentials: "include" });
      if (!res.ok) throw new Error("Failed to delete package");
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: [api.packages.list.path, variables.projectId] });
      queryClient.invalidateQueries({ queryKey: [api.projects.getFull.path, variables.projectId] });
      toast({ title: "Deleted", description: "Package removed" });
    },
  });
}
