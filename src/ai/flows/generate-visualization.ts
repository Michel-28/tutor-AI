// src/ai/flows/generate-visualization.ts
'use server';
/**
 * @fileOverview A flow for generating visual diagrams or images to illustrate concepts.
 *
 * - generateVisualization - A function that generates a visual representation of a concept.
 * - GenerateVisualizationInput - The input type for the generateVisualization function.
 * - GenerateVisualizationOutput - The return type for the generateVisualization function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateVisualizationInputSchema = z.object({
  concept: z.string().describe('The concept to visualize.'),
});
export type GenerateVisualizationInput = z.infer<typeof GenerateVisualizationInputSchema>;

const GenerateVisualizationOutputSchema = z.object({
  imageUrl: z.string().describe('The URL of the generated image as a data URI.'),
});
export type GenerateVisualizationOutput = z.infer<typeof GenerateVisualizationOutputSchema>;

export async function generateVisualization(input: GenerateVisualizationInput): Promise<GenerateVisualizationOutput> {
  return generateVisualizationFlow(input);
}


const generateVisualizationFlow = ai.defineFlow(
  {
    name: 'generateVisualizationFlow',
    inputSchema: GenerateVisualizationInputSchema,
    outputSchema: GenerateVisualizationOutputSchema,
  },
  async input => {
    const {media} = await ai.generate({
      model: 'googleai/gemini-2.0-flash-preview-image-generation',
      prompt: `Generate an image that visually represents the following concept: ${input.concept}`,
      config: {
        responseModalities: ['TEXT', 'IMAGE'],
      },
    });

    if (!media || !media.url) {
      throw new Error('Failed to generate image.');
    }

    return {imageUrl: media.url};
  }
);
