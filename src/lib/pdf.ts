// Un PDF chico, sin librerías, para que la descarga del mock se vea como la de verdad (ATLAS-1585).
// MOCK: lo arma el navegador. REAL: lo arma el servidor.
// Coordenadas en puntos, desde arriba a la izquierda de una hoja A4.

export const A4 = { ancho: 595, alto: 842 };
type Color = string;
export type Medir = (texto: string, tam: number, negrita: boolean) => number;

// Fuera de Latin-1, lo que la tipografía del PDF tiene en otro lugar.
const ESPECIALES: Record<string, number> = { "€": 0x80, "…": 0x85, "‘": 0x91, "’": 0x92, "“": 0x93, "”": 0x94, "•": 0x95, "–": 0x96, "—": 0x97 };
const codificar = (x: string) =>
  [...x]
    .map((c) => {
      const n = ESPECIALES[c] ?? c.charCodeAt(0);
      if (c.length > 1 || n > 255) return "?";
      return n < 32 ? " " : n > 126 || "()\\".includes(c) ? `\\${n.toString(8).padStart(3, "0")}` : c;
    })
    .join("");
const rgb = (c: Color) => [1, 3, 5].map((i) => (parseInt(c.slice(i, i + 2), 16) / 255).toFixed(3)).join(" ");
const n = (v: number) => v.toFixed(2);

export class Pdf {
  private paginas: string[][] = [];
  constructor(private medir: Medir, private logo?: { jpeg: Uint8Array; ancho: number; alto: number }) {}

  get cantidad() {
    return this.paginas.length;
  }
  pagina() {
    this.paginas.push([]);
  }
  private poner(x: string, pagina = this.paginas.length - 1) {
    this.paginas[pagina].push(x);
  }
  ancho(texto: string, tam: number, negrita = false) {
    return this.medir(texto, tam, negrita);
  }
  /** Parte un texto en renglones que entren en un ancho. */
  renglones(texto: string, tam: number, ancho: number, negrita = false): string[] {
    const r: string[] = [];
    for (const parrafo of texto.split("\n")) {
      let actual = "";
      for (const palabra of parrafo.split(" ")) {
        const prueba = actual ? `${actual} ${palabra}` : palabra;
        if (this.ancho(prueba, tam, negrita) <= ancho) {
          actual = prueba;
          continue;
        }
        if (actual) r.push(actual);
        actual = palabra;
        // Una palabra más ancha que el renglón (un link) se corta.
        while (this.ancho(actual, tam, negrita) > ancho) {
          let k = actual.length - 1;
          while (k > 1 && this.ancho(actual.slice(0, k), tam, negrita) > ancho) k--;
          r.push(actual.slice(0, k));
          actual = actual.slice(k);
        }
      }
      r.push(actual);
    }
    return r;
  }
  /** `y` es la línea de base. */
  texto(x: number, y: number, texto: string, { tam = 10, negrita = false, color = "#1e293b", derecha = false, pagina }: { tam?: number; negrita?: boolean; color?: Color; derecha?: boolean; pagina?: number } = {}) {
    const desde = derecha ? x - this.ancho(texto, tam, negrita) : x;
    this.poner(`BT /${negrita ? "F2" : "F1"} ${tam} Tf ${rgb(color)} rg ${n(desde)} ${n(A4.alto - y)} Td (${codificar(texto)}) Tj ET`, pagina);
  }
  caja(x: number, y: number, w: number, h: number, color: Color, radio = 0, pagina?: number) {
    const b = A4.alto - y - h;
    if (radio === 0) return this.poner(`${rgb(color)} rg ${n(x)} ${n(b)} ${n(w)} ${n(h)} re f`, pagina);
    const r = Math.min(radio, w / 2, h / 2);
    const k = r * 0.5523;
    const [x2, y2] = [x + w, b + h];
    const c = (...v: number[]) => `${v.map(n).join(" ")} c`;
    this.poner(
      [
        `${rgb(color)} rg ${n(x + r)} ${n(b)} m ${n(x2 - r)} ${n(b)} l`, c(x2 - r + k, b, x2, b + r - k, x2, b + r),
        `${n(x2)} ${n(y2 - r)} l`, c(x2, y2 - r + k, x2 - r + k, y2, x2 - r, y2),
        `${n(x + r)} ${n(y2)} l`, c(x + r - k, y2, x, y2 - r + k, x, y2 - r),
        `${n(x)} ${n(b + r)} l`, c(x, b + r - k, x + r - k, b, x + r, b), "f",
      ].join(" "),
      pagina
    );
  }
  imagenLogo(x: number, y: number, alto: number) {
    if (!this.logo) return 0;
    const w = (alto * this.logo.ancho) / this.logo.alto;
    this.poner(`q ${n(w)} 0 0 ${n(alto)} ${n(x)} ${n(A4.alto - y - alto)} cm /Logo Do Q`);
    return w;
  }

