import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@shared/routes";

// Programs
export function usePrograms() {
  return useQuery({
    queryKey: [api.masters.programs.list.path],
    queryFn: async () => {
      const res = await fetch(api.masters.programs.list.path);
      if (!res.ok) throw new Error("Failed to fetch programs");
      return api.masters.programs.list.responses[200].parse(await res.json());
    },
  });
}

export function useCreateProgram() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data: any) => {
      const res = await fetch(api.masters.programs.create.path, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error("Failed to create program");
      return res.json();
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: [api.masters.programs.list.path] }),
  });
}

// Batches
export function useBatches(programId?: number) {
  return useQuery({
    queryKey: [api.masters.batches.list.path, programId],
    queryFn: async () => {
      const url = new URL(api.masters.batches.list.path, window.location.origin);
      if (programId) url.searchParams.set("programId", programId.toString());
      
      const res = await fetch(url.toString());
      if (!res.ok) throw new Error("Failed to fetch batches");
      return api.masters.batches.list.responses[200].parse(await res.json());
    },
  });
}

export function useCreateBatch() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data: any) => {
      const res = await fetch(api.masters.batches.create.path, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error("Failed to create batch");
      return res.json();
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: [api.masters.batches.list.path] }),
  });
}

// Cities
export function useCities() {
  return useQuery({
    queryKey: [api.masters.cities.list.path],
    queryFn: async () => {
      const res = await fetch(api.masters.cities.list.path);
      if (!res.ok) throw new Error("Failed to fetch cities");
      return api.masters.cities.list.responses[200].parse(await res.json());
    },
  });
}
