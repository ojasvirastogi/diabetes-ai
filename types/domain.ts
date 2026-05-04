export type ProjectRole = "admin" | "member";
export type ProductType = "ai-sales-assistant";
export type IntegrationKey = "shopify" | "crm";
export type MessageRole = "user" | "assistant";

export type Membership = {
  projectId: string;
  role: ProjectRole;
};

export type AppUser = {
  id: string;
  name: string;
  email: string;
  memberships: Membership[];
};

export type ProjectSummary = {
  id: string;
  name: string;
  slug: string;
};

export type ProductInstanceSummary = {
  id: string;
  projectId: string;
  name: string;
  namespace: string;
  productType: ProductType;
  integrations: Record<IntegrationKey, boolean>;
};

export type ConversationMessage = {
  id: string;
  role: MessageRole;
  content: string;
  steps?: string[];
  createdAt: string;
};

export type ConversationSummary = {
  id: string;
  title: string;
  projectId: string;
  productInstanceId: string;
  updatedAt: string;
};

export type ConversationDetail = ConversationSummary & {
  messages: ConversationMessage[];
};

export type DashboardWidgetConfig = {
  id: string;
  type: "metric" | "integration-status" | "insight-list" | "recent-conversations";
  label: string;
  metric?: "conversations" | "messages" | "members" | "activeIntegrations";
  span?: "single" | "wide";
  items?: string[];
};

export type DashboardSectionConfig = {
  id: string;
  title: string;
  description?: string;
  widgets: DashboardWidgetConfig[];
};

export type DashboardConfig = {
  id: string;
  projectId: string;
  title: string;
  sections: DashboardSectionConfig[];
};
