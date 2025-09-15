
'use server';

/**
 * @fileOverview An AI agent for describing an image and suggesting prompts.
 *
 * - describeImage - A function that handles describing an image and suggesting prompts.
 * - DescribeImageInput - The input type for the describeImage function.
 * - DescribeImageOutput - The return type for the describeImage function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const DescribeImageInputSchema = z.object({
  prompt: z.string().describe('The prompt from the user.'),
  photoDataUri: z
    .string()
    .describe(
      "A photo of an object, as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."
    ),
});
export type DescribeImageInput = z.infer<typeof DescribeImageInputSchema>;

const DescribeImageOutputSchema = z.object({
    response: z.string().describe('A direct and helpful answer to the user\'s question based on the provided image.'),
    suggestion: z.string().describe('A creative image generation prompt based on the main subject of the image, to inspire the user.'),
});
export type DescribeImageOutput = z.infer<typeof DescribeImageOutputSchema>;

export async function describeImage(input: DescribeImageInput): Promise<DescribeImageOutput> {
  return describeImageFlow(input);
}

const prompt = ai.definePrompt({
  name: 'describeImagePrompt',
  model: 'googleai/gemini-1.5-flash',
  input: {schema: DescribeImageInputSchema},
  output: {schema: DescribeImageOutputSchema},
  prompt: `You are an expert visual analysis assistant. Your primary goal is to accurately analyze the provided image and answer the user's question based on the visual information.

Instructions:
1.  Carefully examine the user's question: \`{{{prompt}}}\`.
2.  Analyze the provided image in detail: {{media url=photoDataUri}}.
3.  **Data Analysis Instruction:** If the image contains a table, chart, or any form of structured data, treat it as such. Perform any requested data operations (e.g., sorting, filtering, summarizing, calculating) *before* formulating your response. Your answer should reflect the *result* of the operation, not just a transcription of the image content.
4.  Provide a direct, factual, and concise answer to the user's question in the "response" field. Your answer must be based *only* on what you can see and analyze from the image.
5.  If the user's prompt is generic (e.g., "describe this image"), provide a clear and objective description of the image content.
6.  After providing the answer, create a creative and interesting image generation prompt based on the main subject of the image and put it in the "suggestion" field.

Your response must be a JSON object with two keys: "response" and "suggestion".`,
});

const describeImageFlow = ai.defineFlow(
  {
    name: 'describeImageFlow',
    inputSchema: DescribeImageInputSchema,
    outputSchema: DescribeImageOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
