import { loadEnvConfig } from "@next/env";
import { connectToDatabase } from "@/lib/db";
import { ConversationModel } from "@/lib/models/conversation";
import { DashboardConfigModel } from "@/lib/models/dashboard-config";
import { ProductInstanceModel } from "@/lib/models/product-instance";
import { ProjectModel } from "@/lib/models/project";
import { UserModel } from "@/lib/models/user";

loadEnvConfig(process.cwd());

async function main() {
  await connectToDatabase();

  const acme = await ProjectModel.findOneAndUpdate(
    { slug: "acme-ai" },
    { name: "Acme AI", slug: "acme-ai" },
    { upsert: true, new: true }
  );

  const beta = await ProjectModel.findOneAndUpdate(
    { slug: "beta-retail" },
    { name: "Beta Retail", slug: "beta-retail" },
    { upsert: true, new: true }
  );

  if (!acme || !beta) {
    throw new Error("Failed to create seed projects");
  }

  const acmeAssistant = await ProductInstanceModel.findOneAndUpdate(
    { projectId: acme._id, namespace: "sales-assistant" },
    {
      projectId: acme._id,
      name: "AI Sales Assistant",
      namespace: "sales-assistant",
      productType: "ai-sales-assistant",
      integrations: { shopify: true, crm: true }
    },
    { upsert: true, new: true }
  );

  if (!acmeAssistant) {
    throw new Error("Failed to create seed product instance");
  }

  await ProductInstanceModel.findOneAndUpdate(
    { projectId: beta._id, namespace: "sales-assistant" },
    {
      projectId: beta._id,
      name: "AI Sales Assistant",
      namespace: "sales-assistant",
      productType: "ai-sales-assistant",
      integrations: { shopify: true, crm: false }
    },
    { upsert: true, new: true }
  );

  await UserModel.findOneAndUpdate(
    { email: "admin@acme.test" },
    {
      name: "Ava Admin",
      email: "admin@acme.test",
      memberships: [
        { projectId: acme._id, role: "admin" },
        { projectId: beta._id, role: "member" }
      ]
    },
    { upsert: true, new: true }
  );

  await UserModel.findOneAndUpdate(
    { email: "member@acme.test" },
    {
      name: "Milo Member",
      email: "member@acme.test",
      memberships: [{ projectId: acme._id, role: "member" }]
    },
    { upsert: true, new: true }
  );

  const existingConversation = await ConversationModel.findOne({
    projectId: acme._id,
    title: "Enterprise follow-up plan"
  });

  if (!existingConversation) {
    await ConversationModel.create({
      projectId: acme._id,
      productInstanceId: acmeAssistant._id,
      title: "Enterprise follow-up plan",
      messages: [
        {
          role: "user",
          content: "Which enterprise lead should we contact first today?"
        },
        {
          role: "assistant",
          content:
            "Northstar Labs is the strongest next contact. CRM mock data marks it warm and overdue, while Shopify-style order data shows related buying activity.",
          steps: [
            "Checking Shopify-style catalog and order signals",
            "Checking CRM-style account and lead records",
            "Generating assistant response through the service layer"
          ]
        }
      ]
    });
  }

  await DashboardConfigModel.findOneAndUpdate(
    { projectId: acme._id },
    {
      projectId: acme._id,
      title: "Acme AI Admin Console",
      sections: [
        {
          id: "overview",
          title: "Project Overview",
          description: "Tenant health and operating activity for this product instance.",
          widgets: [
            {
              id: "conversation-count",
              type: "metric",
              label: "Conversations",
              metric: "conversations"
            },
            {
              id: "message-count",
              type: "metric",
              label: "Messages",
              metric: "messages"
            },
            {
              id: "member-count",
              type: "metric",
              label: "Members",
              metric: "members"
            },
            {
              id: "integration-count",
              type: "metric",
              label: "Active integrations",
              metric: "activeIntegrations"
            }
          ]
        },
        {
          id: "operations",
          title: "Operations",
          description: "This section is rendered from the dashboard_configs document.",
          widgets: [
            {
              id: "integration-status",
              type: "integration-status",
              label: "Integration status",
              span: "wide"
            },
            {
              id: "insights",
              type: "insight-list",
              label: "Admin insights",
              span: "single",
              items: [
                "CRM is enabled, so assistant replies can reference account warmth.",
                "Shopify-style signals are active for catalog and order context.",
                "Members can chat, but only admins can open this page."
              ]
            },
            {
              id: "recent-conversations",
              type: "recent-conversations",
              label: "Recent conversations",
              span: "single"
            }
          ]
        }
      ]
    },
    { upsert: true, new: true }
  );

  await DashboardConfigModel.findOneAndUpdate(
    { projectId: beta._id },
    {
      projectId: beta._id,
      title: "Beta Retail Admin Console",
      sections: [
        {
          id: "overview",
          title: "Project Overview",
          widgets: [
            { id: "conversation-count", type: "metric", label: "Conversations", metric: "conversations" },
            { id: "integration-status", type: "integration-status", label: "Integration status", span: "wide" }
          ]
        }
      ]
    },
    { upsert: true, new: true }
  );

  console.log("Seed complete");
  console.log("Demo users: admin@acme.test, member@acme.test");
  console.log("Project slugs: acme-ai, beta-retail");
  process.exit(0);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
