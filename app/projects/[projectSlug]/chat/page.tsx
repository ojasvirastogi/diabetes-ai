import { ChatShell } from "@/components/chat/chat-shell";

export default async function ChatPage({
  params
}: {
  params: Promise<{ projectSlug: string }>;
}) {
  const { projectSlug } = await params;
  return <ChatShell projectSlug={projectSlug} />;
}
