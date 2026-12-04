import { useState } from 'react';
import { NavLink, Outlet } from 'react-router';
import { useAuth } from '../shared/auth';
import { AUTHOR } from '../shared/identity';
import { ErrorNote } from '../shared/ui';

const LINKS = [
  { to: '/', label: 'Publicaciones' },
  { to: '/catalogos', label: 'Categorías y tags' },
  { to: '/portafolio', label: 'Portafolio' },
  { to: '/carrera', label: 'Carrera' },
  { to: '/estadisticas', label: 'Estadísticas' },
  { to: '/despliegues', label: 'Despliegues' },
  { to: '/usuarios', label: 'Usuarios', adminOnly: true },
  { to: '/cuenta', label: 'Mi cuenta' },
];

export function Layout() {
  const { user, isAdmin, error, logout } = useAuth();
  const [open, setOpen] = useState(false);

  if (!user) {
    return (
      <div className="empty">
        {error ? <ErrorNote error={error} /> : <p role="status">Cargando…</p>}
        {error && <button type="button" className="btn" onClick={logout}>Volver a entrar</button>}
      </div>
    );
  }

  return (
    <div className="shell">
      <a className="skip" href="#contenido">Saltar al contenido</a>
      <aside className="sidebar">
        <div className="brand">
          <img src="/monograma.svg" alt="" width={36} height={36} />
          <span className="brand-name">
            {AUTHOR}
            <small>Panel</small>
          </span>
          <button type="button" className="btn menu-toggle" aria-expanded={open} aria-controls="menu" onClick={() => setOpen(!open)}>
            Menú
          </button>
        </div>
        <nav id="menu" aria-label="Principal" className={open ? 'open' : undefined}>
          {LINKS.filter((link) => isAdmin || !link.adminOnly).map((link) => (
            <NavLink key={link.to} to={link.to} end={link.to === '/'} onClick={() => setOpen(false)}>
              {link.label}
            </NavLink>
          ))}
          <div className="session">
            <span title={user.email}>{user.email}</span>
            <small>{isAdmin ? 'Administrador' : 'Editor'}</small>
            <button type="button" className="btn" onClick={logout}>Cerrar sesión</button>
          </div>
        </nav>
      </aside>
      <main id="contenido">
        <Outlet />
      </main>
    </div>
  );
}
