'use server';

import { config } from 'dotenv';
config();

import { defineFlow, genkit } from 'genkit';
import '@/ai/flows/generate-on-page-seo-recommendations.ts';
import '@/ai/flows/generate-social-post-ideas.ts';
import '@/ai/flows/generate-social-posts.ts';
import '@/ai/flows/generate-keyword-ideas.ts';
import '@/ai/flows/generate-competitor-analysis.ts';
import '@/ai/flows/generate-rank-tracking.ts';

// This is a dummy flow that is not used in the app, but is required to
// ensure that the Genkit development UI is properly configured.
defineFlow({ name: 'dummyFlow' }, async () => {});
