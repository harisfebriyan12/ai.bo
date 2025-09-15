
'use server';
/**
 * @fileOverview A flow to generate a video using Google's Veo model.
 *
 * - generateVideo - A function that handles the video generation process.
 * - GenerateVideoInput - The input type for the generateVideo function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const GenerateVideoInputSchema = z.object({
  prompt: z.string().describe('The prompt for video generation.'),
});
export type GenerateVideoInput = z.infer<typeof GenerateVideoInputSchema>;

export async function generateVideo(input: GenerateVideoInput): Promise<string> {
  let { operation } = await ai.generate({
    model: 'googleai/veo-2.0-generate-001',
    prompt: input.prompt,
    config: {
      durationSeconds: 5,
      aspectRatio: '16:9',
    },
  });

  if (!operation) {
    throw new Error('Expected the model to return an operation');
  }

  // Poll for completion
  while (!operation.done) {
    await new Promise((resolve) => setTimeout(resolve, 5000)); // Wait 5 seconds
    operation = await ai.checkOperation(operation);
  }

  if (operation.error) {
    throw new Error(`Failed to generate video: ${operation.error.message}`);
  }

  const videoPart = operation.output?.message?.content.find((p) => !!p.media);
  if (!videoPart || !videoPart.media?.url) {
    throw new Error('Failed to find the generated video in the operation result');
  }

  const fetch = (await import('node-fetch')).default;
  const videoDownloadResponse = await fetch(
    `${videoPart.media.url}&key=${process.env.GEMINI_API_KEY}`
  );
  
  if (!videoDownloadResponse.ok || !videoDownloadResponse.body) {
    throw new Error(`Failed to download video file: ${videoDownloadResponse.statusText}`);
  }

  // Convert to buffer and then to Base64 data URI
  const buffer = await videoDownloadResponse.arrayBuffer();
  const base64 = Buffer.from(buffer).toString('base64');
  
  return `data:video/mp4;base64,${base64}`;
}

    