import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, buildUrl } from "@shared/routes";
import { z } from "zod";

type Community = z.infer<typeof api.communities.list.responses[200]>[0];

export function useCommunities() {
  return useQuery({
    queryKey: [api.communities.list.path],
    queryFn: async () => {
      const res = await fetch(api.communities.list.path);
      if (!res.ok) throw new Error("Failed to fetch communities");
      return res.json() as Promise<Community[]>;
    },
  });
}

export function useCommunity(id: string) {
  return useQuery({
    queryKey: ['community', id],
    queryFn: async () => {
      const url = buildUrl(api.communities.get.path, { id });
      const res = await fetch(url);
      if (res.status === 404) return null;
      if (!res.ok) throw new Error("Failed to fetch community");
      return res.json() as Promise<z.infer<typeof api.communities.get.responses[200]>>;
    },
    enabled: !!id,
  });
}

export function useCommunityMembers(id: string) {
  return useQuery({
    queryKey: ['community-members', id],
    queryFn: async () => {
      const url = buildUrl(api.communities.members.path, { id });
      const res = await fetch(url);
      if (!res.ok) throw new Error("Failed to fetch members");
      return res.json() as Promise<z.infer<typeof api.communities.members.responses[200]>>;
    },
    enabled: !!id,
  });
}

export function useCreateCommunity() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data: z.infer<typeof api.communities.create.input>) => {
      const res = await fetch(api.communities.create.path, {
        method: api.communities.create.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error("Failed to create community");
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.communities.list.path] });
    },
  });
}

export function useJoinCommunity() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: number) => {
      const url = buildUrl(api.communities.join.path, { id });
      const res = await fetch(url, { method: api.communities.join.method });
      if (!res.ok) throw new Error("Failed to join community");
      return res.json();
    },
    onSuccess: (_, id) => {
      queryClient.invalidateQueries({ queryKey: ['community-members', id.toString()] });
      queryClient.invalidateQueries({ queryKey: [api.communities.list.path] });
    },
  });
}
