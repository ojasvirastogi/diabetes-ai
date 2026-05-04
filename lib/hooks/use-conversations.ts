"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { fetchJson } from "./fetcher";
import type { ConversationDetail, ConversationSummary } from "@/types/domain";

export function useConversations(projectSlug: string) {
  return useQuery({
    queryKey: ["conversations", projectSlug],
    queryFn: () =>
      fetchJson<{ conversations: ConversationSummary[] }>(
        `/api/projects/${projectSlug}/conversations`
      )
  });
}

export function useConversation(projectSlug: string, conversationId?: string) {
  return useQuery({
    queryKey: ["conversation", projectSlug, conversationId],
    queryFn: () =>
      fetchJson<{ conversation: ConversationDetail }>(
        `/api/projects/${projectSlug}/conversations/${conversationId}`
      ),
    enabled: Boolean(conversationId)
  });
}

export function useCreateConversation(projectSlug: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: { productInstanceId: string; title?: string }) =>
      fetchJson<{ conversation: ConversationDetail }>(
        `/api/projects/${projectSlug}/conversations`,
        {
          method: "POST",
          body: JSON.stringify(input)
        }
      ),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["conversations", projectSlug] });
    }
  });
}
