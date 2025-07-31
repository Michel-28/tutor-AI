'use server';

/**
 * @fileOverview Generates important questions from uploaded course materials.
 *
 * - generateImportantQuestions - A function that takes syllabus, assignments, and past papers as input and returns potential exam questions.
 * - GenerateImportantQuestionsInput - The input type for the generateImportantQuestions function.
 * - GenerateImportantQuestionsOutput - The return type for the generateImportantQuestions function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateImportantQuestionsInputSchema = z.object({
  syllabus: z.string().describe('The syllabus content.'),
  assignments: z.string().describe('The content of the assignments.'),
  pastPapers: z.string().describe('The content of past exam papers.'),
});
export type GenerateImportantQuestionsInput = z.infer<
  typeof GenerateImportantQuestionsInputSchema
>;

const GenerateImportantQuestionsOutputSchema = z.object({
  importantQuestions: z
    .string()
    .describe('A list of potential exam questions extracted from the provided materials.'),
});
export type GenerateImportantQuestionsOutput = z.infer<
  typeof GenerateImportantQuestionsOutputSchema
>;

export async function generateImportantQuestions(
  input: GenerateImportantQuestionsInput
): Promise<GenerateImportantQuestionsOutput> {
  return generateImportantQuestionsFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generateImportantQuestionsPrompt',
  input: {schema: GenerateImportantQuestionsInputSchema},
  output: {schema: GenerateImportantQuestionsOutputSchema},
  prompt: `You are an expert teaching assistant. Your task is to identify potential exam questions based on the provided syllabus, assignments, and past exam papers.

Syllabus:
{{syllabus}}

Assignments:
{{assignments}}

Past Exam Papers:
{{pastPapers}}

Based on these materials, what are the most likely exam questions? Provide a list of questions that would comprehensively test a student's understanding of the course content. Focus on questions that cover key concepts and learning outcomes as defined in the syllabus, and that are reflected in the assignments and past papers. The output should be well formatted and easy to read.
`,
});

const generateImportantQuestionsFlow = ai.defineFlow(
  {
    name: 'generateImportantQuestionsFlow',
    inputSchema: GenerateImportantQuestionsInputSchema,
    outputSchema: GenerateImportantQuestionsOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
