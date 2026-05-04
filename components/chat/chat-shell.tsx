"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";
import { Bot, Loader2, MessageSquarePlus, Send, Sparkles } from "lucide-react";
import { useSendMessage } from "@/lib/hooks/use-chat";
import {
  useConversation,
  useConversations,
  useCreateConversation
} from "@/lib/hooks/use-conversations";
import { useProject } from "@/lib/hooks/use-project";
import type { ConversationMessage } from "@/types/domain";

export function ChatShell({ projectSlug }: { projectSlug: string }) {
  const project = useProject(projectSlug);
  const conversations = useConversations(projectSlug);
  const createConversation = useCreateConversation(projectSlug);
  const sendMessage = useSendMessage(projectSlug);
  const [activeConversationId, setActiveConversationId] = useState<string>();
  const [productInstanceId, setProductInstanceId] = useState<string>();
  const [draft, setDraft] = useState("");

  const productInstances = useMemo(
    () => project.data?.productInstances ?? [],
    [project.data?.productInstances]
  );
  const activeConversation = useConversation(projectSlug, activeConversationId);

  useEffect(() => {
    if (!productInstanceId && productInstances[0]) {
      setProductInstanceId(productInstances[0].id);
    }
  }, [productInstanceId, productInstances]);

  useEffect(() => {
    const firstConversation = conversations.data?.conversations[0];
    if (!activeConversationId && firstConversation) {
      setActiveConversationId(firstConversation.id);
    }
  }, [activeConversationId, conversations.data?.conversations]);

  const selectedProduct = useMemo(
    () => productInstances.find((instance) => instance.id === productInstanceId),
    [productInstanceId, productInstances]
  );

  function startNewChat() {
    if (!productInstanceId) {
      return;
    }

    createConversation.mutate(
      { productInstanceId, title: "New conversation" },
      {
        onSuccess: ({ conversation }) => setActiveConversationId(conversation.id)
      }
    );
  }

  function submitMessage(event: FormEvent) {
    event.preventDefault();
    const message = draft.trim();

    if (!message || !productInstanceId) {
      return;
    }

    setDraft("");
    sendMessage.mutate(
      {
        productInstanceId,
        conversationId: activeConversationId,
        message
      },
      {
        onSuccess: ({ conversation }) => setActiveConversationId(conversation.id),
        onError: () => setDraft(message)
      }
    );
  }

  const messages = activeConversation.data?.conversation.messages ?? [];
  const pendingUserMessage: ConversationMessage | null = sendMessage.isPending
    ? {
        id: "pending-user-message",
        role: "user",
        content: sendMessage.variables?.message ?? "",
        createdAt: new Date().toISOString()
      }
    : null;
  const visibleMessages = pendingUserMessage ? [...messages, pendingUserMessage] : messages;

  return (
    <main className="mx-auto grid max-w-7xl gap-4 px-4 py-5 lg:grid-cols-[320px_1fr]">
      <aside
        className="min-h-[calc(100vh-116px)] rounded-md border border-ink/10 bg-white shadow-soft"
        data-testid="conversation-sidebar"
      >
        <div className="border-b border-ink/10 p-4">
          <button
            className="focus-ring inline-flex h-11 w-full items-center justify-center gap-2 rounded-md bg-coral px-4 text-sm font-semibold text-white hover:bg-coral/90 disabled:cursor-not-allowed disabled:opacity-60"
            onClick={startNewChat}
            disabled={!productInstanceId || createConversation.isPending}
          >
            {createConversation.isPending ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <MessageSquarePlus className="h-4 w-4" />
            )}
            New chat
          </button>

          <label className="mt-4 block text-xs font-semibold uppercase tracking-[0.14em] text-ink/55">
            Product instance
          </label>
          <select
            className="focus-ring mt-2 h-10 w-full rounded-md border border-ink/10 bg-cloud px-3 text-sm"
            value={productInstanceId ?? ""}
            onChange={(event) => setProductInstanceId(event.target.value)}
          >
            {productInstances.map((instance) => (
              <option key={instance.id} value={instance.id}>
                {instance.name}
              </option>
            ))}
          </select>

          {selectedProduct ? (
            <div className="mt-3 grid grid-cols-2 gap-2 text-xs">
              <IntegrationPill label="Shopify" enabled={selectedProduct.integrations.shopify} />
              <IntegrationPill label="CRM" enabled={selectedProduct.integrations.crm} />
            </div>
          ) : null}
        </div>

        <div className="space-y-2 p-3">
          {conversations.isLoading ? (
            <LoadingRows />
          ) : conversations.data?.conversations.length ? (
            conversations.data.conversations.map((conversation) => (
              <button
                key={conversation.id}
                className={`focus-ring w-full rounded-md px-3 py-3 text-left text-sm ${
                  conversation.id === activeConversationId
                    ? "bg-moss text-white"
                    : "bg-cloud text-ink hover:bg-gold/15"
                }`}
                onClick={() => setActiveConversationId(conversation.id)}
              >
                <span className="line-clamp-2 font-medium">{conversation.title}</span>
                <span className="mt-1 block text-xs opacity-75">
                  {new Date(conversation.updatedAt).toLocaleString()}
                </span>
              </button>
            ))
          ) : (
            <p className="rounded-md bg-cloud px-3 py-4 text-sm text-ink/65">
              Start the first tenant-scoped conversation.
            </p>
          )}
        </div>
      </aside>

      <section
        className="flex min-h-[calc(100vh-116px)] flex-col rounded-md border border-ink/10 bg-white shadow-soft"
        data-testid="chat-region"
      >
        <div className="flex items-center justify-between gap-3 border-b border-ink/10 px-5 py-4">
          <div>
            <h2 className="text-lg font-semibold text-ink">AI Sales Assistant</h2>
            <p className="text-sm text-ink/60">
              Server-controlled AI flow with project-scoped conversations.
            </p>
          </div>
          <div className="hidden items-center gap-2 rounded-md bg-gold/15 px-3 py-2 text-sm text-ink sm:flex">
            <Sparkles className="h-4 w-4 text-gold" />
            {selectedProduct?.namespace ?? "sales-assistant"}
          </div>
        </div>

        <div className="flex-1 space-y-4 overflow-y-auto p-5">
          {project.isError || conversations.isError ? (
            <ErrorState message={(project.error ?? conversations.error)?.message} />
          ) : activeConversation.isLoading ? (
            <MessageSkeleton />
          ) : visibleMessages.length ? (
            visibleMessages.map((message) => <MessageBubble key={message.id} message={message} />)
          ) : (
            <EmptyChat />
          )}

          {sendMessage.isPending ? (
            <div className="flex items-center gap-2 rounded-md bg-cloud px-4 py-3 text-sm text-ink/70">
              <Loader2 className="h-4 w-4 animate-spin text-moss" />
              Analyzing tenant config and enabled integrations...
            </div>
          ) : null}

          {sendMessage.isError ? <ErrorState message={sendMessage.error.message} /> : null}
        </div>

        <form className="border-t border-ink/10 p-4" onSubmit={submitMessage}>
          <div className="flex gap-3">
            <textarea
              className="focus-ring min-h-12 flex-1 resize-none rounded-md border border-ink/10 bg-cloud px-4 py-3 text-sm"
              placeholder="Ask about leads, orders, carts, or next best action..."
              value={draft}
              onChange={(event) => setDraft(event.target.value)}
              rows={2}
            />
            <button
              className="focus-ring inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-md bg-ink text-white hover:bg-moss disabled:cursor-not-allowed disabled:opacity-60"
              disabled={!draft.trim() || !productInstanceId || sendMessage.isPending}
              aria-label="Send message"
            >
              {sendMessage.isPending ? (
                <Loader2 className="h-5 w-5 animate-spin" />
              ) : (
                <Send className="h-5 w-5" />
              )}
            </button>
          </div>
        </form>
      </section>
    </main>
  );
}

