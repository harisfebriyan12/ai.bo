
'use server';

import { generateChatbotResponse, GenerateChatbotResponseInput } from "@/ai/flows/generate-chatbot-response";
import { analyzeChatSentiment, AnalyzeChatSentimentInput } from "@/ai/flows/analyze-chat-sentiment";
import { describeImage, DescribeImageInput, DescribeImageOutput } from "@/ai/flows/describe-image";
import { generateImage, GenerateImageInput, GenerateImageOutput } from "@/ai/flows/generate-image";
import { detectImagePrompt, DetectImagePromptInput, DetectImagePromptOutput } from "@/ai/flows/detect-image-prompt";
import { editImage, EditImageInput, EditImageOutput } from "@/ai/flows/edit-image";
import { SupabaseClient } from "@/lib/supabase-client";
import { Message } from "@/lib/types";


export async function getAiResponse(input: GenerateChatbotResponseInput): Promise<string> {
    return await generateChatbotResponse(input);
}

export async function getSentiment(input: AnalyzeChatSentimentInput) {
    return await analyzeChatSentiment(input);
}

export async function describeImageAction(input: DescribeImageInput): Promise<DescribeImageOutput> {
    return await describeImage(input);
}

export async function generateImageAction(input: GenerateImageInput): Promise<GenerateImageOutput> {
    return await generateImage(input);
}

export async function detectImagePromptAction(input: DetectImagePromptInput): Promise<DetectImagePromptOutput> {
    return await detectImagePrompt(input);
}

export async function editImageAction(input: EditImageInput): Promise<EditImageOutput> {
    return await editImage(input);
}

export async function exportChatsAction(uid: string): Promise<Record<string, Message[]>> {
    if (!uid) {
        throw new Error("User not authenticated");
    }
    const chats = await SupabaseClient.getAllUserChats(uid);
    // Convert Date objects to ISO strings for serialization
    const serializableChats: Record<string, any[]> = {};
    for (const chatId in chats) {
        serializableChats[chatId] = chats[chatId].map(msg => ({
            ...msg,
            createdAt: msg.createdAt.toISOString(),
        }));
    }
    return serializableChats;
}
