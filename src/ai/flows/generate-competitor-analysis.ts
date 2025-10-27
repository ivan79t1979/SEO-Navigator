
'use server';
/**
 * @fileOverview An AI agent that performs competitor analysis for a given domain.
 *
 * - generateCompetitorAnalysis - Identifies competitors and analyzes their SEO metrics and strategies.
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
  strategy: z.string().describe("A brief summary of the competitor's likely SEO and content strategy."),
});
export type CompetitorMetric = z.infer<typeof CompetitorMetricSchema>;

const GenerateCompetitorAnalysisInputSchema = z.object({
  domain: z.string().describe('The domain to analyze competitors for.'),
  country: z.string().optional().describe('The target country for the analysis. If "global", do not specify a country in the analysis.'),
});
export type GenerateCompetitorAnalysisInput = z.infer<
  typeof GenerateCompetitorAnalysisInputSchema
>;

const GenerateCompetitorAnalysisOutputSchema = z.object({
  competitors: z
    .array(CompetitorMetricSchema)
    .describe('A list of top competitors with their SEO metrics.'),
  actionableSteps: z.array(z.string()).describe('A list of actionable steps to compete with the identified domains.'),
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
    prompt: `You are an expert SEO strategist. For the given domain "{{domain}}", identify 5-7 of its top organic search competitors{{#if country}}{{#unless (eq country "global")}} in {{country}}{{/unless}}{{/if}}.

For each competitor you identify, provide the following:
- Domain: The competitor's domain name.
- Authority: An estimated Domain Authority score (from 0 to 100).
- Organic Keywords: An estimate of the total number of organic keywords they rank for.
- Backlinks: An estimate of their total number of backlinks.
- Strategy: A brief, one or two-sentence summary of their likely SEO and content strategy. What are they known for? (e.g., "Focuses on long-form blog content for developers", "Targets commercial keywords with comparison reviews").

After analyzing the competitors, provide a list of 3-5 high-level, actionable steps that "{{domain}}" could take to better compete. Focus on strategy, not just simple tasks. Examples: "Develop a content cluster around 'X' to challenge competitor A's topical authority", "Initiate a backlink campaign targeting informational keywords where competitors are weak".

Return the full analysis as a single JSON object.`,
  });

  const { output } = await prompt(input);
  return output!;
}
