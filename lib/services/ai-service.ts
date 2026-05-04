import type { IntegrationKey } from "@/types/domain";

type AiContext = {
  message: string;
  projectName: string;
  enabledIntegrations: IntegrationKey[];
  integrationFacts: string[];
};

export async function generateAssistantReply(context: AiContext) {
  const prompt = [
    "You are an AI Sales Assistant embedded in a multi-tenant SaaS product.",
    "Answer crisply, mention only enabled integrations, and never invent tool calls.",
    `Project: ${context.projectName}`,
    `Enabled integrations: ${context.enabledIntegrations.join(", ") || "none"}`,
    `Integration facts: ${context.integrationFacts.join(" | ") || "No integrations enabled"}`,
    `User message: ${context.message}`
  ].join("\n");

  if (process.env.GEMINI_API_KEY) {
    return callGemini(prompt).catch((error) => localFallback(context, error));
  }

  if (process.env.OPENROUTER_API_KEY) {
    return callOpenRouter(prompt).catch((error) => localFallback(context, error));
  }

  return localFallback(context);
}

async function callGemini(prompt: string) {
  const response = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${process.env.GEMINI_API_KEY}`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: { temperature: 0.4, maxOutputTokens: 420 }
      })
    }
  );

  if (!response.ok) {
    throw new Error(`Gemini returned ${response.status}`);
  }

  const data = await response.json();
  const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!text) {
    throw new Error("Gemini response did not include text");
  }

  return String(text).trim();
}

async function callOpenRouter(prompt: string) {
  const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${process.env.OPENROUTER_API_KEY}`,
      "HTTP-Referer": "http://localhost:3000",
      "X-Title": "Debales AI Assignment"
    },
    body: JSON.stringify({
      model: "google/gemini-flash-1.5",
      messages: [{ role: "user", content: prompt }],
      temperature: 0.4,
      max_tokens: 420
    })
  });

  if (!response.ok) {
    throw new Error(`OpenRouter returned ${response.status}`);
  }

  const data = await response.json();
  const text = data?.choices?.[0]?.message?.content;
  if (!text) {
    throw new Error("OpenRouter response did not include text");
  }

  return String(text).trim();
}

function localFallback(context: AiContext, error?: unknown) {
  const statusLine = context.integrationFacts.length
    ? `I checked ${context.enabledIntegrations.join(" and ")} and found: ${context.integrationFacts.join("; ")}.`
    : "No integrations are enabled for this product instance, so I can only answer from the chat context.";

  const limiter = error ? " The live AI provider was unavailable, so this is the controlled fallback response." : "";

  return `${statusLine} For "${context.message}", I would recommend focusing on the highest-intent lead, confirming inventory or account fit, and then sending a concise next-step offer.${limiter}`;
}
