'use server';
/**
 * @fileOverview An AI agent that generates social media post ideas based on website content.
 *
 * - generateSocialPostIdeas - Generates a list of social media post ideas.
 * - GenerateSocialPostIdeasInput - The input type for the function.
 * - GenerateSocialPostIdeasOutput - The return type for the function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const GenerateSocialPostIdeasInputSchema = z.object({
  url: z.string().url().describe('The URL of the page to generate ideas from.'),
  htmlContent: z.string().describe('The HTML content of the page.'),
});
export type GenerateSocialPostIdeasInput = z.infer<typeof GenerateSocialPostIdeasInputSchema>;

const GenerateSocialPostIdeasOutputSchema = z.object({
  socialPostIdeas: z
    .array(z.string())
    .describe('A list of social media post ideas tailored to the audited site.'),
});
export type GenerateSocialPostIdeasOutput = z.infer<typeof GenerateSocialPostIdeasOutputSchema>;

export async function generateSocialPostIdeas(
  input: GenerateSocialPostIdeasInput
): Promise<GenerateSocialPostIdeasOutput> {
  return generateSocialPostIdeasFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generateSocialPostIdeasPrompt',
  input: { schema: GenerateSocialPostIdeasInputSchema },
  output: { schema: GenerateSocialPostIdeasOutputSchema },
  prompt: `You are a social media expert. Analyze the content from {{{url}}} and generate a list of social media post ideas.

Keep the ideas short, clear, and action-focused. Mix and match the following themes:
- Feature highlights
- Quick how-tos
- Before-and-after demos
- Tool comparisons
- User tips and mini tutorials
- FAQs and myths
- Use-case spotlights for creators, designers, devs, and teams
- Updates and tool count milestones

HTML Content:
{{htmlContent}}

Generate a list of 5-7 compelling social post ideas based on the content. Return them as an array of strings.`,
});

const generateSocialPostIdeasFlow = ai.defineFlow(
  {
    name: 'generateSocialPostIdeasFlow',
    inputSchema: GenerateSocialPostIdeasInputSchema,
    outputSchema: GenerateSocialPostIdeasOutputSchema,
  },
  async (input) => {
    const { output } = await prompt(input);
    return output!;
  }
);