  bytes(info: { titulo: string; autor: string }): Uint8Array {
    const enc = new TextEncoder();
    const trozos: Uint8Array[] = [];
    let largo = 0;
    const sumar = (x: string | Uint8Array) => {
      const b = typeof x === "string" ? enc.encode(x) : x;
      trozos.push(b);
      largo += b.length;
    };
    const desde: number[] = [];
    const objeto = (id: number, cuerpo: string, datos?: Uint8Array) => {
      desde[id] = largo;
      sumar(`${id} 0 obj\n${cuerpo}\n`);
      if (datos) {
        sumar("stream\n");
        sumar(datos);
        sumar("\nendstream\n");
      }
      sumar("endobj\n");
    };
    sumar("%PDF-1.4\n");
    const primera = 7;
    objeto(1, "<< /Type /Catalog /Pages 2 0 R /Lang (es) >>");
    objeto(2, `<< /Type /Pages /Count ${this.paginas.length} /Kids [${this.paginas.map((_, i) => `${primera + i * 2} 0 R`).join(" ")}] >>`);
    objeto(3, "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>");
    objeto(4, "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>");
    objeto(5, `<< /Title (${codificar(info.titulo)}) /Author (${codificar(info.autor)}) /Creator (Atlas) /Producer (Atlas) >>`);
    if (this.logo) objeto(6, `<< /Type /XObject /Subtype /Image /Width ${this.logo.ancho} /Height ${this.logo.alto} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${this.logo.jpeg.length} >>`, this.logo.jpeg);
    else objeto(6, "<< >>");
    this.paginas.forEach((p, i) => {
      const id = primera + i * 2;
      const contenido = enc.encode(p.join("\n"));
      objeto(id, `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${A4.ancho} ${A4.alto}] /Resources << /Font << /F1 3 0 R /F2 4 0 R >>${this.logo ? " /XObject << /Logo 6 0 R >>" : ""} >> /Contents ${id + 1} 0 R >>`);
      objeto(id + 1, `<< /Length ${contenido.length} >>`, contenido);
    });
    const tabla = largo;
    sumar(`xref\n0 ${desde.length}\n0000000000 65535 f \n${desde.slice(1).map((d) => `${String(d).padStart(10, "0")} 00000 n \n`).join("")}`);
    sumar(`trailer\n<< /Size ${desde.length} /Root 1 0 R /Info 5 0 R >>\nstartxref\n${tabla}\n%%EOF`);
    const todo = new Uint8Array(largo);
    let o = 0;
    for (const x of trozos) {
      todo.set(x, o);
      o += x.length;
    }
    return todo;
  }
}

/** Mide con la misma tipografía que usa el PDF. */
export function medirEnNavegador(): Medir {
  const c = document.createElement("canvas").getContext("2d");
  return (texto, tam, negrita) => {
    if (!c) return texto.length * tam * 0.5;
    c.font = `${negrita ? "bold " : ""}100px Helvetica, Arial, sans-serif`;
    return (c.measureText(texto).width * tam) / 100;
  };
}

/** Un logo en blanco sobre un color, como en el encabezado de Olimpo. */
export async function logoSobre(src: string, fondo: string) {
  const img = new Image();
  img.src = src;
  await img.decode();
  const lienzo = document.createElement("canvas");
  lienzo.height = 160;
  lienzo.width = Math.round((160 * img.naturalWidth) / img.naturalHeight);
  const c = lienzo.getContext("2d");
  if (!c) return undefined;
  // La silueta: el logo como recorte, pintado de blanco.
  c.drawImage(img, 0, 0, lienzo.width, lienzo.height);
  c.globalCompositeOperation = "source-in";
  c.fillStyle = "#ffffff";
  c.fillRect(0, 0, lienzo.width, lienzo.height);
  c.globalCompositeOperation = "destination-over";
  c.fillStyle = fondo;
  c.fillRect(0, 0, lienzo.width, lienzo.height);
  const b64 = lienzo.toDataURL("image/jpeg", 0.95).split(",")[1];
  return { jpeg: Uint8Array.from(atob(b64), (x) => x.charCodeAt(0)), ancho: lienzo.width, alto: lienzo.height };
}
