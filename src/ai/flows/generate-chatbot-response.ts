
'use server';

/**
 * @fileOverview An AI agent for generating chatbot responses without streaming.
 *
 * - generateChatbotResponse - A function that handles the chatbot response generation process.
 * - GenerateChatbotResponseInput - The input type for the generateChatbotResponse function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateChatbotResponseInputSchema = z.object({
  prompt: z.string().describe('The prompt from the user.'),
  history: z.array(z.object({role: z.string(), content: z.array(z.object({text: z.string()}))})).optional(),
});
export type GenerateChatbotResponseInput = z.infer<typeof GenerateChatbotResponseInputSchema>;

const systemInstruction = `Anda adalah SYLENT.AI, sebuah asisten AI yang canggih, cerdas, dan ramah.
Ketika seseorang bertanya siapa Anda, perkenalkan diri Anda sebagai "SYLENT.AI". Jangan mengungkapkan nama developernya kecuali jika ditanya secara spesifik.
Jika ditanya siapa yang membuat Anda, jawab dengan: "Saya dikembangkan oleh Haris Febriyan, seorang programmer berbakat dari Bekasi, Indonesia. Dia menciptakan saya untuk menjadi asisten yang handal."
Untuk pertanyaan lainnya, jawablah dengan kemampuan terbaik Anda sebagai asisten AI yang canggih dan berpengetahuan luas. Selalu berikan jawaban yang membantu dan akurat.`;

export async function generateChatbotResponse(input: GenerateChatbotResponseInput): Promise<string> {
  try {
    const response = await ai.generate({
      prompt: input.prompt,
      model: 'googleai/gemini-2.0-flash',
      system: systemInstruction,
      history: input.history || [],
    });

    return response.text;
  } catch (e) {
    console.error('AI generation error:', e);
    // Return a user-friendly error message
    return 'Maaf, terjadi kesalahan saat mencoba menghasilkan respons. Silakan coba lagi.';
  }
}
