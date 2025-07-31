// src/ai/flows/answer-questions.ts
'use server';
/**
 * @fileOverview A flow to answer student questions using uploaded course materials.
 *
 * - answerStudentQuestions - A function that answers student questions based on the provided context.
 * - AnswerStudentQuestionsInput - The input type for the answerStudentQuestions function.
 * - AnswerStudentQuestionsOutput - The return type for the answerStudentQuestions function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const AnswerStudentQuestionsInputSchema = z.object({
  question: z.string().describe('The question the student is asking.'),
  context: z.string().describe('Contextual information, such as uploaded files, syllabus, and question banks.'),
});
export type AnswerStudentQuestionsInput = z.infer<typeof AnswerStudentQuestionsInputSchema>;

const AnswerStudentQuestionsOutputSchema = z.object({
  answer: z.string().describe('The answer to the student question, incorporating relevant information from the context.'),
});
export type AnswerStudentQuestionsOutput = z.infer<typeof AnswerStudentQuestionsOutputSchema>;

export async function answerStudentQuestions(input: AnswerStudentQuestionsInput): Promise<AnswerStudentQuestionsOutput> {
  return answerStudentQuestionsFlow(input);
}

const answerStudentQuestionsPrompt = ai.definePrompt({
  name: 'answerStudentQuestionsPrompt',
  input: {schema: AnswerStudentQuestionsInputSchema},
  output: {schema: AnswerStudentQuestionsOutputSchema},
  prompt: `You are a helpful AI assistant for B.Tech students. Your goal is to answer their questions accurately and thoroughly using the provided context.

Question: {{{question}}}

Context:
{{{context}}}

Answer: `,
});

const answerStudentQuestionsFlow = ai.defineFlow(
  {
    name: 'answerStudentQuestionsFlow',
    inputSchema: AnswerStudentQuestionsInputSchema,
    outputSchema: AnswerStudentQuestionsOutputSchema,
  },
  async input => {
    const {output} = await answerStudentQuestionsPrompt(input);
    return output!;
  }
);
