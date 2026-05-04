import { redirect } from "next/navigation";

export default function HomePage() {
  redirect("/projects/acme-ai/chat");
}
