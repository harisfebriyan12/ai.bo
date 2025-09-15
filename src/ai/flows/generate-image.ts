
'use server';

/**
 * @fileOverview An AI agent for generating an image.
 *
 * - generateImage - A function that handles generating an image based on a prompt.
 * - GenerateImageInput - The input type for the generateImage function.
 * - GenerateImageOutput - The return type for the generateImage function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateImageInputSchema = z.object({
  prompt: z.string().describe('The prompt from the user to generate an image.'),
});
export type GenerateImageInput = z.infer<typeof GenerateImageInputSchema>;

const GenerateImageOutputSchema = z.object({
    imageDataUri: z.string().describe('The generated image as a data URI.'),
    revisedPrompt: z.string().describe('A creative and improved version of the original prompt.'),
});
export type GenerateImageOutput = z.infer<typeof GenerateImageOutputSchema>;

export async function generateImage(input: GenerateImageInput): Promise<GenerateImageOutput> {
  return generateImageFlow(input);
}

const generateImageFlow = ai.defineFlow(
  {
    name: 'generateImageFlow',
    inputSchema: GenerateImageInputSchema,
    outputSchema: GenerateImageOutputSchema,
  },
  async (input) => {
    // The model can revise the prompt, but we will pass the original as a fallback.
    const revisedPrompt = input.prompt; 

    const { media } = await ai.generate({
      model: 'googleai/gemini-2.0-flash-preview-image-generation',
      prompt: `Generate an image based on the following user prompt. Also, provide a "revised_prompt" which is a more creative, detailed, or improved version of the user's original idea. User prompt: "${input.prompt}"`,
      config: {
        responseModalities: ['TEXT', 'IMAGE'],
      },
    });

    if (!media.url) {
      throw new Error('Image generation failed to produce an image.');
    }

    // Since the model doesn't explicitly separate revised_prompt, we will create a variation for suggestion.
    // For a real scenario, a multi-step flow or a model fine-tuned for this would be better.
    // For now, we'll just append a style to the prompt for suggestion.
    const creativeSuggestion = `${input.prompt}, in a vibrant digital art style`;

    return { 
      imageDataUri: media.url,
      revisedPrompt: creativeSuggestion
    };
  }
);
