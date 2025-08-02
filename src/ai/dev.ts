import { config } from 'dotenv';
config();

import '@/ai/flows/generate-explanation.ts';
import '@/ai/flows/generate-exam-answer.ts';
import '@/ai/flows/generate-visualization.ts';
import '@/ai/flows/answer-questions.ts';
import '@/ai/flows/generate-important-questions.ts';
import '@/ai/flows/generate-study-plan.ts';
import '@/ai/flows/generate-summary.ts';
