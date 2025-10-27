
'use server';
/**
 * @fileOverview An AI agent that generates keyword ideas for a given topic.
 *
 * - generateKeywordIdeas - Generates a list of keyword ideas.
 * - GenerateKeywordIdeasInput - The input type for the function.
 * - GenerateKeywordIdeasOutput - The return type for the function.
 * - KeywordIdea - The type for a single keyword idea.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const KeywordIdeaSchema = z.object({
  keyword: z.string().describe('The keyword idea.'),
  volume: z.number().describe('The estimated monthly search volume.'),
  cpc: z.number().describe('The estimated cost-per-click in USD.'),
  competition: z.number().min(0).max(1).describe('The competition level, from 0 (low) to 1 (high).'),
});
export type KeywordIdea = z.infer<typeof KeywordIdeaSchema>;

const GenerateKeywordIdeasInputSchema = z.object({
  topic: z.string().describe('The topic or seed keyword to generate ideas from.'),
  country: z.string().optional().describe('The target country for the keyword research. If "global", do not specify a country in the analysis.'),
});
export type GenerateKeywordIdeasInput = z.infer<typeof GenerateKeywordIdeasInputSchema>;

const GenerateKeywordIdeasOutputSchema = z.object({
  keywords: z.array(KeywordIdeaSchema).describe('A list of keyword ideas with their metrics.'),
});
export type GenerateKeywordIdeasOutput = z.infer<typeof GenerateKeywordIdeasOutputSchema>;


export async function generateKeywordIdeas(
  input: GenerateKeywordIdeasInput
): Promise<GenerateKeywordIdeasOutput> {
  const prompt = ai.definePrompt({
    name: 'generateKeywordIdeasPrompt',
    input: { schema: GenerateKeywordIdeasInputSchema },
    output: { schema: GenerateKeywordIdeasOutputSchema },
    prompt: `You are an SEO expert specializing in keyword research.
Based on the topic "{{topic}}"{{#if country}}{{#unless (eq country "global")}} for the country {{country}}{{/unless}}{{/if}}, generate a list of 15-20 related keyword ideas.

For each keyword, provide the following metrics:
- Estimated monthly search volume
- Estimated cost-per-click (CPC) in USD
- Competition level (a score from 0.0 to 1.0, where 1.0 is the highest competition)

Return the results as an array of objects.`,
  });

  const { output } = await prompt(input);
  return output!;
}
