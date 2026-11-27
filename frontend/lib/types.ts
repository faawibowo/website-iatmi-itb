// Shared frontend types, modeled 1:1 after the Prisma schema in CLAUDE.md
// section 4, so mock data here can be swapped for real API responses later
// with minimal changes.

export type PostType = "EVENT" | "ARTICLE" | "IMAGE";
export type PostStatus = "DRAFT" | "PUBLISHED" | "ARCHIVED";
export type EvaluationStatus = "DRAFT" | "SUBMITTED";

export interface Division {
  id: string;
  name: string;
  description?: string | null;
}

export interface AuthorSummary {
  id: string;
  name: string;
  avatarUrl?: string | null;
  division?: string | null;
}

export interface PostMedia {
  id: string;
  postId: string;
  url: string;
  type: "image" | "video" | "document";
  order: number;
}

export interface EventDetail {
  id: string;
  postId: string;
  startDate: string; // ISO date string
  endDate?: string | null;
  location?: string | null;
}

export interface Post {
  id: string;
  authorId: string;
  author: AuthorSummary;
  type: PostType;
  title: string;
  slug: string;
  content: string;
  excerpt?: string;
  status: PostStatus;
  publishedAt?: string | null;
  media: PostMedia[];
  event?: EventDetail | null;
  createdAt: string;
  updatedAt: string;
}

export type EventStatus = "current" | "upcoming" | "past";

export interface User {
  id: string;
  name: string;
  email: string;
  nim?: string | null;
  phone?: string | null;
  avatarUrl?: string | null;
  isActive: boolean;
  division?: string | null;
  roles: string[];
  createdAt: string;
}

export interface Role {
  id: string;
  name: string;
  description?: string | null;
  permissions: string[];
  memberCount: number;
}

export interface Evaluation {
  id: string;
  memberId: string;
  memberName: string;
  evaluatorId: string;
  evaluatorName: string;
  period: string;
  score?: number | null;
  notes?: string | null;
  status: EvaluationStatus;
  createdAt: string;
}
