import { useMutation } from "@tanstack/react-query";
import { api } from "@shared/routes";
import { useToast } from "@/hooks/use-toast";
import type { GenerateValueRequest } from "@shared/schema";

export function useGenerateValue() {
  const { toast } = useToast();

  return useMutation({
    mutationFn: async (data: GenerateValueRequest) => {
      const res = await fetch(api.ai.generateValue.path, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
        credentials: "include",
      });
      
      if (!res.ok) throw new Error("AI generation failed");
      return api.ai.generateValue.responses[200].parse(await res.json());
    },
    onError: () => {
      toast({ 
        title: "AI Generation Failed", 
        description: "Could not generate value proposition. Please try again.", 
        variant: "destructive" 
      });
    },
  });
}
