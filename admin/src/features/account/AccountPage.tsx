import { useState, type FormEvent } from 'react';
import { api } from '../../shared/api';
import { useAuth } from '../../shared/auth';
import { ErrorNote, Field, PageHeader } from '../../shared/ui';
import { useAction } from '../../shared/useAction';

export function AccountPage() {
  const { user } = useAuth();
  const [current, setCurrent] = useState('');
  const [next, setNext] = useState('');
  const save = useAction(
    () => api('/api/users/me/password', { method: 'POST', body: { current_password: current, new_password: next } }),
    { success: 'Contraseña cambiada', onSuccess: () => { setCurrent(''); setNext(''); } },
  );

  function submit(event: FormEvent) {
    event.preventDefault();
    save.mutate();
  }

  return (
    <>
      <PageHeader eyebrow={user?.email ?? ''} title="Mi cuenta" />
      <form className="card stack narrow" onSubmit={submit}>
        <h2>Cambiar contraseña</h2>
        <Field label="Contraseña actual">
          <input type="password" value={current} onChange={(e) => setCurrent(e.target.value)} required autoComplete="current-password" />
        </Field>
        <Field label="Contraseña nueva" hint="Mínimo 8 caracteres.">
          <input type="password" value={next} onChange={(e) => setNext(e.target.value)} required minLength={8} autoComplete="new-password" />
        </Field>
        <ErrorNote error={save.error} />
        <button type="submit" className="btn btn-primary start" disabled={save.isPending}>Cambiar contraseña</button>
      </form>
    </>
  );
}
