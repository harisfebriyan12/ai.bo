'use server';

/**
 * @fileOverview Sentiment analysis flow for chat messages.
 *
 * - analyzeChatSentiment - Analyzes the sentiment of a given text.
 * - AnalyzeChatSentimentInput - The input type for the analyzeChatSentiment function.
 * - AnalyzeChatSentimentOutput - The return type for the analyzeChatSentiment function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const AnalyzeChatSentimentInputSchema = z.object({
  text: z.string().describe('The text to analyze for sentiment.'),
});
export type AnalyzeChatSentimentInput = z.infer<typeof AnalyzeChatSentimentInputSchema>;

const AnalyzeChatSentimentOutputSchema = z.object({
  sentiment: z
    .string()
    .describe(
      'The sentiment of the text, can be positive, negative, or neutral.'
    ),
  score: z
    .number()
    .describe(
      'The sentiment score of the text, a number between -1 and 1. -1 is most negative and 1 is most positive, and 0 is neutral.'
    ),
});
export type AnalyzeChatSentimentOutput = z.infer<typeof AnalyzeChatSentimentOutputSchema>;

export async function analyzeChatSentiment(input: AnalyzeChatSentimentInput): Promise<AnalyzeChatSentimentOutput> {
  return analyzeChatSentimentFlow(input);
}

const prompt = ai.definePrompt({
  name: 'analyzeChatSentimentPrompt',
  input: {schema: AnalyzeChatSentimentInputSchema},
  output: {schema: AnalyzeChatSentimentOutputSchema},
  prompt: `You are a sentiment analysis expert. Analyze the sentiment of the following text and provide a sentiment (positive, negative, or neutral) and a sentiment score between -1 and 1. -1 is most negative and 1 is most positive, and 0 is neutral. Return a JSON object with the keys \"sentiment\" and \"score\".\n\nText: {{{text}}}`,
});

const analyzeChatSentimentFlow = ai.defineFlow(
  {
    name: 'analyzeChatSentimentFlow',
    inputSchema: AnalyzeChatSentimentInputSchema,
    outputSchema: AnalyzeChatSentimentOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
