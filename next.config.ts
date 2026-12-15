import path from "node:path";
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Permite acceder al dev server desde otras máquinas de la LAN.
  allowedDevOrigins: ["192.168.1.96"],
  // Evita que Turbopack infiera la raíz del workspace hacia arriba (hay otro
  // package-lock.json suelto en la raíz del repo de documentación).
  turbopack: {
    root: path.join(__dirname),
  },
  // Turbopack guarda por defecto una caché de desarrollo en disco
  // (.next/dev/cache) que crece con cada edición sin límite y se carga entera
  // al arrancar: llegó a 80 GB en disco y 9 GB de memoria. Sin ella, la
  // primera pantalla tarda unos 2 s más al arrancar. El límite de memoria hace
  // que Turbopack libere lo compilado que no se usa en sesiones largas.
  experimental: {
    turbopackFileSystemCacheForDev: false,
    turbopackMemoryLimit: 1024 * 1024 * 1024,
  },
  // El indicador de Next (solo dev, nunca en producción) por defecto va
  // abajo a la izquierda — justo donde el pad tiene "Mi turno"/"Historial"
  // en el menú lateral, y los tapaba.
  devIndicators: {
    position: "bottom-right",
  },
};

export default nextConfig;