function IntegrationPill({ label, enabled }: { label: string; enabled: boolean }) {
  return (
    <span
      className={`rounded-md px-2 py-2 text-center font-medium ${
        enabled ? "bg-moss/10 text-moss" : "bg-ink/5 text-ink/45"
      }`}
    >
      {label}: {enabled ? "on" : "off"}
    </span>
  );
}

function MessageBubble({ message }: { message: ConversationMessage }) {
  const isAssistant = message.role === "assistant";

  return (
    <article className={`flex ${isAssistant ? "justify-start" : "justify-end"}`}>
      <div
        className={`max-w-[760px] rounded-md px-4 py-3 ${
          isAssistant ? "bg-cloud text-ink" : "bg-moss text-white"
        }`}
      >
        <div className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.12em] opacity-70">
          {isAssistant ? <Bot className="h-4 w-4" /> : null}
          {message.role}
        </div>
        {message.steps?.length ? (
          <ul className="mb-3 space-y-1 border-l-2 border-coral/40 pl-3 text-sm opacity-80">
            {message.steps.map((step) => (
              <li key={step}>{step}</li>
            ))}
          </ul>
        ) : null}
        <p className="whitespace-pre-wrap text-sm leading-6">{message.content}</p>
      </div>
    </article>
  );
}

function EmptyChat() {
  return (
    <div className="grid h-full min-h-[360px] place-items-center rounded-md border border-dashed border-ink/15 bg-cloud/60 px-6 text-center">
      <div>
        <Bot className="mx-auto h-10 w-10 text-moss" />
        <h3 className="mt-3 text-lg font-semibold text-ink">Ask a sales question</h3>
        <p className="mt-2 max-w-md text-sm text-ink/65">
          The service will inspect enabled project integrations, add visible steps, and store the
          result inside this tenant.
        </p>
      </div>
    </div>
  );
}

function ErrorState({ message }: { message?: string }) {
  return (
    <div className="rounded-md border border-coral/30 bg-coral/10 px-4 py-3 text-sm text-coral">
      {message ?? "Something went wrong"}
    </div>
  );
}

function LoadingRows() {
  return (
    <div className="space-y-2">
      {[0, 1, 2].map((item) => (
        <div key={item} className="h-16 animate-pulse rounded-md bg-ink/5" />
      ))}
    </div>
  );
}

function MessageSkeleton() {
  return (
    <div className="space-y-4">
      <div className="h-24 w-2/3 animate-pulse rounded-md bg-ink/5" />
      <div className="ml-auto h-20 w-1/2 animate-pulse rounded-md bg-moss/10" />
    </div>
  );
}
