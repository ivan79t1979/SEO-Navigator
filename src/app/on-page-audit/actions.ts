
"use server";

import { generateOnPageSeoRecommendations, GenerateOnPageSeoRecommendationsOutput } from '@/ai/flows/generate-on-page-seo-recommendations';
import { generateSocialPostIdeas, GenerateSocialPostIdeasOutput } from '@/ai/flows/generate-social-post-ideas';
import { generateSocialPosts, GenerateSocialPostsOutput } from '@/ai/flows/generate-social-posts';
import { z } from 'zod';

const auditFormSchema = z.object({
  url: z.string().min(1, { message: 'Please enter a valid URL or domain.' }),
});

export type AuditFormState = {
  message: string;
  data?: {
    seo: GenerateOnPageSeoRecommendationsOutput;
    social: GenerateSocialPostIdeasOutput;
    url: string;
    htmlContent: string;
  }
  issues?: string[];
};

const generatePostsFormSchema = z.object({
  platform: z.enum(['instagram', 'pinterest', 'youtube', 'email']),
  url: z.string().url(),
  htmlContent: z.string(),
});

export type GeneratePostsFormState = {
    message: string;
    data?: GeneratePostsOutput;
    issues?: string[];
}

export { type GenerateOnPageSeoRecommendationsOutput };


function formatUrl(input: string): string {
    // Check if the input is likely a domain name without a protocol
    if (!/^(https?:\/\/)/i.test(input)) {
        try {
            // Check if it's a valid hostname
            const url = new URL(`https://${input}`);
            if (url.hostname === input) {
                return `https://${input}`;
            }
        } catch (e) {
            // fall through
        }
    }
    return input;
}


export async function auditUrl(
  prevState: AuditFormState,
  formData: FormData
): Promise<AuditFormState> {
  const validatedFields = auditFormSchema.safeParse({
    url: formData.get('url'),
  });

  if (!validatedFields.success) {
    return {
      message: 'Error',
      issues: validatedFields.error.flatten().fieldErrors.url,
    };
  }

  const rawUrl = validatedFields.data.url;
  const url = formatUrl(rawUrl);

  // Zod validation for the formatted URL
  const urlValidation = z.string().url({ message: 'Please enter a valid URL or domain.' }).safeParse(url);
  if(!urlValidation.success) {
    return {
      message: 'Error',
      issues: urlValidation.error.flatten().formErrors,
    }
  }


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

    return { message: 'Success', data: { seo: seoRecommendations, social: socialPostIdeas, url, htmlContent } };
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

export async function generatePostsAction(
  prevState: GeneratePostsFormState,
  formData: FormData
): Promise<GeneratePostsFormState> {
  const validatedFields = generatePostsFormSchema.safeParse({
    platform: formData.get('platform'),
    url: formData.get('url'),
    htmlContent: formData.get('htmlContent'),
  });

  if (!validatedFields.success) {
    return {
      message: 'Error',
      issues: validatedFields.error.flatten().fieldErrors.platform,
    };
  }
  
  const { platform, url, htmlContent } = validatedFields.data;

  try {
    const socialPosts = await generateSocialPosts({ platform, url, htmlContent });
    return { message: 'Success', data: socialPosts };
  } catch (error) {
     if (error instanceof Error) {
        return { message: `An unexpected error occurred: ${error.message}` };
    }
    return { message: 'An unknown error occurred while trying to generate posts.' };
  }
}
