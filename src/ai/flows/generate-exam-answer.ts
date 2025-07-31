'use server';

/**
 * @fileOverview Exam answer generation flow.
 *
 * - generateExamAnswer - A function that generates exam-ready answers.
 * - GenerateExamAnswerInput - The input type for the generateExamAnswer function.
 * - GenerateExamAnswerOutput - The return type for the generateExamAnswer function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateExamAnswerInputSchema = z.object({
  concept: z.string().describe('The concept to generate an exam answer for.'),
  marks: z.enum(['8', '16']).describe('The number of marks the answer should be tailored for.'),
  syllabus: z.string().optional().describe('The syllabus content.'),
  uploadedContent: z.string().optional().describe('Any uploaded content related to the concept.'),
});
export type GenerateExamAnswerInput = z.infer<typeof GenerateExamAnswerInputSchema>;

const GenerateExamAnswerOutputSchema = z.object({
  answer: z.string().describe('The generated exam-ready answer.'),
});
export type GenerateExamAnswerOutput = z.infer<typeof GenerateExamAnswerOutputSchema>;

export async function generateExamAnswer(input: GenerateExamAnswerInput): Promise<GenerateExamAnswerOutput> {
  return generateExamAnswerFlow(input);
}

const generateExamAnswerPrompt = ai.definePrompt({
  name: 'generateExamAnswerPrompt',
  input: {schema: GenerateExamAnswerInputSchema},
  output: {schema: GenerateExamAnswerOutputSchema},
  prompt: `You are an AI assistant for B.Tech students. Generate an answer for "{{concept}}" suitable for writing in an {{marks}}-mark exam. Keep it concise, to the point, with no extra examples. Use a structured format: Introduction, Explanation, Conclusion. Output only what the student should memorize for exams.

  The generated answer should be:
  - of appropriate length for the specified marks.
  - structured for easy memorization with an introduction, body, and conclusion.
  - avoid unnecessary details or examples.

  Here is syllabus content that may be helpful:
  {{#if syllabus}}
  {{{syllabus}}}
  {{else}}
  There is no syllabus available.
  {{/if}}

  Here is uploaded content that may be helpful:
  {{#if uploadedContent}}
  {{{uploadedContent}}}
  {{else}}
  There is no uploaded content available.
  {{/if}}

  Generate the exam-ready answer for {{marks}} marks:
  `,
});

const generateExamAnswerFlow = ai.defineFlow(
  {
    name: 'generateExamAnswerFlow',
    inputSchema: GenerateExamAnswerInputSchema,
    outputSchema: GenerateExamAnswerOutputSchema,
  },
  async input => {
    const {output} = await generateExamAnswerPrompt(input);
    return output!;
  }
);
