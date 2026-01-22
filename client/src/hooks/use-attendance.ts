import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@shared/routes";

export function useAttendance(batchId?: number, date?: string) {
  return useQuery({
    queryKey: [api.attendance.list.path, batchId, date],
    queryFn: async () => {
      if (!batchId || !date) return [];
      const url = new URL(api.attendance.list.path, window.location.origin);
      url.searchParams.set("batchId", batchId.toString());
      url.searchParams.set("date", date);

      const res = await fetch(url.toString());
      if (!res.ok) throw new Error("Failed to fetch attendance");
      return api.attendance.list.responses[200].parse(await res.json());
    },
    enabled: !!batchId && !!date,
  });
}

export function useMarkAttendance() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data: any) => {
      const validated = api.attendance.mark.input.parse(data);
      const res = await fetch(api.attendance.mark.path, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(validated),
      });
      if (!res.ok) throw new Error("Failed to mark attendance");
      return api.attendance.mark.responses[201].parse(await res.json());
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.attendance.list.path] });
    },
  });
}
