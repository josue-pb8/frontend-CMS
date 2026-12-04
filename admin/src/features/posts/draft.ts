import type { Post } from '../../shared/types';

export interface Draft {
  title: string; slug: string; excerpt: string; cover_url: string; body_md: string;
  category_ids: number[]; tag_ids: number[];
}

export const toDraft = (post?: Post): Draft => ({
  title: post?.title ?? '',
  slug: post?.slug ?? '',
  excerpt: post?.excerpt ?? '',
  cover_url: post?.cover_url ?? '',
  body_md: post?.body_md ?? '',
  category_ids: post?.categories.map((c) => c.id) ?? [],
  tag_ids: post?.tags.map((t) => t.id) ?? [],
});

/** Lo que espera la API: slug vacío = que lo genere; portada vacía = sin portada. */
export const toPayload = (draft: Draft) => ({
  ...draft,
  slug: draft.slug.trim() || null,
  cover_url: draft.cover_url.trim() || null,
});

export const isSameDraft = (a: Draft, b: Draft) => JSON.stringify(a) === JSON.stringify(b);
