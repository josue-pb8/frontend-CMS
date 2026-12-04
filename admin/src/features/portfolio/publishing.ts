import type { LandingStatus } from '../../shared/types';

/** Se pidió publicar, hay cambios sin confirmar y no ha fallado: el Builder está trabajando. */
export const isPublishing = (s: LandingStatus) =>
  s.has_unpublished_changes && !s.publish_error && !!s.publish_requested_at && s.publish_requested_at >= (s.changed_at ?? '');
