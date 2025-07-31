// src/ai/flows/generate-explanation.ts
'use server';
/**
 * @fileOverview A flow to generate detailed explanations of a given concept in "Teacher Mode".
 *
 * - generateTeacherModeExplanation - A function that generates a detailed explanation of a concept.
 * - GenerateTeacherModeExplanationInput - The input type for the generateTeacherModeExplanation function.
 * - GenerateTeacherModeExplanationOutput - The return type for the generateTeacherModeExplanation function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateTeacherModeExplanationInputSchema = z.object({
  concept: z.string().describe('The concept to be explained.'),
  syllabus: z.string().optional().describe('The syllabus of the course.'),
  uploadedContent: z.string().optional().describe('The uploaded course content.'),
});

export type GenerateTeacherModeExplanationInput = z.infer<typeof GenerateTeacherModeExplanationInputSchema>;

const GenerateTeacherModeExplanationOutputSchema = z.object({
  explanation: z.string().describe('A detailed explanation of the concept, including definitions, examples, and visualizations.'),
  diagramPrompt: z.string().optional().describe('A prompt for generating a diagram or image related to the concept.'),
});

export type GenerateTeacherModeExplanationOutput = z.infer<typeof GenerateTeacherModeExplanationOutputSchema>;

export async function generateTeacherModeExplanation(input: GenerateTeacherModeExplanationInput): Promise<GenerateTeacherModeExplanationOutput> {
  return generateTeacherModeExplanationFlow(input);
}

const generateTeacherModeExplanationPrompt = ai.definePrompt({
  name: 'generateTeacherModeExplanationPrompt',
  input: {
    schema: GenerateTeacherModeExplanationInputSchema,
  },
  output: {
    schema: GenerateTeacherModeExplanationOutputSchema,
  },
  prompt: `You are an expert B.Tech professor, skilled at explaining complex topics to students.

  Explain the concept of "{{{concept}}}" like a real professor. Include the following:
  - Clear definition
  - Explanation in paragraph + bullet points
  - Real-world examples
  - A prompt for a diagram that helps visualize the idea
  - Code example if applicable

  The output should be informative and easy to understand.

  Here is the course syllabus for context:
  {{#if syllabus}}
  {{{syllabus}}}
  {{else}}
  No syllabus provided.
  {{/if}}

  Here is additional content provided by the user:
  {{#if uploadedContent}}
  {{{uploadedContent}}}
  {{else}}
  No additional content provided.
  {{/if}}

  Please format your response with appropriate headings and subheadings.

  Also generate a prompt that can be used to generate a diagram or image related to the concept, set the diagramPrompt output field appropriately. If no diagram is needed, then leave blank.
`,
});

const generateTeacherModeExplanationFlow = ai.defineFlow(
  {
    name: 'generateTeacherModeExplanationFlow',
    inputSchema: GenerateTeacherModeExplanationInputSchema,
    outputSchema: GenerateTeacherModeExplanationOutputSchema,
  },
  async input => {
    const {output} = await generateTeacherModeExplanationPrompt(input);
    return output!;
  }
);
