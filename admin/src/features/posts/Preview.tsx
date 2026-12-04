import { useQuery } from '@tanstack/react-query';
import { api } from '../../shared/api';
import type { Post } from '../../shared/types';
import { QueryState } from '../../shared/ui';
import { mediaUrl, withMediaUrls } from '../../shared/media';
import { sanitize } from './sanitize';

export function Preview({ postId }: { postId: number }) {
  const query = useQuery({ queryKey: ['preview', postId], queryFn: () => api<Post & { body_html: string }>(`/api/posts/${postId}/preview`) });
  return (
    <QueryState query={query}>
      {(data) => (
        <article className="card prose">
          <h2>{data.title}</h2>
          {data.cover_url && <img src={mediaUrl(data.cover_url)} alt="" />}
          <div dangerouslySetInnerHTML={{ __html: withMediaUrls(sanitize(data.body_html)) }} />
        </article>
      )}
    </QueryState>
  );
}
