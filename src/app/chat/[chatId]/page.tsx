
'use client';

import { AppLayout } from "@/components/app-layout";
import ChatInterface from "@/components/chat-interface";
import { useParams } from "next/navigation";

export default function ChatPage() {
    const params = useParams();
    const chatId = params.chatId as string;

    return (
        <AppLayout>
            <ChatInterface chatId={chatId} />
        </AppLayout>
    );
}

    