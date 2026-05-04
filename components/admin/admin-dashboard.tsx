"use client";

import { AlertTriangle, BarChart3, CheckCircle2, Loader2, MessageSquare, PlugZap } from "lucide-react";
import { useDashboard, type AdminDashboardPayload } from "@/lib/hooks/use-dashboard";
import type { DashboardWidgetConfig } from "@/types/domain";

export function AdminDashboard({ projectSlug }: { projectSlug: string }) {
  const dashboard = useDashboard(projectSlug);

  if (dashboard.isLoading) {
    return (
      <main className="mx-auto max-w-7xl px-4 py-6" data-testid="admin-dashboard">
        <div className="flex min-h-[360px] items-center justify-center rounded-md border border-ink/10 bg-white">
          <Loader2 className="h-6 w-6 animate-spin text-moss" />
        </div>
      </main>
    );
  }

  if (dashboard.isError) {
    return (
      <main className="mx-auto max-w-7xl px-4 py-6" data-testid="admin-dashboard">
        <div className="rounded-md border border-coral/30 bg-coral/10 px-4 py-4 text-coral">
          {dashboard.error.message}
        </div>
      </main>
    );
  }

  const data = dashboard.data;

  if (!data) {
    return null;
  }

  return (
    <main className="mx-auto max-w-7xl px-4 py-6" data-testid="admin-dashboard">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-coral">
            MongoDB-driven admin
          </p>
          <h2 className="mt-1 text-2xl font-semibold text-ink">{data.config.title}</h2>
        </div>
        <div className="rounded-md bg-white px-3 py-2 text-sm text-ink/70 ring-1 ring-ink/10">
          Project: {data.project.slug}
        </div>
      </div>

      <div className="space-y-6">
        {data.config.sections.map((section) => (
          <section key={section.id} className="rounded-md border border-ink/10 bg-white p-4 shadow-soft">
            <div className="mb-4">
              <h3 className="text-lg font-semibold text-ink">{section.title}</h3>
              {section.description ? (
                <p className="mt-1 text-sm text-ink/60">{section.description}</p>
              ) : null}
            </div>
            <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-4">
              {section.widgets.map((widget) => (
                <Widget key={widget.id} widget={widget} data={data} />
              ))}
            </div>
          </section>
        ))}
      </div>
    </main>
  );
}

function Widget({
  widget,
  data
}: {
  widget: DashboardWidgetConfig;
  data: AdminDashboardPayload;
}) {
  const wide = widget.span === "wide" ? "md:col-span-2 xl:col-span-2" : "";

  if (widget.type === "metric") {
    return (
      <div className={`rounded-md bg-cloud p-4 ring-1 ring-ink/10 ${wide}`}>
        <div className="flex items-center justify-between">
          <p className="text-sm font-medium text-ink/65">{widget.label}</p>
          <BarChart3 className="h-5 w-5 text-coral" />
        </div>
        <p className="mt-4 text-3xl font-semibold text-ink">
          {widget.metric ? data.stats[widget.metric] ?? 0 : 0}
        </p>
      </div>
    );
  }

  if (widget.type === "integration-status") {
    return (
      <div className={`rounded-md bg-cloud p-4 ring-1 ring-ink/10 ${wide}`}>
        <div className="mb-3 flex items-center gap-2">
          <PlugZap className="h-5 w-5 text-gold" />
          <h4 className="font-semibold text-ink">{widget.label}</h4>
        </div>
        <div className="space-y-2">
          {data.integrations.map((integration) => (
            <div
              key={integration.id}
              className="flex items-center justify-between rounded-md bg-white px-3 py-2 text-sm"
            >
              <span>
                {integration.name} - {integration.productName}
              </span>
              <span
                className={`inline-flex items-center gap-1 font-medium ${
                  integration.enabled ? "text-moss" : "text-coral"
                }`}
              >
                {integration.enabled ? (
                  <CheckCircle2 className="h-4 w-4" />
                ) : (
                  <AlertTriangle className="h-4 w-4" />
                )}
                {integration.enabled ? "Enabled" : "Disabled"}
              </span>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (widget.type === "insight-list") {
    return (
      <div className={`rounded-md bg-cloud p-4 ring-1 ring-ink/10 ${wide}`}>
        <h4 className="font-semibold text-ink">{widget.label}</h4>
        <ul className="mt-3 space-y-2 text-sm text-ink/70">
          {(widget.items ?? []).map((item) => (
            <li key={item} className="rounded-md bg-white px-3 py-2">
              {item}
            </li>
          ))}
        </ul>
      </div>
    );
  }

  return (
    <div className={`rounded-md bg-cloud p-4 ring-1 ring-ink/10 ${wide}`}>
      <div className="mb-3 flex items-center gap-2">
        <MessageSquare className="h-5 w-5 text-moss" />
        <h4 className="font-semibold text-ink">{widget.label}</h4>
      </div>
      <div className="space-y-2">
        {data.recentConversations.length ? (
          data.recentConversations.map((conversation) => (
            <div key={conversation.id} className="rounded-md bg-white px-3 py-2 text-sm">
              <p className="font-medium text-ink">{conversation.title}</p>
              <p className="mt-1 text-xs text-ink/55">
                {new Date(conversation.updatedAt).toLocaleString()}
              </p>
            </div>
          ))
        ) : (
          <p className="rounded-md bg-white px-3 py-3 text-sm text-ink/60">
            No conversations yet.
          </p>
        )}
      </div>
    </div>
  );
}
