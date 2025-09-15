
'use client';

import { AppLayout } from "@/components/app-layout";
import ChatInterface from "@/components/chat-interface";

export default function NewChatPage() {
  // This page renders the chat interface for a new chat session.
  // The ChatInterface component handles the logic for creating a new chat
  // when the first message is sent and the chatId is null.
  return (
    <AppLayout>
      <ChatInterface chatId={null} />
    </AppLayout>
  );
}
