'use server';

/**
 * @fileOverview A flow to generate a personalized study plan.
 *
 * - generateStudyPlan - A function that generates a study plan based on subjects and time.
 * - GenerateStudyPlanInput - The input type for the generateStudyPlan function.
 * - GenerateStudyPlanOutput - The return type for the generateStudyPlan function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateStudyPlanInputSchema = z.object({
  subjects: z.array(z.string()).describe('A list of subjects to include in the study plan.'),
  hoursPerDay: z.number().describe('The number of hours available for studying each day.'),
  planDurationDays: z.number().describe('The number of days the study plan should cover.'),
});
export type GenerateStudyPlanInput = z.infer<typeof GenerateStudyPlanInputSchema>;

const GenerateStudyPlanOutputSchema = z.object({
  studyPlan: z.string().describe('The generated, well-formatted study plan in Markdown.'),
});
export type GenerateStudyPlanOutput = z.infer<typeof GenerateStudyPlanOutputSchema>;

export async function generateStudyPlan(input: GenerateStudyPlanInput): Promise<GenerateStudyPlanOutput> {
  return generateStudyPlanFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generateStudyPlanPrompt',
  input: {schema: GenerateStudyPlanInputSchema},
  output: {schema: GenerateStudyPlanOutputSchema},
  prompt: `You are an expert academic advisor. Your task is to create a personalized, effective, and balanced study plan for a B.Tech student.

**Student's Requirements:**
- **Subjects:** {{{subjects}}}
- **Available Study Time:** {{hoursPerDay}} hours per day.
- **Plan Duration:** {{planDurationDays}} days.

**Instructions:**
1.  **Analyze and Prioritize:** Distribute the study hours among the subjects. Consider giving slightly more time to complex subjects if identifiable, but maintain a good balance. Rotate the focus subjects daily to keep the routine fresh.
2.  **Create a Day-by-Day Schedule:** Generate a clear, day-wise schedule for the entire duration.
3.  **Structure Each Day:** For each day, list the subjects to be studied and allocate specific time slots (e.g., "Subject: 1.5 hours").
4.  **Add Actionable Advice:** Include a brief, actionable tip or focus area for each study block (e.g., "Focus on solving past paper questions" or "Review key definitions").
5.  **Format with Markdown:** Use Markdown for clear formatting. Use headings for days (e.g., "### Day 1") and bullet points for subjects within each day.

**Example Output Structure:**

### Day 1
- **{{subjects.[0]}}:** X hours.
  - *Focus: Review lecture notes and key concepts from the last two classes.*
- **{{subjects.[1]}}:** Y hours.
  - *Focus: Practice problem-solving and work on assignment questions.*

### Day 2
- **{{subjects.[2]}}:** X hours.
  - *Focus: Read the next chapter and summarize the main points.*
- **{{subjects.[0]}}:** Y hours.
  - *Focus: Create flashcards for important formulas and definitions.*

Now, generate the study plan based on the student's requirements.
`,
});

const generateStudyPlanFlow = ai.defineFlow(
  {
    name: 'generateStudyPlanFlow',
    inputSchema: GenerateStudyPlanInputSchema,
    outputSchema: GenerateStudyPlanOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
