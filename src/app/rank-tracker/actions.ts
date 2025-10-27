'use server';

import {
  generateRankTracking,
  RankTrackingResult,
} from '@/ai/flows/generate-rank-tracking';
import { z } from 'zod';

export type RankTrackingResultWithChange = RankTrackingResult & {
  change: number | null;
};

const rankTrackingFormSchema = z.object({
  domain: z.string().min(1, { message: 'Please enter a domain.' }),
  keywords: z.string().min(1, { message: 'Please enter at least one keyword.' }),
  previousResults: z.string().optional(),
});

export type RankTrackingFormState = {
  message: string;
  data?: {
    domain: string;
    results: RankTrackingResultWithChange[];
  };
  issues?: string[];
};

function calculateChange(
  current: RankTrackingResult,
  previous: RankTrackingResult[]
): number | null {
  const previousResult = previous.find((p) => p.keyword === current.keyword);

  if (!previousResult) {
    return null; // New keyword, no change
  }

  const currentPos = current.position;
  const previousPos = previousResult.position;

  if (currentPos === null && previousPos === null) return 0; // Both unranked
  if (currentPos === null) return 101; // Dropped out of top 100, big negative change
  if (previousPos === null) return -101; // New to top 100, big positive change

  return previousPos - currentPos; // Lower is better, so previous - current
}

export async function getRankTracking(
  prevState: RankTrackingFormState,
  formData: FormData
): Promise<RankTrackingFormState> {
  const validatedFields = rankTrackingFormSchema.safeParse({
    domain: formData.get('domain'),
    keywords: formData.get('keywords'),
    previousResults: JSON.stringify(prevState.data?.results || []),
  });

  if (!validatedFields.success) {
    return {
      message: 'Error',
      issues:
        validatedFields.error.flatten().fieldErrors.domain ||
        validatedFields.error.flatten().fieldErrors.keywords,
    };
  }

  const { domain, keywords, previousResults } = validatedFields.data;
  const keywordList = keywords.split('\n').filter((k) => k.trim() !== '');
  
  if (keywordList.length === 0) {
      return {
          message: "Error",
          issues: ["Please enter at least one keyword."]
      }
  }

  const previousData: RankTrackingResultWithChange[] = previousResults
    ? JSON.parse(previousResults)
    : [];

  try {
    const rankData = await generateRankTracking({ domain, keywords: keywordList });

    const resultsWithChange: RankTrackingResultWithChange[] =
      rankData.results.map((current) => ({
        ...current,
        change: calculateChange(current, previousData),
      }));

    return {
      message: 'Success',
      data: { domain, results: resultsWithChange },
    };
  } catch (error) {
    if (error instanceof Error) {
      return { message: `An unexpected error occurred: ${error.message}` };
    }
    return {
      message: 'An unknown error occurred while trying to track ranks.',
    };
  }
}
