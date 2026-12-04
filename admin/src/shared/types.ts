export type Role = 'admin' | 'editor';
export interface User { id: number; email: string; role: Role }
export interface Taxonomy { id: number; name: string; slug: string }
export type PostStatus = 'draft' | 'published' | 'archived';
export interface Post {
  id: number; title: string; slug: string; excerpt: string; body_md: string; cover_url: string | null;
  status: PostStatus; published_at: string | null; created_at: string; updated_at: string;
  categories: Taxonomy[]; tags: Taxonomy[];
}
export interface PostList { count: number; page: number; page_size: number; results: Post[] }
export interface PostStats {
  post_id: number; views: number; unique_sessions: number; last_view_at: string | null;
  daily: { date: string; views: number }[];
}
export interface RankingRow { post_id: number; title: string | null; views: number; unique_sessions: number; last_view_at: string | null }
export interface OverviewPost extends RankingRow { categories: string[] }
export interface Overview {
  days: number; views: number; unique_sessions: number; previous_views: number;
  hourly: { hour: string; views: number }[]; posts: OverviewPost[];
  content: { published: number; draft: number; archived: number };
}
export type BuildStatus = 'queued' | 'building' | 'deploying' | 'succeeded' | 'failed';
export interface Build {
  build_id: string; status: BuildStatus; target: 'blog' | 'landing'; trigger: string; posts_rendered: number;
  created_at: string; started_at: string | null; finished_at: string | null; deployment_url: string | null; error: string | null;
}
export interface BuildList { count: number; results: Build[] }
export interface LandingStatus {
  has_unpublished_changes: boolean; changed_at: string | null; published_at: string | null;
  publish_requested_at: string | null; publish_error: string | null;
}
export interface Profile {
  site: { name: string; title: string; description: string; whatsapp: string; github: string; footer: string };
  nav: { label: string; href: string }[];
  hero: {
    greeting: string; title_lines: string[]; tagline: string; description: string;
    cta_label: string; cta_href: string; logo_alt: string; photo_alt: string; photo_url: string;
  };
  sections: Record<'skills' | 'projects' | 'events' | 'credentials', { eyebrow: string; title: string }>;
}
