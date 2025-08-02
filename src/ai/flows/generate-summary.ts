'use server';

/**
 * @fileOverview A flow to generate a summary of a given text.
 *
 * - generateSummary - A function that creates a summary for a long text.
 * - GenerateSummaryInput - The input type for the generateSummary function.
 * - GenerateSummaryOutput - The return type for the generateSummary function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateSummaryInputSchema = z.object({
  textToSummarize: z.string().describe('The text content to be summarized.'),
});
export type GenerateSummaryInput = z.infer<typeof GenerateSummaryInputSchema>;

const GenerateSummaryOutputSchema = z.object({
  summary: z.string().describe('The generated summary of the text.'),
});
export type GenerateSummaryOutput = z.infer<
  typeof GenerateSummaryOutputSchema
>;

export async function generateSummary(
  input: GenerateSummaryInput
): Promise<GenerateSummaryOutput> {
  return generateSummaryFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generateSummaryPrompt',
  input: {schema: GenerateSummaryInputSchema},
  output: {schema: GenerateSummaryOutputSchema},
  prompt: `You are an expert academic assistant. Your task is to create a concise and comprehensive summary of the following text. The summary should capture the key concepts, main points, and important details.

Text to summarize:
{{{textToSummarize}}}

Generate a summary that is easy to understand and retains the core meaning of the original text.
`,
});

const generateSummaryFlow = ai.defineFlow(
  {
    name: 'generateSummaryFlow',
    inputSchema: GenerateSummaryInputSchema,
    outputSchema: GenerateSummaryOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
