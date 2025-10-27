'use server';

import {
  generateCompetitorAnalysis,
  GenerateCompetitorAnalysisOutput,
} from '@/ai/flows/generate-competitor-analysis';
import { z } from 'zod';

const competitorAnalysisFormSchema = z.object({
  domain: z
    .string()
    .min(1, { message: 'Please enter a domain or URL.' }),
  country: z.string().optional(),
});

export type CompetitorAnalysisFormState = {
  message: string;
  data?: GenerateCompetitorAnalysisOutput;
  issues?: string[];
  domain?: string;
};

// Helper function to extract domain from a URL or return if it's already a domain
function extractDomain(input: string): string {
  try {
    // Check if the input is a valid URL
    const url = new URL(input.startsWith('http') ? input : `https://${input}`);
    return url.hostname;
  } catch (e) {
    // If it's not a valid URL, assume it's a domain already
    return input;
  }
}

export async function getCompetitorAnalysis(
  prevState: CompetitorAnalysisFormState,
  formData: FormData
): Promise<CompetitorAnalysisFormState> {
  const validatedFields = competitorAnalysisFormSchema.safeParse({
    domain: formData.get('domain'),
    country: formData.get('country'),
  });

  if (!validatedFields.success) {
    return {
      message: 'Error',
      issues: validatedFields.error.flatten().fieldErrors.domain,
    };
  }

  const rawDomain = validatedFields.data.domain;
  const domain = extractDomain(rawDomain);
  
  if (!/^[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/.test(domain)) {
    return {
      message: 'Error',
      issues: ['Please enter a valid domain name or URL.'],
    }
  }


  try {
    const competitorData = await generateCompetitorAnalysis({ domain, country: validatedFields.data.country });
    return { message: 'Success', data: competitorData, domain };
  } catch (error) {
    if (error instanceof Error) {
      return { message: `An unexpected error occurred: ${error.message}` };
    }
    return {
      message:
        'An unknown error occurred while trying to get competitor analysis.',
    };
  }
}
