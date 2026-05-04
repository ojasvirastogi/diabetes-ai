"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { fetchJson } from "./fetcher";
import type { ConversationDetail } from "@/types/domain";

export function useSendMessage(projectSlug: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: {
      productInstanceId: string;
      conversationId?: string;
      message: string;
    }) =>
      fetchJson<{ conversation: ConversationDetail }>(`/api/projects/${projectSlug}/chat`, {
        method: "POST",
        body: JSON.stringify(input)
      }),
    onSuccess: ({ conversation }) => {
      queryClient.setQueryData(["conversation", projectSlug, conversation.id], { conversation });
      queryClient.invalidateQueries({ queryKey: ["conversations", projectSlug] });
    }
  });
}
