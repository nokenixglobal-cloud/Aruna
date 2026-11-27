"use client";

import ChatHeaderAction from "@/shared/marketplace/header/ChatHeaderAction";

export default function ChatIconDashboard({ href = "/dashboard/chat" }: { href?: string }) {
  return <ChatHeaderAction href={href} />;
}
