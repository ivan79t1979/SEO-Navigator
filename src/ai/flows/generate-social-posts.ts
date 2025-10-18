'use server';
/**
 * @fileOverview An AI agent that generates a batch of social media posts for a specific platform.
 *
 * - generateSocialPosts - Generates 30 posts for a given platform.
 * - GenerateSocialPostsInput - The input type for the function.
 * - GenerateSocialPostsOutput - The return type for the function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const GenerateSocialPostsInputSchema = z.object({
  platform: z.enum(['instagram', 'pinterest', 'youtube', 'email']).describe('The social media platform.'),
  url: z.string().url().describe('The URL of the page to generate ideas from.'),
  htmlContent: z.string().describe('The HTML content of the page.'),
});
export type GenerateSocialPostsInput = z.infer<typeof GenerateSocialPostsInputSchema>;

const GenerateSocialPostsOutputSchema = z.object({
  posts: z.array(z.string()).describe('A list of 30 generated social media posts.'),
});
export type GenerateSocialPostsOutput = z.infer<typeof GenerateSocialPostsOutputSchema>;

export async function generateSocialPosts(
  input: GenerateSocialPostsInput
): Promise<GenerateSocialPostsOutput> {
  return generateSocialPostsFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generateSocialPostsPrompt',
  input: { schema: GenerateSocialPostsInputSchema },
  output: { schema: GenerateSocialPostsOutputSchema },
  prompt: `You are a social media expert for the platform: {{{platform}}}.
Analyze the content from {{{url}}} and generate 30 social media posts.

Keep the posts short, clear, and action-focused. Tailor each post to the specific platform.

For Instagram, focus on visually appealing descriptions, questions to drive engagement, and relevant hashtags.
For Pinterest, create compelling pin descriptions that are keyword-rich and encourage clicks.
For YouTube, generate engaging video scripts for YouTube Shorts, including visual cues and a call to action.
For Email, generate a compelling subject line and a short, engaging email body that can be used in a newsletter.

Mix and match the following themes:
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

Generate 30 posts and return them as an array of strings.`,
});

const generateSocialPostsFlow = ai.defineFlow(
  {
    name: 'generateSocialPostsFlow',
    inputSchema: GenerateSocialPostsInputSchema,
    outputSchema: GenerateSocialPostsOutputSchema,
  },
  async (input) => {
    const { output } = await prompt(input);
    return output!;
  }
);
