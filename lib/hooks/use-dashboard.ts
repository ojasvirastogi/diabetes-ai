"use client";

import { useQuery } from "@tanstack/react-query";
import { fetchJson } from "./fetcher";
import type {
  ConversationSummary,
  DashboardConfig,
  ProjectSummary
} from "@/types/domain";

export type AdminDashboardPayload = {
  project: ProjectSummary;
  config: DashboardConfig;
  stats: Record<string, number>;
  integrations: {
    id: string;
    productName: string;
    name: string;
    enabled: boolean;
  }[];
  recentConversations: ConversationSummary[];
};

export function useDashboard(projectSlug: string) {
  return useQuery({
    queryKey: ["admin-dashboard", projectSlug],
    queryFn: () =>
      fetchJson<AdminDashboardPayload>(`/api/projects/${projectSlug}/admin-dashboard`)
  });
}
