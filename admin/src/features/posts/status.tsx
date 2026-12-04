import type { PostStatus } from '../../shared/types';
import { Badge } from '../../shared/ui';

export const STATUS_LABEL: Record<PostStatus, string> = { draft: 'Borrador', published: 'Publicado', archived: 'Archivado' };
const TONE = { draft: 'warn', published: 'ok', archived: 'neutral' } as const;

export const StatusBadge = ({ status }: { status: PostStatus }) => <Badge tone={TONE[status]}>{STATUS_LABEL[status]}</Badge>;
