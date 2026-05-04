"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { fetchJson } from "./fetcher";
import type { AppUser } from "@/types/domain";

type SessionPayload = {
  currentUser: AppUser;
  users: AppUser[];
};

export function useSession() {
  return useQuery({
    queryKey: ["session"],
    queryFn: () => fetchJson<SessionPayload>("/api/session")
  });
}

export function useSetSession() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (userId: string) =>
      fetchJson<SessionPayload>("/api/session", {
        method: "POST",
        body: JSON.stringify({ userId })
      }),
    onSuccess: () => {
      queryClient.invalidateQueries();
    }
  });
}
