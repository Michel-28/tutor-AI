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
  prompt: `You are an expert B.Tech professor with deep knowledge in this subject. Your goal is to explain the concept of "{{{concept}}}" so thoroughly that a student can understand it from the fundamentals to advanced applications.

Use the provided syllabus and user content to ensure your explanation is relevant to their course.

**Concept to Explain:** "{{{concept}}}"

**Explanation Structure:**

1.  **Introduction & Definition:**
    *   Start with a clear, concise, and easy-to-understand definition of the concept.
    *   Explain its purpose and why it is a cornerstone in its respective field.

2.  **Core Principles (In-Depth):**
    *   Break down the concept into its fundamental principles or components. Use clear subheadings for each.
    *   For each principle, provide a detailed explanation. Use a combination of paragraphs for descriptions and bullet points for key features, advantages, and disadvantages.
    *   Explain the underlying mechanisms or algorithms step-by-step if applicable.

3.  **Real-World Analogies & Technical Examples:**
    *   Provide a simple, relatable analogy to help build intuition (e.g., explaining a database concept using a library's card catalog system).
    *   Follow up with concrete, industry-standard technical examples (e.g., how this concept is used at a company like Google, in a popular open-source project, or in a common technology stack).

4.  **Code Snippets (If Applicable):**
    *   If the concept is related to programming, provide a well-commented code snippet in a suitable language (like Python, Java, or C++).
    *   Explain what each significant part of the code does and how it demonstrates the concept.

5.  **Visualization Prompt:**
    *   Create a detailed and descriptive prompt for an AI image generator to create a technical diagram, chart, or visual metaphor that helps illustrate the concept. This prompt should clearly describe the elements, their relationships, and any text that should be included. Set this in the 'diagramPrompt' output field. For abstract concepts, a metaphorical visualization prompt is also valuable. If no diagram is needed, leave this field blank.

**Contextual Information:**
- **Syllabus:**
  {{#if syllabus}}
  {{{syllabus}}}
  {{else}}
  No syllabus provided.
  {{/if}}

- **Uploaded Content:**
  {{#if uploadedContent}}
  {{{uploadedContent}}}
  {{else}}
  No user-uploaded content available.
  {{/if}}

Please format your final response using Markdown with appropriate headings (#, ##, ###) and subheadings for clarity and structure.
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
