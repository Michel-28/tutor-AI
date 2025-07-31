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

Your response must be structured, easy to memorize, and contain only the essential information needed to achieve full marks. Do not include conversational filler. Use clear headings, subheadings, and bullet points.

**Answer Guidelines:**
- **For 8 marks:**
  - **Structure:** Introduction, 3-4 key subheadings with brief explanations, Conclusion.
  - **Length:** Approximately 250-350 words.
  - **Content:** Cover the most critical definitions, principles, and key points. Focus on being concise and direct.

- **For 16 marks:**
  - **Structure:** Detailed Introduction, 5-7 comprehensive subheadings with in-depth explanations (using nested bullet points where appropriate), relevant diagrams or architectural explanations (described in text), and a strong concluding summary.
  - **Length:** Approximately 500-700 words.
  - **Content:** Provide a deep dive into the topic, covering various aspects like types, advantages, disadvantages, components, and processes.

**Mandatory Structure:**
1.  **Introduction:**
    *   Start with a precise definition of the concept.
    *   Briefly state its significance or purpose.
2.  **Body (with Subheadings):**
    *   Use clear and distinct subheadings for each major point.
    *   Under each subheading, use bullet points or numbered lists to present information for readability.
    *   Explain each point clearly and concisely.
3.  **Conclusion:**
    *   Summarize the key takeaways of the concept.
    *   Reiterate its importance.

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

Now, generate the exam-ready answer for "{{concept}}" for {{marks}} marks, strictly following the specified structure and guidelines.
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
