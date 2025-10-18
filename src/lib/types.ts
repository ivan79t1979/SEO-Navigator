export type SummaryMetric = {
  title: string;
  value: string;
  change: string;
  changeText: string;
};

export type RankingProgress = {
  month: string;
  rank: number;
};

export type RecentAudit = {
  domain: string;
  date: string;
  score: number;
};

export type KeywordData = {
    keyword: string;
    volume: number;
    cpc: number;
    competition: number;
};

export type CompetitorData = {
    domain: string;
    authority: number;
    keywords: number;
    backlinks: number;
};

export type RankTrackingData = {
    keyword: string;
    position: number;
    change: number;
    url: string;
};
