export enum TikTokStatus {
  MISSING = 'Missing',
  LOW_PRESENCE = 'Low Presence',
  ACTIVE = 'Active',
}

export interface RealtimeMetrics {
  viewVelocity: string; // e.g., "+450 views/hr"
  latestVideoTitle: string;
  sentiment: 'Positive' | 'Neutral' | 'Negative' | 'Mixed';
  engagementRate: string; // e.g., "High (8.5%)"
  lastUpdated: string;
  topicClusters: string[]; // List of current trending topics for this channel
  viralityScore: number; // 0-100 score indicating current momentum
  sources?: { title: string; uri: string }[]; // Links to source data (YouTube, SocialBlade, etc.)
}

export interface Creator {
  id: string;
  name: string;
  handle: string;
  avatarUrl: string; // Using placeholder or generated URL
  subscriberCount: number;
  averageViews: number;
  niche: string;
  tikTokStatus: TikTokStatus;
  tikTokHandle?: string;
  opportunityScore: number; // 0-100
  description: string; // AI generated summary
  growthProjection: number; // Percentage
  contentType: 'Long-form' | 'Shorts' | 'Live' | 'Mixed';
  visualStyle: string; // e.g., "Face Cam", "Voiceover"
  realtimeMetrics?: RealtimeMetrics;
}

export interface SearchFilters {
  query: string;
  type: 'keyword' | 'hashtag';
  minSubscribers: number;
  minAvgViews: number;
  resultCount: number;
  visualStyle: string;
  contentType: 'All' | 'Long-form' | 'Shorts' | 'Live';
}

export interface ChartData {
  name: string;
  value: number;
  fill?: string;
}