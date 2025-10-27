"use server";

import { generateKeywordIdeas, GenerateKeywordIdeasOutput } from '@/ai/flows/generate-keyword-ideas';
import { z } from 'zod';

const keywordResearchFormSchema = z.object({
  topic: z.string().min(1, { message: 'Please enter a topic or keyword.' }),
  country: z.string().optional(),
});

export type KeywordResearchFormState = {
  message: string;
  data?: GenerateKeywordIdeasOutput;
  issues?: string[];
};

export async function getKeywordIdeas(
  prevState: KeywordResearchFormState,
  formData: FormData
): Promise<KeywordResearchFormState> {
  const validatedFields = keywordResearchFormSchema.safeParse({
    topic: formData.get('topic'),
    country: formData.get('country'),
  });

  if (!validatedFields.success) {
    return {
      message: 'Error',
      issues: validatedFields.error.flatten().fieldErrors.topic,
    };
  }

  const { topic, country } = validatedFields.data;

  try {
    const keywordIdeas = await generateKeywordIdeas({ topic, country });
    return { message: 'Success', data: keywordIdeas };
  } catch (error) {
    if (error instanceof Error) {
      return { message: `An unexpected error occurred: ${error.message}` };
    }
    return { message: 'An unknown error occurred while trying to generate keyword ideas.' };
  }
}
