// Las descargas de un tablero y de un gráfico que no son CSV: Excel e imagen.
// MOCK: se arman en el navegador para poder abrirlas y ver cómo quedan.
// REAL: Excel con los datos de argos-worker; la imagen de un gráfico, con getDataURL de ECharts.

import { zipDe } from "@/lib/zip";

export function bajarBlob(nombre: string, blob: Blob) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = nombre;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

const xml = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const bytes = (s: string) => new TextEncoder().encode(s) as Uint8Array<ArrayBuffer>;
const columna = (n: number) => {
  let s = "";
  for (let x = n + 1; x > 0; x = Math.floor((x - 1) / 26)) s = String.fromCharCode(65 + ((x - 1) % 26)) + s;
  return s;
};

/** Un Excel (.xlsx) con una hoja por gráfico. La primera fila de cada hoja va en negrita. */
export function excelDe(hojas: { nombre: string; filas: (string | number)[][] }[]): Blob {
  // Excel pide nombres de hoja de hasta 31 caracteres, sin []:*?/\ y sin repetir.
  const usados = new Set<string>();
  const nombres = hojas.map((h, i) => {
    let n = h.nombre.replace(/[[\]:*?/\\]/g, " ").trim().slice(0, 31) || `Hoja ${i + 1}`;
    for (let k = 2; usados.has(n.toLowerCase()); k++) n = `${n.slice(0, 27)} (${k})`;
    usados.add(n.toLowerCase());
    return n;
  });
  const hoja = (filas: (string | number)[][]) =>
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><sheetData>${filas
      .map((fila, r) => `<row r="${r + 1}">${fila
        .map((v, c) => {
          const ref = `${columna(c)}${r + 1}`;
          const estilo = r === 0 ? ' s="1"' : "";
          return typeof v === "number" ? `<c r="${ref}"${estilo}><v>${v}</v></c>` : `<c r="${ref}" t="inlineStr"${estilo}><is><t>${xml(v)}</t></is></c>`;
        })
        .join("")}</row>`)
      .join("")}</sheetData></worksheet>`;
  return new Blob([zipDe([
    { nombre: "[Content_Types].xml", contenido: bytes(`<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>${hojas.map((_, i) => `<Override PartName="/xl/worksheets/sheet${i + 1}.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>`).join("")}</Types>`) },
    { nombre: "_rels/.rels", contenido: bytes(`<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>`) },
    { nombre: "xl/workbook.xml", contenido: bytes(`<?xml version="1.0" encoding="UTF-8" standalone="yes"?><workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets>${nombres.map((n, i) => `<sheet name="${xml(n)}" sheetId="${i + 1}" r:id="rId${i + 1}"/>`).join("")}</sheets></workbook>`) },
    { nombre: "xl/_rels/workbook.xml.rels", contenido: bytes(`<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">${hojas.map((_, i) => `<Relationship Id="rId${i + 1}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet${i + 1}.xml"/>`).join("")}<Relationship Id="rId${hojas.length + 1}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>`) },
    { nombre: "xl/styles.xml", contenido: bytes(`<?xml version="1.0" encoding="UTF-8" standalone="yes"?><styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><fonts count="2"><font><sz val="11"/><name val="Calibri"/></font><font><b/><sz val="11"/><name val="Calibri"/></font></fonts><fills count="2"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill></fills><borders count="1"><border/></borders><cellStyleXfs count="1"><xf/></cellStyleXfs><cellXfs count="2"><xf/><xf fontId="1" applyFont="1"/></cellXfs></styleSheet>`) },
    ...hojas.map((h, i) => ({ nombre: `xl/worksheets/sheet${i + 1}.xml`, contenido: bytes(hoja(h.filas)) })),
  ])], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" });
}

/** Una foto (PNG) de una parte de la pantalla, tal como se ve, entera aunque tenga scroll. */
export async function imagenDe(nodo: HTMLElement): Promise<Blob> {
  const doc = nodo.ownerDocument;
  const ancho = Math.ceil(nodo.scrollWidth);
  const alto = Math.ceil(nodo.scrollHeight);
  const estilos = [...doc.styleSheets].flatMap((h) => {
    try {
      return [...h.cssRules].map((r) => r.cssText);
    } catch {
      return [];
    }
  }).join("\n");
  const copia = nodo.cloneNode(true) as HTMLElement;
  // Los menús y botones no van en la foto.
  copia.querySelectorAll("[data-sin-foto]").forEach((x) => x.remove());
  const html = new XMLSerializer().serializeToString(copia);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${ancho}" height="${alto}"><foreignObject width="100%" height="100%"><div xmlns="http://www.w3.org/1999/xhtml" style="width:${ancho}px;background:#fff;font-family:Inter,sans-serif"><style>${xml(estilos)}</style>${html}</div></foreignObject></svg>`;
  const img = new Image();
  img.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
  await img.decode();
  const escala = 2;
  const lienzo = document.createElement("canvas");
  lienzo.width = ancho * escala;
  lienzo.height = alto * escala;
  const ctx = lienzo.getContext("2d")!;
  ctx.fillStyle = "#fff";
  ctx.fillRect(0, 0, lienzo.width, lienzo.height);
  ctx.scale(escala, escala);
  ctx.drawImage(img, 0, 0);
  return new Promise((ok, mal) => lienzo.toBlob((b) => (b ? ok(b) : mal(new Error("sin imagen"))), "image/png"));
}
