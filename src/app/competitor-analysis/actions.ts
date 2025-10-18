'use server';

import {
  generateCompetitorAnalysis,
  GenerateCompetitorAnalysisOutput,
} from '@/ai/flows/generate-competitor-analysis';
import { z } from 'zod';

const competitorAnalysisFormSchema = z.object({
  domain: z
    .string()
    .min(1, { message: 'Please enter a domain.' })
    .refine((value) => /^[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/.test(value), {
      message: 'Please enter a valid domain name.',
    }),
});

export type CompetitorAnalysisFormState = {
  message: string;
  data?: GenerateCompetitorAnalysisOutput;
  issues?: string[];
};

export async function getCompetitorAnalysis(
  prevState: CompetitorAnalysisFormState,
  formData: FormData
): Promise<CompetitorAnalysisFormState> {
  const validatedFields = competitorAnalysisFormSchema.safeParse({
    domain: formData.get('domain'),
  });

  if (!validatedFields.success) {
    return {
      message: 'Error',
      issues: validatedFields.error.flatten().fieldErrors.domain,
    };
  }

  const { domain } = validatedFields.data;

  try {
    const competitorData = await generateCompetitorAnalysis({ domain });
    return { message: 'Success', data: competitorData };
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
