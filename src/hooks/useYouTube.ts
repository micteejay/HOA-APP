import { useState, useEffect } from 'react';
import { Platform } from 'react-native';
import Constants from 'expo-constants';

// Dynamically resolve backend base URL so it works on emulators and physical devices
const getBackendBase = () => {
  if (Platform.OS === 'web') {
    return 'http://localhost:8000';
  }
  const hostUri = Constants.expoConfig?.hostUri; // e.g. "192.168.1.100:8081"
  if (hostUri) {
    const ip = hostUri.split(':')[0];
    return `http://${ip}:8000`;
  }
  return Platform.OS === 'android' ? 'http://10.0.2.2:8000' : 'http://localhost:8000';
};

const BACKEND_BASE = getBackendBase();

export interface YouTubeVideo {
  videoId: string;
  title: string;
  thumbnail: string;
  publishedAt: string;
  description?: string;
  startedAt?: string;
}

const CHANNEL_ID = 'UCfP6uthYyTTHaQwM_EQwzHQ';
const RSS_FEED_URL = `https://www.youtube.com/feeds/videos.xml?channel_id=${CHANNEL_ID}`;

function decodeHTMLEntities(str: string): string {
  return str
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&apos;/g, "'");
}

function parseRSSFeed(xmlText: string): YouTubeVideo[] {
  const videos: YouTubeVideo[] = [];
  const entryMatches = xmlText.match(/<entry>[\s\S]*?<\/entry>/g) ?? [];
  
  for (const entry of entryMatches) {
    const videoIdMatch = entry.match(/<yt:videoId>([^<]+)<\/yt:videoId>/);
    const titleMatch = entry.match(/<title>([^<]+)<\/title>/);
    const thumbnailMatch = entry.match(/<media:thumbnail[^>]+url="([^"]+)"/);
    const publishedMatch = entry.match(/<published>([^<]+)<\/published>/);
    const descMatch = entry.match(/<media:description>([^<]*)<\/media:description>/);
    
    if (videoIdMatch && titleMatch) {
      const vId = videoIdMatch[1].trim();
      videos.push({
        videoId: vId,
        title: decodeHTMLEntities(titleMatch[1].replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1').trim()),
        thumbnail: thumbnailMatch ? thumbnailMatch[1].trim() : `https://i.ytimg.com/vi/${vId}/hqdefault.jpg`,
        publishedAt: publishedMatch ? publishedMatch[1].trim() : new Date().toISOString(),
        description: descMatch ? decodeHTMLEntities(descMatch[1].replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1').trim()) : '',
      });
    }
  }
  return videos;
}

export function useYouTube() {
  const [liveVideo, setLiveVideo] = useState<YouTubeVideo | null>(null);   // currently live or featured
  const [pastVideos, setPastVideos] = useState<YouTubeVideo[]>([]);      // past live recordings
  const [upcomingVideos, setUpcomingVideos] = useState<YouTubeVideo[]>([]); // upcoming live streams
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const fetchData = async () => {
    setLoading(true);
    try {
      const res = await fetch(RSS_FEED_URL);
      if (!res.ok) {
        throw new Error(`Failed to fetch RSS feed: ${res.status}`);
      }
      const xmlText = await res.text();
      const videos = parseRSSFeed(xmlText);
      
      if (videos.length > 0) {
        // Set the latest video as the featured "Live Session" video
        setLiveVideo(videos[0]);
        // Set the rest as completed past sessions
        setPastVideos(videos.slice(1));
      } else {
        setLiveVideo(null);
        setPastVideos([]);
      }
      setUpcomingVideos([]);
      setError(null);
    } catch (e: any) {
      console.error('Error fetching keyless YouTube feed:', e);
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
    // Re-check every 60 seconds
    const interval = setInterval(fetchData, 60_000);
    return () => clearInterval(interval);
  }, []);

  return { liveVideo, pastVideos, upcomingVideos, loading, error, refetch: fetchData };
}

export interface YouTubeComment {
  id: string;
  authorName: string;
  authorAvatar: string;
  text: string;
  publishedAt: string;
  likeCount: number;
}

export const fetchCommentsForVideo = async (videoId: string): Promise<YouTubeComment[]> => {
  try {
    const res = await fetch(`${BACKEND_BASE}/api/youtube/comments?video_id=${videoId}`);
    if (!res.ok) {
      throw new Error(`Failed to fetch comments: ${res.status}`);
    }
    const data = await res.json();
    return (data.items ?? []).map((item: any) => {
      const topComment = item.snippet?.topLevelComment?.snippet;
      return {
        id: item.id,
        authorName: topComment?.authorDisplayName ?? 'Anonymous',
        authorAvatar: topComment?.authorProfileImageUrl ?? '',
        text: topComment?.textOriginal ?? topComment?.textDisplay ?? '',
        publishedAt: topComment?.publishedAt ?? '',
        likeCount: topComment?.likeCount ?? 0,
      };
    });
  } catch (e) {
    console.error('Error fetching comments:', e);
    return [];
  }
};

export const postCommentForVideo = async (videoId: string, text: string): Promise<boolean> => {
  try {
    const res = await fetch(`${BACKEND_BASE}/api/youtube/comments`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ video_id: videoId, text }),
    });
    return res.ok;
  } catch (e) {
    console.error('Error posting comment:', e);
    return false;
  }
};


