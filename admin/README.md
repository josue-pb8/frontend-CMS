# Panel de administración

React + Vite + TypeScript. Habla solo con la API CMS; ninguna clave de servicio llega al navegador.

## Arrancar en local
Con las tres APIs encendidas (ver [`../PROBAR.md`](../PROBAR.md)) y un usuario creado con `python -m app.cli create-admin`:
```bash
cd admin
npm ci
npm run dev        # http://localhost:5173
```
Si el CMS no está en `http://localhost:8000`, copia `.env.example` a `.env` y cambia `VITE_API_URL`.
El puerto es fijo porque el CMS solo acepta orígenes listados en `CORS_ORIGINS` (si lo cambias, cámbialo allí también).

## Qué se puede hacer

| Pantalla | `editor` | `admin` |
|---|---|---|
| Posts | Crear y editar borradores, vista previa | Además publicar, retirar, archivar, restaurar, eliminar |
| Categorías y tags | Ver y crear | Además renombrar y borrar |
| Portafolio | Solo lectura | Editar, reordenar y publicar |
| Estadísticas y publicaciones | Ver | Ver |
| Usuarios | — | Gestionar |
| Mi cuenta | Cambiar contraseña | Cambiar contraseña |

Los permisos los aplica el CMS; el panel solo oculta lo que no corresponde.

## Seguridad
- El token se guarda en `sessionStorage` (se borra al cerrar la pestaña).
- La vista previa limpia el HTML con DOMPurify antes de mostrarlo.

## Pruebas y build
```bash
npm test
npm run build      # revisa tipos y genera dist/
```

## Publicarlo (Vercel)
Crea un proyecto aparte con *Root Directory* = `admin`, define `VITE_API_URL=https://tu-dominio-del-cms`
y agrega la dirección del panel a `CORS_ORIGINS` en `deploy/.env`. `vercel.json` ya redirige las rutas a `index.html`.

## Estructura
```
src/
  app/        # rutas, menú lateral
  features/   # una carpeta por pantalla
  shared/     # cliente de la API, sesión y piezas de interfaz
  test/
```
