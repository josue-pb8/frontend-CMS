import { useState, type FormEvent } from 'react';
import { api } from '../../shared/api';
import type { Role, User } from '../../shared/types';
import { ErrorNote, Field, Modal } from '../../shared/ui';
import { useAction } from '../../shared/useAction';

export function UserDialog({ user, isSelf, onClose }: { user?: User; isSelf: boolean; onClose: () => void }) {
  const [email, setEmail] = useState(user?.email ?? '');
  const [role, setRole] = useState<Role>(user?.role ?? 'editor');
  const [password, setPassword] = useState('');
  const save = useAction(
    () => api(user ? `/api/users/${user.id}` : '/api/users', { method: user ? 'PATCH' : 'POST', body: { email, role, ...(password && { password }) } }),
    { invalidate: ['users', 'me'], success: 'Guardado', onSuccess: onClose },
  );

  function submit(event: FormEvent) {
    event.preventDefault();
    save.mutate();
  }

  return (
    <Modal title={user ? 'Editar usuario' : 'Añadir usuario'} onClose={onClose}>
      <form className="stack" onSubmit={submit}>
        <Field label="Correo">
          <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required autoComplete="off" />
        </Field>
        <Field label="Rol" hint={isSelf ? 'No puedes cambiar tu propio rol.' : 'Un editor escribe borradores; publicar es de administradores.'}>
          <select value={role} disabled={isSelf} onChange={(e) => setRole(e.target.value as Role)}>
            <option value="editor">Editor</option>
            <option value="admin">Administrador</option>
          </select>
        </Field>
        <Field label={user ? 'Nueva contraseña (opcional)' : 'Contraseña'} hint="Mínimo 8 caracteres.">
          <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required={!user} minLength={8} autoComplete="new-password" />
        </Field>
        <ErrorNote error={save.error} />
        <div className="actions end">
          <button type="button" className="btn" onClick={onClose}>Cancelar</button>
          <button type="submit" className="btn btn-primary" disabled={save.isPending}>Guardar</button>
        </div>
      </form>
    </Modal>
  );
}
