'use server';

import { config } from 'dotenv';
config();

import '@/ai/flows/generate-on-page-seo-recommendations.ts';
import '@/ai/flows/generate-social-post-ideas.ts';
import '@/ai/flows/generate-social-posts.ts';
import '@/ai/flows/generate-keyword-ideas.ts';
import '@/ai/flows/generate-competitor-analysis.ts';
