
'use server';

/**
 * @fileOverview An AI agent for editing an image based on a prompt.
 *
 * - editImage - A function that handles editing an image.
 * - EditImageInput - The input type for the editImage function.
 * - EditImageOutput - The return type for the editImage function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const EditImageInputSchema = z.object({
  prompt: z.string().describe('The user prompt describing the desired edit.'),
  photoDataUri: z
    .string()
    .describe(
      "The source image to edit, as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."
    ),
});
export type EditImageInput = z.infer<typeof EditImageInputSchema>;

const EditImageOutputSchema = z.object({
    imageDataUri: z.string().describe('The edited image as a data URI.'),
});
export type EditImageOutput = z.infer<typeof EditImageOutputSchema>;

export async function editImage(input: EditImageInput): Promise<EditImageOutput> {
  return editImageFlow(input);
}

const editImageFlow = ai.defineFlow(
  {
    name: 'editImageFlow',
    inputSchema: EditImageInputSchema,
    outputSchema: EditImageOutputSchema,
  },
  async (input) => {
    
    const { output } = await ai.generate({
      model: 'googleai/gemini-1.5-flash',
      prompt: [
        {media: {url: input.photoDataUri}},
        {text: `User instruction: "${input.prompt}". Edit the image based on this instruction and return only the new image.`},
      ],
    });

    const imagePart = output.content.find(part => part.media);

    if (!imagePart || !imagePart.media?.url) {
      throw new Error('Image editing failed to produce an image.');
    }

    return { 
      imageDataUri: imagePart.media.url,
    };
  }
);
