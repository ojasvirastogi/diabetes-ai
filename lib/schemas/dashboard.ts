import { z } from "zod";

export const dashboardWidgetSchema = z.object({
  id: z.string().min(1),
  type: z.enum(["metric", "integration-status", "insight-list", "recent-conversations"]),
  label: z.string().min(1),
  metric: z.enum(["conversations", "messages", "members", "activeIntegrations"]).optional(),
  span: z.enum(["single", "wide"]).optional(),
  items: z.array(z.string()).optional()
});

export const dashboardConfigSchema = z.object({
  title: z.string().min(1),
  sections: z.array(
    z.object({
      id: z.string().min(1),
      title: z.string().min(1),
      description: z.string().optional(),
      widgets: z.array(dashboardWidgetSchema)
    })
  )
});
