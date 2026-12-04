import { useState, type FormEvent } from 'react';
import { useAuth } from '../../shared/auth';
import { AUTHOR } from '../../shared/identity';
import { ErrorNote, Field } from '../../shared/ui';

export function LoginPage() {
  const { login } = useAuth();
  const [error, setError] = useState<Error | null>(null);
  const [busy, setBusy] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setBusy(true);
    setError(null);
    try {
      await login(String(form.get('email')), String(form.get('password')));
    } catch (e) {
      setError(e as Error);
      setBusy(false);
    }
  }

  return (
    <main className="login">
      <form className="card stack" onSubmit={submit}>
        <img src="/monograma.svg" alt="" width={48} height={48} />
        <div>
          <p className="eyebrow">{AUTHOR}</p>
          <h1>Entrar al panel</h1>
        </div>
        <Field label="Correo">
          <input name="email" type="email" autoComplete="username" required />
        </Field>
        <Field label="Contraseña">
          <input name="password" type="password" autoComplete="current-password" required />
        </Field>
        <ErrorNote error={error} />
        <button type="submit" className="btn btn-primary" disabled={busy}>{busy ? 'Entrando…' : 'Entrar'}</button>
      </form>
    </main>
  );
}
