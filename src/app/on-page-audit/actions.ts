"use server";

import { generateOnPageSeoRecommendations, GenerateOnPageSeoRecommendationsOutput } from '@/ai/flows/generate-on-page-seo-recommendations';
import { generateSocialPostIdeas, GenerateSocialPostIdeasOutput } from '@/ai/flows/generate-social-post-ideas';
import { z } from 'zod';

const formSchema = z.object({
  url: z.string().url({ message: 'Please enter a valid URL.' }),
});

export type FormState = {
  message: string;
  data?: {
    seo: GenerateOnPageSeoRecommendationsOutput;
    social: GenerateSocialPostIdeasOutput;
  }
  issues?: string[];
};

export { type GenerateOnPageSeoRecommendationsOutput };

export async function auditUrl(
  prevState: FormState,
  formData: FormData
): Promise<FormState> {
  const validatedFields = formSchema.safeParse({
    url: formData.get('url'),
  });

  if (!validatedFields.success) {
    return {
      message: 'Error',
      issues: validatedFields.error.flatten().fieldErrors.url,
    };
  }

  const { url } = validatedFields.data;

  try {
    const response = await fetch(url, { headers: { 'User-Agent': 'SEO-Navigator-Bot/1.0' } });
    if (!response.ok) {
      return { message: `Error fetching URL: Server responded with status ${response.status}.` };
    }
    const htmlContent = await response.text();

    if (!htmlContent) {
        return { message: "The URL returned empty content. Please check if the page is accessible." };
    }

    const [seoRecommendations, socialPostIdeas] = await Promise.all([
      generateOnPageSeoRecommendations({ url, htmlContent }),
      generateSocialPostIdeas({ url, htmlContent }),
    ]);

    return { message: 'Success', data: { seo: seoRecommendations, social: socialPostIdeas } };
  } catch (error) {
    if (error instanceof Error) {
        if (error.message.includes('fetch failed')) {
            return { message: 'Network error. Please check the URL, ensure it includes http/https, and that it is publicly accessible.' };
        }
        return { message: `An unexpected error occurred: ${error.message}` };
    }
    return { message: 'An unknown error occurred while trying to audit the URL.' };
  }
}
