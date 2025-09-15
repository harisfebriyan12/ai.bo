
'use server';

/**
 * @fileOverview An AI agent for detecting if a prompt is intended for image generation.
 *
 * - detectImagePrompt - A function that determines if a user's prompt is a request to generate an image.
 * - DetectImagePromptInput - The input type for the detectImagePrompt function.
 * - DetectImagePromptOutput - The return type for the detectImagePrompt function.
 */

import {z} from 'genkit';

const DetectImagePromptInputSchema = z.object({
  prompt: z.string().describe('The user prompt to analyze.'),
});
export type DetectImagePromptInput = z.infer<typeof DetectImagePromptInputSchema>;

const DetectImagePromptOutputSchema = z.object({
    isImagePrompt: z.boolean().describe('True if the user wants to generate an image, false otherwise.'),
});
export type DetectImagePromptOutput = z.infer<typeof DetectImagePromptOutputSchema>;

/**
 * Determines if a prompt is for image generation based on keywords.
 * This function no longer calls an AI model to conserve API quota.
 */
export async function detectImagePrompt(input: DetectImagePromptInput): Promise<DetectImagePromptOutput> {
  const lowerCasePrompt = input.prompt.toLowerCase();
  
  // Explicit commands
  if (lowerCasePrompt.startsWith('/gambar') || lowerCasePrompt.startsWith('/image')) {
    return { isImagePrompt: true };
  }

  // Keywords that strongly suggest image generation
  const keywords = [
    'buatkan gambar', 'gambarkan', 'lukiskan', 'ilustrasikan',
    'generate image', 'create a picture', 'draw a', 'paint a', 'create an image of',
    'buatkan saya gambar', 'buat gambar',
    'render', 'visualisasikan',
    'pemandangan', 'karakter', 'objek dengan gaya',
    'dalam gaya', 'dengan gaya',
    'foto realistis', 'seni digital', 'logo untuk',
    'superhero', 'spiderman', 'batman', 'iron man', // Add specific common subjects
    'sebuah mobil', 'sebuah rumah', 'pohon', 'bunga',
    'naga', 'robot', 'alien', 'jongkok'
  ];

  const isImagePrompt = keywords.some(keyword => lowerCasePrompt.includes(keyword));

  return { isImagePrompt };
}
