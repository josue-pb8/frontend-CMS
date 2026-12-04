/**
 * Dirección del blog. En local es la vista previa; en Vercel define NEXT_PUBLIC_BLOG_URL
 * en el proyecto del portafolio. Sin ella (en producción) no se muestra el botón.
 */
export const BLOG_URL =
  process.env.NEXT_PUBLIC_BLOG_URL ?? (process.env.NODE_ENV === "development" ? "http://localhost:4321" : "");
