import type { ReactNode } from "react";

// Texto de botón que alterna entre dos estados (Copiar/Copiada,
// Sincronizar/En curso) sin cambiar el ancho del botón: los dos textos se
// apilan en la misma celda de una grilla, que toma el ancho del más largo, y
// el inactivo queda `invisible` (ocupa lugar, no se ve ni lo lee el lector
// de pantalla).
export function EtiquetaAlternada({
  activa,
  si,
  no,
}: {
  /** true muestra `si`; false, `no`. */
  activa: boolean;
  si: ReactNode;
  no: ReactNode;
}) {
  return (
    <span className="grid">
      <span className={activa ? "[grid-area:1/1]" : "invisible [grid-area:1/1]"}>{si}</span>
      <span className={activa ? "invisible [grid-area:1/1]" : "[grid-area:1/1]"}>{no}</span>
    </span>
  );
}
