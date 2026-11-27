// Response shapes for the NestJS backend's public REST endpoints (see the
// "Exact API contract" the integration task was scoped against), plus small
// adapters into the existing `Post`/`EventStatus`-shaped UI types so shared
// components (EventCard, ArticleCard, detail pages) don't need to change.

import type {
  Division,
  EventStatus,
  Post,
  PostStatus,
  PostType,
  Role,
  User,
} from "@/lib/types";

export interface ApiAuthor {
  id: string;
  name: string;
  avatarUrl?: string | null;
}

export interface ApiPostMedia {
  id: string;
  postId: string;
  url: string;
  type: string;
  order: number;
}

export interface ApiEventDetail {
  id: string;
  postId: string;
  startDate: string;
  endDate?: string | null;
  location?: string | null;
}

export interface ApiPost {
  id: string;
  authorId: string;
  type: PostType;
  title: string;
  slug: string;
  content: string;
  status: PostStatus;
  publishedAt: string | null;
  createdAt: string;
  updatedAt: string;
  media: ApiPostMedia[];
  event: ApiEventDetail | null;
  author: ApiAuthor;
}

// GET /events and GET /events/:slug shape — status is computed server-side.
export interface ApiEventListItem {
  id: string;
  postId: string;
  startDate: string;
  endDate: string | null;
  location: string | null;
  post: Omit<ApiPost, "event">;
  status: EventStatus;
}

export function apiPostToPost(p: ApiPost): Post {
  return {
    id: p.id,
    authorId: p.authorId,
    author: {
      id: p.author.id,
      name: p.author.name,
      avatarUrl: p.author.avatarUrl ?? null,
    },
    type: p.type,
    title: p.title,
    slug: p.slug,
    content: p.content,
    status: p.status,
    publishedAt: p.publishedAt,
    media: p.media.map((m) => ({
      ...m,
      type: (["image", "video", "document"] as const).includes(
        m.type as "image" | "video" | "document"
      )
        ? (m.type as "image" | "video" | "document")
        : "image",
    })),
    event: p.event ?? null,
    createdAt: p.createdAt,
    updatedAt: p.updatedAt,
  };
}

// GET /users, GET /users/:id shape.
export interface ApiUser {
  id: string;
  name: string;
  email: string;
  nim: string | null;
  phone: string | null;
  avatarUrl: string | null;
  isActive: boolean;
  divisionId: string | null;
  division: Division | null;
  createdAt: string;
  updatedAt: string;
  userRoles: { userId: string; roleId: string; role: { id: string; name: string; description: string | null } }[];
}

// GET /roles, GET /roles/:id shape.
export interface ApiRole {
  id: string;
  name: string;
  description: string | null;
  rolePermissions: { roleId: string; permissionId: string; permission: { id: string; name: string; description: string | null } }[];
}

export interface ApiPermission {
  id: string;
  name: string;
  description: string | null;
}

export function apiUserToUser(u: ApiUser): User {
  return {
    id: u.id,
    name: u.name,
    email: u.email,
    nim: u.nim,
    phone: u.phone,
    avatarUrl: u.avatarUrl,
    isActive: u.isActive,
    division: u.division?.name ?? null,
    roles: u.userRoles.map((ur) => ur.role.name),
    createdAt: u.createdAt,
  };
}

export function apiRoleToRole(r: ApiRole, memberCount = 0): Role {
  return {
    id: r.id,
    name: r.name,
    description: r.description,
    permissions: r.rolePermissions.map((rp) => rp.permission.name),
    memberCount,
  };
}

export function apiEventItemToPost(
  e: ApiEventListItem
): Post & { event: NonNullable<Post["event"]> } {
  return {
    ...apiPostToPost({ ...e.post, event: null }),
    event: {
      id: e.id,
      postId: e.postId,
      startDate: e.startDate,
      endDate: e.endDate,
      location: e.location,
    },
  };
}
