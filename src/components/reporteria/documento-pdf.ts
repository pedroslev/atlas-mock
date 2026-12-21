// El documento de una interacción descargada (ATLAS-1585): los datos y la conversación en orden.
// Dice siempre de dónde salió, cuándo se exportó y quién lo hizo, en todas las hojas.

import { A4, Pdf, type Medir } from "@/lib/pdf";

export type Linea = {
  hora: string;
  quien: string;
  texto: string;
  /** De qué lado va, como en pantalla. Sin lado, es algo que pasó: una marca, una espera o un aviso. */
  lado?: "cliente" | "agente";
  clase: "voz" | "chat" | "marca" | "espera" | "aviso" | "privado";
  rotulo?: string;
};
export type Documento = {
  titulo: string;
  subtitulo: string;
  id: string;
  secciones: { titulo: string; datos: [string, string][] }[];
  conversacion?: { titulo: string; lineas: Linea[] };
  /** «Exportado desde Atlas» y, aparte, cuándo y por quién. */
  origen: string;
  exportado: string;
  autor: string;
  pagina: (n: number, total: number) => string;
};

const C = { marino: "#0a1128", azul: "#084af3", celeste: "#e6eefe", tinta: "#1e293b", gris: "#64748b", claro: "#f1f5f9", borde: "#e2e8f0", ambar: "#f59e0b", crema: "#fff7ed", blanco: "#ffffff", humo: "#cbd5e1" };
const M = 40;
const ANCHO = A4.ancho - M * 2;
const PIE = A4.alto - 46;

export function armarPdf(d: Documento, medir: Medir, logo?: { jpeg: Uint8Array; ancho: number; alto: number }): Uint8Array {
  const p = new Pdf(medir, logo);
  let y = 0;

  function nuevaHoja() {
    p.pagina();
    if (p.cantidad === 1) {
      p.caja(0, 0, A4.ancho, 112, C.marino);
      p.caja(0, 112, A4.ancho, 4, C.azul);
      // El logo trae aire a los costados: se corre para que quede alineado con el título.
      const w = p.imagenLogo(M - 9, 22, 26);
      p.texto(M + (w ? w - 4 : 0), 40, "Atlas", { tam: 15, negrita: true, color: C.blanco });
      p.texto(A4.ancho - M, 34, d.origen, { tam: 8, color: C.humo, derecha: true });
      p.texto(A4.ancho - M, 46, d.exportado, { tam: 8, color: C.humo, derecha: true });
      p.texto(M, 79, p.renglones(d.titulo, 18, ANCHO, true)[0], { tam: 18, negrita: true, color: C.blanco });
      p.texto(M, 97, d.subtitulo, { tam: 10, color: C.humo });
      y = 142;
    } else {
      p.caja(0, 0, A4.ancho, 30, C.marino);
      p.caja(0, 30, A4.ancho, 2, C.azul);
      p.texto(M, 19, d.titulo, { tam: 9, negrita: true, color: C.blanco });
      p.texto(A4.ancho - M, 19, "Atlas", { tam: 9, negrita: true, color: C.humo, derecha: true });
      y = 54;
    }
  }
  const entra = (alto: number) => {
    if (y + alto > PIE - 10) nuevaHoja();
  };
  function encabezado(titulo: string) {
    p.caja(M, y - 9, 3, 12, C.azul, 1.5);
    p.texto(M + 10, y, titulo, { tam: 12, negrita: true });
    y += 14;
  }

  nuevaHoja();
  for (const s of d.secciones) {
    // Tres columnas, con el nombre del dato arriba.
    const col = (ANCHO - 24) / 3;
    const celdas = s.datos.map(([k, v]) => ({ k, v: p.renglones(v, 10, col - 12) }));
    const filas = Array.from({ length: Math.ceil(celdas.length / 3) }, (_, f) => celdas.slice(f * 3, f * 3 + 3));
    const altos = filas.map((f) => 20 + Math.max(...f.map((c) => c.v.length)) * 12);
    const alto = altos.reduce((a, b) => a + b, 0) + 12;
    entra(alto + 24);
    encabezado(s.titulo);
    p.caja(M, y, ANCHO, alto, C.claro, 8);
    let fy = y + 8;
    filas.forEach((f, i) => {
      f.forEach((c, j) => {
        const x = M + 12 + j * col;
        p.texto(x, fy + 10, c.k, { tam: 8, color: C.gris });
        c.v.forEach((r, q) => p.texto(x, fy + 23 + q * 12, r, { tam: 10 }));
      });
      fy += altos[i];
    });
    y += alto + 26;
  }

  if (d.conversacion) {
    entra(70);
    encabezado(d.conversacion.titulo);
    y += 2;
    for (const l of d.conversacion.lineas) {
      if (!l.lado) {
        const color = { marca: C.tinta, espera: C.ambar }[l.clase as "marca" | "espera"];
        const cabeza = color ? `${l.quien} · ${l.hora}` : "";
        const wCabeza = cabeza ? p.ancho(cabeza, 8, true) + 8 : 0;
        const r = p.renglones(color ? l.texto : `${l.texto} · ${l.hora}`, 9, ANCHO * 0.72 - wCabeza - 30);
        const w = Math.max(...r.map((x) => p.ancho(x, 9))) + wCabeza + (color ? 32 : 20);
        const h = r.length * 12 + 8;
        entra(h + 6);
        const x = M + (ANCHO - w) / 2;
        p.caja(x, y, w, h, color ? C.crema : C.claro, 9);
        if (color) {
          p.caja(x + 10, y + 7, 6, 6, color, 3);
          p.texto(x + 22, y + 13, cabeza, { tam: 8, negrita: true });
        }
        r.forEach((t, q) => p.texto(x + (color ? 22 + wCabeza : 10), y + 13 + q * 12, t, { tam: 9, color: color ? C.tinta : C.gris }));
        y += h + 6;
        continue;
      }
      const max = ANCHO * 0.7 - 20;
      const r = p.renglones(l.texto, 10, max);
      const cola = [l.hora, l.rotulo].filter(Boolean).join(" · ");
      const wNombre = p.ancho(l.quien, 8, true);
      const w = Math.max(wNombre + 6 + p.ancho(cola, 8), ...r.map((x) => p.ancho(x, 10))) + 20;
      const h = 20 + r.length * 13 + 4;
      entra(h + 6);
      const x = l.lado === "cliente" ? M : A4.ancho - M - w;
      p.caja(x, y, w, h, l.clase === "privado" ? C.crema : l.lado === "cliente" ? C.claro : C.celeste, 8);
      p.texto(x + 10, y + 14, l.quien, { tam: 8, negrita: true, color: l.lado === "cliente" ? C.gris : C.azul });
      p.texto(x + 10 + wNombre + 6, y + 14, cola, { tam: 8, color: C.gris });
      r.forEach((t, q) => p.texto(x + 10, y + 28 + q * 13, t, { tam: 10 }));
      y += h + 6;
    }
  }

  // El pie va al final, cuando ya se sabe cuántas hojas son.
  const total = p.cantidad;
  for (let i = 0; i < total; i++) {
    p.caja(M, PIE, ANCHO, 0.75, C.borde, 0, i);
    p.texto(M, PIE + 16, `${d.origen} · ${d.exportado}`, { tam: 8, color: C.gris, pagina: i });
    p.texto(A4.ancho - M, PIE + 16, `${d.id} · ${d.pagina(i + 1, total)}`, { tam: 8, color: C.gris, derecha: true, pagina: i });
  }
  return p.bytes({ titulo: d.titulo, autor: d.autor });
}
