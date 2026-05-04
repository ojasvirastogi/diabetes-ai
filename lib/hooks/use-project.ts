"use client";

import { useQuery } from "@tanstack/react-query";
import { fetchJson } from "./fetcher";
import type { ProductInstanceSummary, ProjectRole, ProjectSummary } from "@/types/domain";

type ProjectPayload = {
  project: ProjectSummary;
  productInstances: ProductInstanceSummary[];
  role: ProjectRole;
};

export function useProject(projectSlug: string) {
  return useQuery({
    queryKey: ["project", projectSlug],
    queryFn: () => fetchJson<ProjectPayload>(`/api/projects/${projectSlug}`)
  });
}
