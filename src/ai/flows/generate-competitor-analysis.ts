'use server';
/**
 * @fileOverview An AI agent that performs competitor analysis for a given domain.
 *
 * - generateCompetitorAnalysis - Identifies competitors and analyzes their SEO metrics.
 * - GenerateCompetitorAnalysisInput - The input type for the function.
 * - GenerateCompetitorAnalysisOutput - The return type for the function.
 * - CompetitorMetric - The type for a single competitor's data.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const CompetitorMetricSchema = z.object({
  domain: z.string().describe("The competitor's domain name."),
  authority: z
    .number()
    .min(0)
    .max(100)
    .describe(
      'A score from 0-100 representing the domain authority or overall SEO strength.'
    ),
  keywords: z
    .number()
    .describe('The estimated number of organic keywords the domain ranks for.'),
  backlinks: z
    .number()
    .describe('The estimated total number of backlinks pointing to the domain.'),
});
export type CompetitorMetric = z.infer<typeof CompetitorMetricSchema>;

const GenerateCompetitorAnalysisInputSchema = z.object({
  domain: z.string().describe('The domain to analyze competitors for.'),
});
export type GenerateCompetitorAnalysisInput = z.infer<
  typeof GenerateCompetitorAnalysisInputSchema
>;

const GenerateCompetitorAnalysisOutputSchema = z.object({
  competitors: z
    .array(CompetitorMetricSchema)
    .describe('A list of top competitors with their SEO metrics.'),
});
export type GenerateCompetitorAnalysisOutput = z.infer<
  typeof GenerateCompetitorAnalysisOutputSchema
>;

export async function generateCompetitorAnalysis(
  input: GenerateCompetitorAnalysisInput
): Promise<GenerateCompetitorAnalysisOutput> {
  const prompt = ai.definePrompt({
    name: 'generateCompetitorAnalysisPrompt',
    input: { schema: GenerateCompetitorAnalysisInputSchema },
    output: { schema: GenerateCompetitorAnalysisOutputSchema },
    prompt: `You are an expert SEO analyst. For the given domain "{{domain}}", identify 5-10 of its top organic search competitors.

For each competitor you identify, provide the following metrics:
- Domain: The competitor's domain name.
- Authority: An estimated Domain Authority score (from 0 to 100).
- Organic Keywords: An estimate of the total number of organic keywords they rank for.
- Backlinks: An estimate of their total number of backlinks.

Return the results as an array of competitor objects.`,
  });

  const { output } = await prompt(input);
  return output!;
}
