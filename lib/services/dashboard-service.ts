import { canOpenAdminDashboard } from "@/lib/access/rules";
import { connectToDatabase } from "@/lib/db";
import { ConversationModel } from "@/lib/models/conversation";
import { DashboardConfigModel } from "@/lib/models/dashboard-config";
import { ProductInstanceModel } from "@/lib/models/product-instance";
import { UserModel } from "@/lib/models/user";
import { forbidden, notFound } from "@/lib/services/errors";
import { getProjectBySlugForUser } from "@/lib/services/project-service";
import {
  serializeConversationSummary,
  serializeDashboardConfig,
  serializeProductInstance
} from "@/lib/services/serializers";
import type { AppUser } from "@/types/domain";

export async function getAdminDashboard(user: AppUser, projectSlug: string) {
  await connectToDatabase();
  const project = await getProjectBySlugForUser(user, projectSlug);
  const projectId = project._id.toString();

  if (!canOpenAdminDashboard(user, projectId)) {
    throw forbidden("Only project admins can open this dashboard");
  }

  const [config, conversations, products, members] = await Promise.all([
    DashboardConfigModel.findOne({ projectId: project._id }).exec(),
    ConversationModel.find({ projectId: project._id }).sort({ updatedAt: -1 }).limit(5).exec(),
    ProductInstanceModel.find({ projectId: project._id }).exec(),
    UserModel.find({ "memberships.projectId": project._id }).exec()
  ]);

  if (!config) {
    throw notFound("Dashboard config not found. Run npm run seed.");
  }

  const messageCount = await ConversationModel.aggregate([
    { $match: { projectId: project._id } },
    { $project: { count: { $size: "$messages" } } },
    { $group: { _id: null, total: { $sum: "$count" } } }
  ]);

  const productSummaries = products.map(serializeProductInstance);
  const activeIntegrations = productSummaries.reduce(
    (total, product) =>
      total + Number(product.integrations.shopify) + Number(product.integrations.crm),
    0
  );

  return {
    project: {
      id: project._id.toString(),
      name: project.name,
      slug: project.slug
    },
    config: serializeDashboardConfig(config),
    stats: {
      conversations: await ConversationModel.countDocuments({ projectId: project._id }),
      messages: messageCount[0]?.total ?? 0,
      members: members.length,
      activeIntegrations
    },
    integrations: productSummaries.flatMap((product) => [
      {
        id: `${product.id}-shopify`,
        productName: product.name,
        name: "Shopify-style",
        enabled: product.integrations.shopify
      },
      {
        id: `${product.id}-crm`,
        productName: product.name,
        name: "CRM-style",
        enabled: product.integrations.crm
      }
    ]),
    recentConversations: conversations.map(serializeConversationSummary)
  };
}
