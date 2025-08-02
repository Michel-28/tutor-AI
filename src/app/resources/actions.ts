// src/app/resources/actions.ts
'use server';

import { curatedLinks } from '@/lib/curated-links';

// Define types for API responses
export interface Book {
  id: string;
  title: string;
  authors: string[];
  description: string;
  thumbnail?: string;
  previewLink: string;
}

export interface Video {
  id: string;
  title: string;
  channelTitle: string;
  thumbnail?: string;
  url: string;
}

export interface CuratedLink {
  type: 'pdf' | 'link';
  title: string;
  url: string;
  description: string;
  tags: string[];
}

export interface ResourceResult {
  books: Book[];
  videos: Video[];
  links: CuratedLink[];
  quote?: string;
}

const GOOGLE_BOOKS_API_KEY = process.env.GOOGLE_BOOKS_API_KEY;
const YOUTUBE_API_KEY = process.env.YOUTUBE_API_KEY;

// Fetch from Google Books API
async function fetchBooks(query: string): Promise<Book[]> {
  if (!GOOGLE_BOOKS_API_KEY || GOOGLE_BOOKS_API_KEY === 'YOUR_API_KEY_HERE') {
    console.warn("Google Books API key is missing or is a placeholder.");
    return [];
  }
  const url = `https://www.googleapis.com/books/v1/volumes?q=${encodeURIComponent(
    query
  )}&maxResults=8&key=${GOOGLE_BOOKS_API_KEY}`;
  
  try {
    const response = await fetch(url);
    if (!response.ok) throw new Error('Failed to fetch books');
    const data = await response.json();
    return (data.items || []).map((item: any) => ({
      id: item.id,
      title: item.volumeInfo.title,
      authors: item.volumeInfo.authors || [],
      description: item.volumeInfo.description,
      thumbnail: item.volumeInfo.imageLinks?.thumbnail,
      previewLink: item.volumeInfo.previewLink || `https://books.google.com/books?id=${item.id}`,
    }));
  } catch (error) {
    console.error("Google Books API Error:", error);
    return [];
  }
}

// Fetch from YouTube API
async function fetchVideos(query: string): Promise<Video[]> {
   if (!YOUTUBE_API_KEY || YOUTUBE_API_KEY === 'YOUR_API_KEY_HERE') {
    console.warn("YouTube API key is missing or is a placeholder.");
    return [];
  }
  const url = `https://www.googleapis.com/youtube/v3/search?part=snippet&q=${encodeURIComponent(
    query
  )}&type=video&maxResults=8&key=${YOUTUBE_API_KEY}`;

  try {
    const response = await fetch(url);
    if (!response.ok) throw new Error('Failed to fetch videos');
    const data = await response.json();
    return (data.items || []).map((item: any) => ({
      id: item.id.videoId,
      title: item.snippet.title,
      channelTitle: item.snippet.channelTitle,
      thumbnail: item.snippet.thumbnails?.high?.url,
      url: `https://www.youtube.com/watch?v=${item.id.videoId}`,
    }));
  } catch (error) {
    console.error("YouTube API Error:", error);
    return [];
  }
}

// Fetch from Quotable API
async function fetchQuote(): Promise<string | undefined> {
    try {
        const response = await fetch('https://api.quotable.io/random?tags=technology|inspirational');
        if (!response.ok) return undefined;
        const data = await response.json();
        return data.content;
    } catch (error) {
        console.error("Quotable API Error:", error);
        return undefined;
    }
}


// Filter curated links
function getCuratedLinks(query: string): CuratedLink[] {
  const lowerCaseQuery = query.toLowerCase();
  return curatedLinks.filter(link => 
    link.tags.some(tag => tag.toLowerCase().includes(lowerCaseQuery))
  );
}

// Main server action
export async function fetchResources(query: string): Promise<ResourceResult> {
  // Use Promise.allSettled to fetch all resources in parallel and handle failures gracefully
  const [booksResult, videosResult, linksResult, quoteResult] = await Promise.allSettled([
    fetchBooks(query),
    fetchVideos(query),
    Promise.resolve(getCuratedLinks(query)), // Already sync, wrap in promise for consistency
    fetchQuote(),
  ]);

  const books = booksResult.status === 'fulfilled' ? booksResult.value : [];
  const videos = videosResult.status === 'fulfilled' ? videosResult.value : [];
  const links = linksResult.status === 'fulfilled' ? linksResult.value : [];
  const quote = quoteResult.status === 'fulfilled' ? quoteResult.value : undefined;

  return { books, videos, links, quote };
}
