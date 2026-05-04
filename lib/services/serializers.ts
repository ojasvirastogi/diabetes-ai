import type {
  AppUser,
  ConversationDetail,
  ConversationSummary,
  DashboardConfig,
  ProductInstanceSummary,
  ProjectSummary
} from "@/types/domain";
import type { ConversationDocument } from "@/lib/models/conversation";
import type { DashboardConfigDocument } from "@/lib/models/dashboard-config";
import type { ProductInstanceDocument } from "@/lib/models/product-instance";
import type { ProjectDocument } from "@/lib/models/project";
import type { UserDocument } from "@/lib/models/user";

export function serializeUser(user: UserDocument): AppUser {
  return {
    id: user._id.toString(),
    name: user.name,
    email: user.email,
    memberships: user.memberships.map((membership) => ({
      projectId: membership.projectId.toString(),
      role: membership.role
    }))
  };
}

export function serializeProject(project: ProjectDocument): ProjectSummary {
  return {
    id: project._id.toString(),
    name: project.name,
    slug: project.slug
  };
}

export function serializeProductInstance(
  instance: ProductInstanceDocument
): ProductInstanceSummary {
  return {
    id: instance._id.toString(),
    projectId: instance.projectId.toString(),
    name: instance.name,
    namespace: instance.namespace,
    productType: instance.productType,
    integrations: {
      shopify: Boolean(instance.integrations.shopify),
      crm: Boolean(instance.integrations.crm)
    }
  };
}

export function serializeConversationSummary(
  conversation: ConversationDocument
): ConversationSummary {
  return {
    id: conversation._id.toString(),
    title: conversation.title,
    projectId: conversation.projectId.toString(),
    productInstanceId: conversation.productInstanceId.toString(),
    updatedAt: conversation.updatedAt.toISOString()
  };
}

export function serializeConversation(conversation: ConversationDocument): ConversationDetail {
  return {
    ...serializeConversationSummary(conversation),
    messages: conversation.messages.map((message) => ({
      id: message._id.toString(),
      role: message.role,
      content: message.content,
      steps: message.steps,
      createdAt: message.createdAt.toISOString()
    }))
  };
}

export function serializeDashboardConfig(config: DashboardConfigDocument): DashboardConfig {
  return {
    id: config._id.toString(),
    projectId: config.projectId.toString(),
    title: config.title,
    sections: config.sections.map((section) => ({
      id: section.id,
      title: section.title,
      description: section.description,
      widgets: section.widgets.map((widget) => ({
        id: widget.id,
        type: widget.type,
        label: widget.label,
        metric: widget.metric,
        span: widget.span,
        items: widget.items
      }))
    }))
  };
}
