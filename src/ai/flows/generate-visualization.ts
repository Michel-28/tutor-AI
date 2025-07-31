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
  imageUrl: z.string().describe('The URL of the generated image.'),
});
export type GenerateVisualizationOutput = z.infer<typeof GenerateVisualizationOutputSchema>;

export async function generateVisualization(input: GenerateVisualizationInput): Promise<GenerateVisualizationOutput> {
  return generateVisualizationFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generateVisualizationPrompt',
  input: {schema: GenerateVisualizationInputSchema},
  output: {schema: GenerateVisualizationOutputSchema},
  prompt: `You are an AI visualizer that generates diagrams or images to visually represent a given concept. Use Gemini 2.0 Flash experimental image generation.

Concept: {{{concept}}}

Generate a visual representation of the concept. Return the URL of the generated image.`,
});

const generateVisualizationFlow = ai.defineFlow(
  {
    name: 'generateVisualizationFlow',
    inputSchema: GenerateVisualizationInputSchema,
    outputSchema: GenerateVisualizationOutputSchema,
  },
  async input => {
    const {media} = await ai.generate({
      // IMPORTANT: ONLY the googleai/gemini-2.0-flash-preview-image-generation model is able to generate images. You MUST use exactly this model to generate images.
      model: 'googleai/gemini-2.0-flash-preview-image-generation',
      prompt: `Generate an image that visually represents the following concept: ${input.concept}`,
      config: {
        responseModalities: ['TEXT', 'IMAGE'], // MUST provide both TEXT and IMAGE, IMAGE only won't work
      },
    });

    if (!media || !media.url) {
      throw new Error('Failed to generate image.');
    }

    return {imageUrl: media.url};
  }
);
