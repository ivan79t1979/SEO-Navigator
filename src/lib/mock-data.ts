import type { SummaryMetric, RankingProgress, RecentAudit, KeywordData, CompetitorData, RankTrackingData } from './types';

export const summaryMetrics: SummaryMetric[] = [
  {
    title: 'Keywords Tracked',
    value: '1,250',
    change: '+20.1%',
    changeText: 'from last month',
  },
  {
    title: 'Avg. Position',
    value: '12',
    change: '+1.2',
    changeText: 'from last month',
  },
  {
    title: 'Top Competitor',
    value: 'competitor.com',
    change: '+2',
    changeText: 'shared keywords',
  },
  {
    title: 'Audit Score',
    value: '88',
    change: '+5',
    changeText: 'since last audit',
  },
];

export const rankingProgress: RankingProgress[] = [
  { month: 'Jan', rank: 28 },
  { month: 'Feb', rank: 25 },
  { month: 'Mar', rank: 22 },
  { month: 'Apr', rank: 18 },
  { month: 'May', rank: 15 },
  { month: 'Jun', rank: 12 },
];

export const recentAudits: RecentAudit[] = [
  { domain: 'yourbrand.com', date: '2024-06-01', score: 88 },
  { domain: 'blog.yourbrand.com', date: '2024-05-28', score: 92 },
  { domain: 'landingpage.com', date: '2024-05-15', score: 76 },
];

export const keywordResearchData: KeywordData[] = [
    { keyword: "ai seo tools", volume: 12100, cpc: 15.45, competition: 0.89 },
    { keyword: "nextjs seo best practices", volume: 8100, cpc: 12.30, competition: 0.76 },
    { keyword: "genai for marketing", volume: 5400, cpc: 18.90, competition: 0.92 },
    { keyword: "automated content creation", volume: 3600, cpc: 22.10, competition: 0.85 },
    { keyword: "serp analysis tool free", volume: 2900, cpc: 8.50, competition: 0.65 },
];

export const competitorAnalysisData: CompetitorData[] = [
    { domain: "moz.com", authority: 92, keywords: 1200000, backlinks: 45000000 },
    { domain: "semrush.com", authority: 94, keywords: 2500000, backlinks: 67000000 },
    { domain: "ahrefs.com", authority: 93, keywords: 1800000, backlinks: 58000000 },
    { domain: "searchenginejournal.com", authority: 91, keywords: 800000, backlinks: 32000000 },
];

export const rankTrackingData: RankTrackingData[] = [
    { keyword: "ai seo tools", position: 5, change: 2, url: "/blog/ai-seo-tools" },
    { keyword: "nextjs seo", position: 3, change: 0, url: "/docs/nextjs-seo" },
    { keyword: "what is serp", position: 1, change: 0, url: "/guides/what-is-serp" },
    { keyword: "keyword research guide", position: 8, change: -1, url: "/guides/keyword-research" },
    { keyword: "on-page seo checklist", position: 12, change: 3, url: "/resources/seo-checklist" },
];
