import type { IntegrationKey, ProductInstanceSummary } from "@/types/domain";

export function getEnabledIntegrations(instance: ProductInstanceSummary): IntegrationKey[] {
  return (Object.entries(instance.integrations) as [IntegrationKey, boolean][])
    .filter(([, enabled]) => enabled)
    .map(([key]) => key);
}

export function simulateIntegrations(instance: ProductInstanceSummary) {
  const steps: string[] = [];
  const facts: string[] = [];

  if (instance.integrations.shopify) {
    steps.push("Checking Shopify-style catalog and order signals");
    facts.push("Shopify mock shows 18 open carts and Atlas Desk Lamp leading revenue this week");
  } else {
    steps.push("Skipping Shopify-style catalog because it is disabled for this project");
  }

  if (instance.integrations.crm) {
    steps.push("Checking CRM-style account and lead records");
    facts.push("CRM mock shows 7 warm enterprise leads and Northstar Labs is overdue for follow-up");
  } else {
    steps.push("Skipping CRM-style records because it is disabled for this project");
  }

  steps.push("Generating assistant response through the service layer");

  return { steps, facts };
}
