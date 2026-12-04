import type { NextConfig } from "next";

// Imágenes remotas: las rutas locales (/img/...) siempre funcionan. Si en el CMS usas una URL https://…,
// agrega su dominio en la variable de entorno IMAGE_HOSTS (varios separados por coma), p. ej. IMAGE_HOSTS=cdn.midominio.com
// (en Vercel: Project → Settings → Environment Variables). Evita permitir "**": cualquiera podría usar tu optimizador de imágenes.
const imageHosts = (process.env.IMAGE_HOSTS ?? "").split(",").map((h) => h.trim()).filter(Boolean);

// NEXT_OUTPUT=export: genera archivos estáticos para servirlos sin Vercel (deploy/docker-compose.selfhost.yml)
const isExport = process.env.NEXT_OUTPUT === "export";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  output: isExport ? "export" : undefined,
  images: {
    unoptimized: isExport,
    remotePatterns: imageHosts.map((hostname) => ({ protocol: "https" as const, hostname })),
  },
  // Permite abrir `npm run dev` desde otra IP de tu red (p. ej. http://192.168.56.1:3000).
  // Sin esto, Next bloquea los scripts de desarrollo y la página no se "activa".
  allowedDevOrigins: ["192.168.56.1", "192.168.*.*", "10.*.*.*", "172.16.*.*", "*.local"],
};

export default nextConfig;
