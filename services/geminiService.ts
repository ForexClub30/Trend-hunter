import { GoogleGenAI } from "@google/genai";
import { Creator, TikTokStatus, SearchFilters, RealtimeMetrics } from '../types';

// Initialize Gemini Client
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

/**
 * Helper to clean Markdown JSON blocks from text response
 */
const parseJSON = (text: string) => {
  try {
    const cleaned = text.replace(/```json/g, '').replace(/```/g, '').trim();
    return JSON.parse(cleaned);
  } catch (e) {
    console.error("Failed to parse JSON from AI response:", text);
    throw new Error("Invalid data format received from AI");
  }
};

/**
 * Scans for REAL YouTube creators using Google Search Grounding.
 */
export const scanForCreators = async (filters: SearchFilters): Promise<Creator[]> => {
  const model = "gemini-2.5-flash";

  const prompt = `
    I need to find REAL, EXISTING YouTube creators in the "${filters.query}" niche (Search Type: ${filters.type}).
    
    PERFORM A GOOGLE SEARCH to find exactly ${filters.resultCount} actual YouTube channels that match these criteria:
    - Minimum Subscribers: ${filters.minSubscribers}
    - Minimum Average Views: ${filters.minAvgViews}
    - Visual Style: ${filters.visualStyle || "Any"}
    - Content Type: ${filters.contentType}
    
    For each creator found:
    1. Identify their Channel Name and REAL Handle (e.g. @MrBeast).
    2. Find their actual Subscriber count (approximate).
    3. SEARCH for their TikTok presence. 
       - If you cannot find a verified/active TikTok, mark status as "Missing".
       - If they have a TikTok but repost old clips or have low followers relative to YouTube, mark as "Low Presence".
       - If they are huge on TikTok, mark as "Active".
    
    Calculate an "Opportunity Score" (0-100):
    - 80-100: High YT stats + Missing/Low TikTok.
    - 0-40: Already active on TikTok.

    Return the data as a STRICT JSON ARRAY. Do not include markdown formatting.
    The JSON objects must match this structure:
    {
      "name": "string",
      "handle": "string",
      "subscriberCount": number,
      "averageViews": number,
      "niche": "string",
      "tikTokStatus": "Missing" | "Low Presence" | "Active",
      "tikTokHandle": "string" (or "N/A"),
      "opportunityScore": number,
      "description": "string (max 20 words)",
      "growthProjection": number (0-200),
      "contentType": "Long-form" | "Shorts" | "Live" | "Mixed",
      "visualStyle": "string"
    }
  `;

  try {
    // We use tools: googleSearch to get REAL data, so we cannot use responseSchema.
    // We must rely on the prompt to enforce JSON format.
    const response = await ai.models.generateContent({
      model: model,
      contents: prompt,
      config: {
        tools: [{ googleSearch: {} }],
        // responseMimeType: "application/json" // NOT ALLOWED with tools
      },
    });

    const rawData = parseJSON(response.text || "[]");

    // Augment with IDs and Avatars
    return rawData.map((item: any, index: number) => ({
      ...item,
      id: `creator-${Date.now()}-${index}`,
      // Fallback for avatar since search doesn't always return a clean image URL we can use directly without hotlinking issues
      avatarUrl: `https://ui-avatars.com/api/?name=${encodeURIComponent(item.name)}&background=random&size=200`, 
      tikTokHandle: item.tikTokHandle || 'N/A',
    }));

  } catch (error) {
    console.error("Gemini API Error:", error);
    throw new Error("Failed to scan creators. Please check your API key and try again.");
  }
};

/**
 * Performs a Live Deep Dive using Google Search to get actual up-to-the-minute data.
 */
export const analyzeCreator = async (creator: Creator): Promise<RealtimeMetrics> => {
  const model = "gemini-2.5-flash";
  
  const prompt = `
    Perform a LIVE GOOGLE SEARCH for the YouTube channel "${creator.name}" (${creator.handle}).
    
    I need a real-time analysis of their current performance.
    1. Find their MOST RECENT video uploaded. What is the Title?
    2. Estimate their "View Velocity" (views per hour) based on recent video performance (e.g. if a 2 hour old video has 2k views, that's 1k/hr).
    3. Analyze the general sentiment of recent search results, tweets, or community posts about them.
    4. Identify 3 Trending Topics they are covering RIGHT NOW.
    5. Determine a "Virality Score" (0-100) based on how much they are being discussed in search results.
    
    Return a STRICT JSON object:
    {
       "viewVelocity": "string (e.g. +1.5k/hr)",
       "latestVideoTitle": "string",
       "sentiment": "Positive" | "Neutral" | "Negative" | "Mixed",
       "engagementRate": "string (e.g. High (8.5%))",
       "topicClusters": ["string", "string", "string"],
       "viralityScore": number
    }
  `;

  try {
     const response = await ai.models.generateContent({
      model: model,
      contents: prompt,
      config: {
        tools: [{ googleSearch: {} }],
      }
     });
     
     const data = parseJSON(response.text || "{}");
     
     // Extract grounding metadata to show sources
     const chunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks || [];
     const sources = chunks
        .filter((c: any) => c.web?.uri && c.web?.title)
        .map((c: any) => ({ title: c.web.title, uri: c.web.uri }))
        .slice(0, 3); // Top 3 sources

     return {
       ...data,
       lastUpdated: new Date().toLocaleTimeString(),
       sources: sources
     };
  } catch (error) {
    console.error("Analysis Error:", error);
    throw new Error("Failed to analyze creator.");
  }
}