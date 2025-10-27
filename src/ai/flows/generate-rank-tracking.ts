'use server';
/**
 * @fileOverview An AI agent that tracks keyword rankings for a given domain.
 *
 * - generateRankTracking - Finds the current Google ranking for a list of keywords.
 * - GenerateRankTrackingInput - The input type for the function.
 * - GenerateRankTrackingOutput - The return type for the function.
 * - RankTrackingResult - The type for a single keyword's ranking result.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const RankTrackingResultSchema = z.object({
  keyword: z.string().describe('The keyword that was searched.'),
  position: z
    .number()
    .nullable()
    .describe('The ranking position on Google. Null if not found in the top 100.'),
  url: z
    .string()
    .url()
    .nullable()
    .describe('The URL that is ranking. Null if not found.'),
});
export type RankTrackingResult = z.infer<typeof RankTrackingResultSchema>;

const GenerateRankTrackingInputSchema = z.object({
  domain: z.string().describe('The domain to check rankings for.'),
  keywords: z.array(z.string()).describe('The list of keywords to track.'),
});
export type GenerateRankTrackingInput = z.infer<
  typeof GenerateRankTrackingInputSchema
>;

const GenerateRankTrackingOutputSchema = z.object({
  results: z.array(RankTrackingResultSchema),
});
export type GenerateRankTrackingOutput = z.infer<
  typeof GenerateRankTrackingOutputSchema
>;

export async function generateRankTracking(
  input: GenerateRankTrackingInput
): Promise<GenerateRankTrackingOutput> {
  const prompt = ai.definePrompt({
    name: 'generateRankTrackingPrompt',
    input: { schema: GenerateRankTrackingInputSchema },
    output: { schema: GenerateRankTrackingOutputSchema },
    prompt: `You are an SEO tool that checks Google rankings. For the domain "{{domain}}", find the current search result position for each of the following keywords:

{{#each keywords}}
- "{{this}}"
{{/each}}

For each keyword, return its ranking position. If it's not in the top 100 results, the position should be null. Also return the full URL of the ranking page. If no page on the domain ranks, the URL should be null.

Return the results as a JSON object with a "results" array.
`,
  });

  const { output } = await prompt(input);
  return output!;
}
