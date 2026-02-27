import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@shared/routes";
import { z } from "zod";

type MessageList = z.infer<typeof api.messages.list.responses[200]>;

export function useMessages(receiverId?: string, communityId?: string) {
  const params = new URLSearchParams();
  if (receiverId) params.append('receiverId', receiverId);
  if (communityId) params.append('communityId', communityId);
  
  const url = `${api.messages.list.path}${params.toString() ? `?${params.toString()}` : ''}`;

  return useQuery({
    queryKey: ['messages', receiverId, communityId],
    queryFn: async () => {
      const res = await fetch(url);
      if (!res.ok) throw new Error("Failed to fetch messages");
      return res.json() as Promise<MessageList>;
    },
    refetchInterval: 3000, // Poll every 3 seconds for MVP chat
  });
}

export function useSendMessage() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data: z.infer<typeof api.messages.send.input>) => {
      const res = await fetch(api.messages.send.path, {
        method: api.messages.send.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error("Failed to send message");
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['messages'] });
    },
  });
}
