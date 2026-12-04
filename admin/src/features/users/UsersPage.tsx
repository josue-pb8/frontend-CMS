import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { api } from '../../shared/api';
import { useAuth } from '../../shared/auth';
import type { User } from '../../shared/types';
import { Badge, ConfirmButton, PageHeader, QueryState } from '../../shared/ui';
import { useAction } from '../../shared/useAction';
import { UserDialog } from './UserDialog';

export function UsersPage() {
  const { isAdmin, user: me } = useAuth();
  const query = useQuery({ queryKey: ['users'], queryFn: () => api<User[]>('/api/users'), enabled: isAdmin });
  const [editing, setEditing] = useState<User | 'new' | null>(null);
  const remove = useAction((id: number) => api(`/api/users/${id}`, { method: 'DELETE' }), { invalidate: ['users'], success: 'Usuario eliminado' });

  if (!isAdmin) return <p className="empty">Esta sección es solo para administradores.</p>;
  return (
    <>
      <PageHeader eyebrow="Acceso" title="Usuarios">
        <button type="button" className="btn btn-primary" onClick={() => setEditing('new')}>Añadir usuario</button>
      </PageHeader>
      <QueryState query={query}>
        {(users) => (
          <ul className="list">
            {users.map((user) => (
              <li key={user.id} className="row">
                <span className="grow row-title">{user.email}{user.id === me?.id && ' (tú)'}</span>
                <Badge tone={user.role === 'admin' ? 'ok' : 'neutral'}>{user.role === 'admin' ? 'Administrador' : 'Editor'}</Badge>
                <div className="actions">
                  <button type="button" className="btn" onClick={() => setEditing(user)}>Editar</button>
                  <ConfirmButton label="Eliminar" question={`¿Eliminar a ${user.email}? Sus publicaciones se conservan.`} disabled={user.id === me?.id} onConfirm={() => remove.mutate(user.id)} />
                </div>
              </li>
            ))}
          </ul>
        )}
      </QueryState>
      {editing && <UserDialog user={editing === 'new' ? undefined : editing} isSelf={editing !== 'new' && editing.id === me?.id} onClose={() => setEditing(null)} />}
    </>
  );
}
