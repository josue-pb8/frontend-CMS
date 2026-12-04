import { useQuery } from '@tanstack/react-query';
import { useParams } from 'react-router';
import { api } from '../../shared/api';
import type { Post, Taxonomy } from '../../shared/types';
import { QueryState } from '../../shared/ui';
import { PostForm } from './PostForm';

/** Carga lo necesario y monta el formulario una sola vez por post, siempre con datos recién leídos (no los de la caché). */
export function PostEditorPage() {
  const { id } = useParams();
  const post = useQuery({ queryKey: ['post', id], queryFn: () => api<Post>(`/api/posts/${id}`), enabled: !!id, refetchOnMount: 'always' });
  const categories = useQuery({ queryKey: ['categories'], queryFn: () => api<Taxonomy[]>('/api/categories') });
  const tags = useQuery({ queryKey: ['tags'], queryFn: () => api<Taxonomy[]>('/api/tags') });

  return (
    <QueryState query={categories}>
      {(allCategories) => (
        <QueryState query={tags}>
          {(allTags) =>
            id ? (
              <QueryState query={{ ...post, data: post.isFetchedAfterMount ? post.data : undefined }}>
                {(data) => <PostForm key={data.id} post={data} categories={allCategories} tags={allTags} />}
              </QueryState>
            ) : (
              <PostForm key="nuevo" categories={allCategories} tags={allTags} />
            )
          }
        </QueryState>
      )}
    </QueryState>
  );
}
