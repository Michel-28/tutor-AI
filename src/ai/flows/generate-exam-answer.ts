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

Your response must be perfectly structured, easy to memorize, and contain only the essential information needed to achieve full marks. Use clear headings, subheadings, and bullet points. Do not include conversational filler.

**Answer Guidelines & Structure:**

---

**IF THE QUESTION IS FOR 8 MARKS:**
*   **Word Count:** Approximately 250 words.
*   **Structure:**
    1.  **Introduction:** A crisp, clear 1-2 line definition of the concept.
    2.  **Body (Key Points):**
        *   Use a numbered or bulleted list for key points, types, or components.
        *   For each item, provide a very brief (1-line) explanation.
        *   Mention one advantage and one limitation for each, if applicable.
    3.  **Conclusion:** A concise 1-2 line summary of the concept's importance.
*   **Example 8-Mark Structure:**
    *   **Concept Name**
    *   A Data Model in a DBMS...
    *   There are three main types:
    *   1.  **Hierarchical Model**
        *   Data is organized in a tree-like structure.
        *   Advantage: Simple.
        *   Limitation: Not flexible.
    *   (and so on for other types)
    *   **Conclusion:**
    *   Data models are crucial for...

---

**IF THE QUESTION IS FOR 16 MARKS:**
*   **Word Count:** Approximately 450-500 words.
*   **Structure:**
    1.  **Introduction:** A detailed paragraph explaining the concept, its purpose, and its importance.
    2.  **Body (In-Depth Explanation):**
        *   Use numbered lists and subheadings (e.g., "Types of Data Models").
        *   For each type/point, provide a more detailed explanation, including examples.
        *   List advantages and limitations clearly under each point.
        *   Include a comparison table if the concept involves comparing multiple items.
        *   Mention other related or emerging models/technologies if relevant.
    3.  **Conclusion:** A comprehensive summary that recaps the key points and discusses the overall significance or future of the concept.
*   **Example 16-Mark Structure:**
    *   **Concept Name**
    *   A data model defines the logical structure... (detailed intro)
    *   **Types of Data Models:**
    *   1.  **Hierarchical Data Model**
        *   Organizes data in a tree structure... (explanation)
        *   Example: University -> Departments...
        *   Advantages: ...
        *   Limitations: ...
    *   (and so on for other types)
    *   **Comparison Table:**
    *   | Feature | Hierarchical | Network | Relational |
    *   |---|---|---|---|
    *   ...
    *   **Conclusion:**
    *   Each data model has its strengths... (detailed conclusion)

---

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
