// Un ZIP sin comprimir, para que la descarga del mock se pueda abrir y ver cómo queda.
// REAL: el paquete lo arma el servidor.

const CRC = Array.from({ length: 256 }, (_, n) => {
  let c = n;
  for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  return c >>> 0;
});
const crc32 = (d: Uint8Array) => (d.reduce((c, b) => CRC[(c ^ b) & 255] ^ (c >>> 8), 0xffffffff) ^ 0xffffffff) >>> 0;

export function zipDe(archivos: { nombre: string; contenido: string | Uint8Array<ArrayBuffer> }[]): Blob {
  const enc = new TextEncoder();
  const partes: BlobPart[] = [];
  const indice: BlobPart[] = [];
  let desde = 0;
  let largoIndice = 0;
  for (const a of archivos) {
    const nombre = enc.encode(a.nombre);
    const datos = typeof a.contenido === "string" ? enc.encode(String.fromCharCode(0xfeff) + a.contenido) : a.contenido;
    const campos = (v: DataView, o: number) => {
      v.setUint16(o, 20, true);
      v.setUint16(o + 2, 0x0800, true); // nombres en UTF-8
      v.setUint32(o + 10, crc32(datos), true);
      v.setUint32(o + 14, datos.length, true);
      v.setUint32(o + 18, datos.length, true);
      v.setUint16(o + 22, nombre.length, true);
    };
    const local = new DataView(new ArrayBuffer(30));
    local.setUint32(0, 0x04034b50, true);
    campos(local, 4);
    const central = new DataView(new ArrayBuffer(46));
    central.setUint32(0, 0x02014b50, true);
    central.setUint16(4, 20, true);
    campos(central, 6);
    central.setUint32(42, desde, true);
    partes.push(local.buffer as ArrayBuffer, nombre, datos);
    indice.push(central.buffer as ArrayBuffer, nombre);
    desde += 30 + nombre.length + datos.length;
    largoIndice += 46 + nombre.length;
  }
  const fin = new DataView(new ArrayBuffer(22));
  fin.setUint32(0, 0x06054b50, true);
  fin.setUint16(8, archivos.length, true);
  fin.setUint16(10, archivos.length, true);
  fin.setUint32(12, largoIndice, true);
  fin.setUint32(16, desde, true);
  return new Blob([...partes, ...indice, fin.buffer as ArrayBuffer], { type: "application/zip" });
}
