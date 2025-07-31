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
  prompt: `You are an AI assistant for B.Tech engineering students. Your task is to generate a detailed, accurate, and well-structured answer for the concept: "{{concept}}". This answer should be suitable for a {{marks}}-mark question in a university exam.

Your response must be structured, easy to memorize, and contain only the essential information needed to achieve full marks. Do not include conversational filler or unnecessary examples.

**Answer Guidelines:**
- **For 8 marks:** The answer should be concise and well-structured, approximately 250-350 words. It must cover the key definitions, principles, and a few critical points.
- **For 16 marks:** The answer must be comprehensive, approximately 500-700 words. It should include a detailed introduction, in-depth explanations with multiple sub-points (use bullet points or numbered lists where appropriate), relevant diagrams or architectural explanations if applicable, and a strong concluding summary.

**Structure:**
1.  **Introduction:** Briefly define the concept.
2.  **Explanation/Body:** Elaborate on the concept with necessary details, principles, types, and functions. Use subheadings to organize the content.
3.  **Conclusion:** Summarize the key takeaways of the concept.

**Contextual Information (Use this to tailor the answer):**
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

Now, generate the exam-ready answer for "{{concept}}" for {{marks}} marks.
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
