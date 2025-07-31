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

  Provide a detailed explanation of the following concept, as if you were teaching a class. Include definitions, paragraph explanations, bullet point summaries, real-world examples, and suggestions for visualizations or diagrams that would help the student understand the concept.

  Concept: {{{concept}}}

  {% if syllabus %}Syllabus: {{{syllabus}}}.{% endif %}

  {% if uploadedContent %}Uploaded Content: {{{uploadedContent}}}.{% endif %}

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
