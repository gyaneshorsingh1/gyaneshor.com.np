export type PostCategory = "development" | "youth-voice" | "tutorials" | "essays";
export type PostFormat = "article" | "video" | "reel" | "guide";
export type PostLanguage = "en" | "ne" | "bilingual";

export interface PostMeta {
  slug: string;
  title: string;
  date: string;
  updatedAt?: string;
  category: PostCategory;
  format: PostFormat;
  language: PostLanguage;
  excerpt: string;
  coverImage?: string;
  videoUrl?: string;
  tags: string[];
  featured: boolean;
  draft: boolean;
  author: string;
  readingTimeText: string;
  readingTimeMinutes: number;
}

export interface TocItem {
  id: string;
  text: string;
  level: 2 | 3;
}

export interface Post extends PostMeta {
  content: string;
  html: string;
  toc: TocItem[];
}

export interface ProjectItem {
  id: string;
  title: string;
  tagline: string;
  description: string;
  url: string;
  repoUrl?: string;
  image?: string;
  stack: string[];
  year: string;
  category: string;
  accent: "cobalt" | "vermilion" | "slate";
}
