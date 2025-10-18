'use server';

/**
 * @fileOverview An AI agent that audits on-page SEO elements and provides recommendations.
 *
 * - generateOnPageSeoRecommendations - A function that handles the SEO audit and recommendation process.
 * - GenerateOnPageSeoRecommendationsInput - The input type for the generateOnPageSeoRecommendations function.
 * - GenerateOnPageSeoRecommendationsOutput - The return type for the generateOnPageSeoRecommendations function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateOnPageSeoRecommendationsInputSchema = z.object({
  url: z.string().url().describe('The URL of the page to audit.'),
  htmlContent: z.string().describe('The HTML content of the page.'),
});
export type GenerateOnPageSeoRecommendationsInput = z.infer<typeof GenerateOnPageSeoRecommendationsInputSchema>;

const GenerateOnPageSeoRecommendationsOutputSchema = z.object({
  titleTag: z.string().describe('Recommendations for the title tag.'),
  metaDescription: z.string().describe('Recommendations for the meta description.'),
  headings: z.string().describe('Recommendations for the headings (H1-H6).'),
  content: z.string().describe('Recommendations for the overall content.'),
  other: z.string().describe('Any other on-page SEO recommendations.'),
});
export type GenerateOnPageSeoRecommendationsOutput = z.infer<typeof GenerateOnPageSeoRecommendationsOutputSchema>;

export async function generateOnPageSeoRecommendations(
  input: GenerateOnPageSeoRecommendationsInput
): Promise<GenerateOnPageSeoRecommendationsOutput> {
  return generateOnPageSeoRecommendationsFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generateOnPageSeoRecommendationsPrompt',
  input: {schema: GenerateOnPageSeoRecommendationsInputSchema},
  output: {schema: GenerateOnPageSeoRecommendationsOutputSchema},
  prompt: `You are an SEO expert. Analyze the on-page SEO elements of the following HTML content from the URL {{{url}}} and provide recommendations for improvement.

HTML Content:
{{htmlContent}}

Consider the following elements:
- Title tag
- Meta description
- Headings (H1-H6)
- Content

Provide specific and actionable recommendations for each element, focusing on keyword optimization, readability, and relevance. Also provide other on-page SEO recommendations.

Title Tag Recommendations:  
Meta Description Recommendations:  
Heading Recommendations:  
Content Recommendations:  
Other Recommendations: `,
});

const generateOnPageSeoRecommendationsFlow = ai.defineFlow(
  {
    name: 'generateOnPageSeoRecommendationsFlow',
    inputSchema: GenerateOnPageSeoRecommendationsInputSchema,
    outputSchema: GenerateOnPageSeoRecommendationsOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
