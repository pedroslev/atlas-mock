"use client";

// Descargar una interacción terminada (ATLAS-1585): se elige qué partes, entre las que tiene y la
// persona puede ver. Parte de la exportación individual ya definida para MitCT (T4-3919).
// MOCK: baja un ZIP con el documento en PDF; donde van el audio y los videos hay un texto que lo dice.
// REAL: lo arma el servidor, que vuelve a controlar los permisos y registra quién bajó qué. Los
// formatos y cómo se avisa que está listo están a definir.

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { armarPdf, type Linea } from "@/components/reporteria/documento-pdf";
import { filasDeFicha, veCampo } from "@/components/reporteria/datos-cliente";
import { nombreFuente } from "@/components/reporteria/visor-video";
import { useT, type TranslateFn } from "@/lib/i18n";
import { fichaDe, fuentesDe, nombreAgente, nombreCampania, type Frase, type Interaccion, type Mensaje } from "@/lib/mock-interacciones";
import { reloj, YO } from "@/lib/mock-reporteria";
import { logoSobre, medirEnNavegador } from "@/lib/pdf";
import { zipDe } from "@/lib/zip";

type Contenido = { i: Interaccion; agente: string; duracion: number; frases: Frase[]; mensajes: Mensaje[]; marcas: { seg: number; texto: string }[] };
/** Una línea de la conversación. Todo va junto, por orden: lo hablado, lo escrito, las marcas y las esperas. */
type Evento = { seg: number; quien: string; texto: string; clase: Linea["clase"]; lado?: Linea["lado"] };
type Parte = {
  id: string;
  grupo: "video" | "documento" | "adjuntos";
  tipo?: string;
  cantidad?: number;
  /** Archivos sueltos. */
  archivos?: { nombre: string; texto: string }[];
  /** Lo que suma al documento. */
  eventos?: Evento[];
  datos?: [string, string][];
  /** Es interno: no va salvo que se lo pida. */
  aparte?: boolean;
};

/** Lo que tiene esta interacción y la persona puede ver. Lo que no, no se ofrece. */
function partesDe({ i, agente, duracion, frases, mensajes, marcas }: Contenido, t: TranslateFn): Parte[] {
  const nombres = { cliente: i.cliente, agente };
  const conAudio = i.canal !== "chat";
  const fuentes = fuentesDe(i);
  const simulado = (que: string) => `${que}. ${t("reporteria.baja.simulado")}`;
  // Atlas guarda el audio aparte de cada video: acá van juntos, para que ninguno salga mudo. Lo que
  // empezó después lleva en el nombre el momento, que es el mismo del documento.
  const videos = (id: string, tipo: string): Parte => {
    const archivos = fuentes.filter((f) => f.tipo === tipo).map((f) => ({ nombre: `videos/${nombreFuente(t, f, nombres)}${f.desde ? ` (${reloj(f.desde).replaceAll(":", ".")})` : ""}.mp4.txt`, texto: simulado(nombreFuente(t, f, nombres)) }));
    return { id, grupo: "video", tipo: "MP4", cantidad: archivos.length, archivos };
  };
  const quien = (m: Mensaje) => ({ cliente: i.cliente, agente, bot: t("reporteria.chat.bot"), supervisor: t("reporteria.int.supervisor"), sistema: "" })[m.quien];
  const evento = (m: Mensaje): Evento => ({ seg: m.seg, quien: quien(m), texto: `${m.texto}${m.archivo ? ` [${m.archivo.nombre}]` : ""}`, clase: m.privado ? "privado" : m.quien === "sistema" ? "aviso" : "chat", lado: m.quien === "sistema" ? undefined : m.quien === "cliente" ? "cliente" : "agente" });
  const publicos = mensajes.filter((m) => !m.privado);
  const privados = mensajes.filter((m) => m.privado);
  const adjuntos = publicos.flatMap((m) => m.archivo ?? []);
  const esperas = i.esperas.filter((e) => e.desde < duracion);
  const ficha = fichaDe(i);

  const partes: Parte[] = [
    { id: "audio", grupo: "video", tipo: "MP3", archivos: conAudio ? [{ nombre: "audio.mp3.txt", texto: simulado(t("reporteria.baja.audio")) }] : [] },
    videos("camaras", "camara"),
    videos("compartidas", "compartida"),
    videos("monitores", "monitor"),
    // En el orden en que salen en el documento.
    {
      id: "interaccion", grupo: "documento",
      datos: [
        ["ID", i.id],
        [t("reporteria.tabla.canal"), t(`reporteria.int.canal.${i.canal}`)],
        [t("reporteria.datos.sentido"), t(`reporteria.int.sentido.${i.sentido}`)],
        [t("reporteria.int.agente"), agente],
        [t("reporteria.tabla.campania"), nombreCampania(i.campaniaId)],
        [t("reporteria.tabla.inicio"), `${i.inicio.slice(8, 10)}/${i.inicio.slice(5, 7)}/${i.inicio.slice(0, 4)} ${i.inicio.slice(11, 16)}`],
        [t("reporteria.tabla.duracion"), reloj(duracion)],
        [t("reporteria.tabla.clasificacion"), i.clasificacion ?? t("reporteria.int.sinClasificar")],
        ...(veCampo(i.contacto.startsWith("+") ? "telefono" : "email") ? [[t("reporteria.int.contacto"), i.contacto] as [string, string]] : []),
      ],
    },
    { id: "cliente", grupo: "documento", datos: ficha ? filasDeFicha(ficha, t) : [] },
    {
      // Lo hablado y lo escrito van juntos, como en pantalla.
      id: conAudio ? (i.chat ? "hilo" : "transcripcion") : "chat", grupo: "documento",
      eventos: [...(conAudio ? frases.map((f): Evento => ({ seg: f.seg, quien: nombres[f.quien], texto: f.texto, clase: "voz", lado: f.quien })) : []), ...publicos.map(evento)],
    },
    {
      id: "marcas", grupo: "documento", cantidad: marcas.length + esperas.length,
      eventos: [
        ...marcas.map((m): Evento => ({ seg: m.seg, quien: t("reporteria.baja.marca"), texto: m.texto, clase: "marca" })),
        ...esperas.map((e): Evento => ({ seg: e.desde, quien: t("reporteria.int.espera"), texto: t("reporteria.baja.enEspera", { tiempo: reloj(Math.min(e.hasta, duracion) - e.desde) }), clase: "espera" })),
      ],
    },
    { id: "susurros", grupo: "documento", cantidad: privados.length, eventos: privados.map(evento), aparte: true },
    { id: "adjuntos", grupo: "adjuntos", cantidad: adjuntos.length, archivos: adjuntos.map((a) => ({ nombre: `archivos-del-chat/${a.nombre}.txt`, texto: simulado(a.nombre) })) },
  ];
  return partes.filter((p) => (p.archivos?.length ?? 0) + (p.eventos?.length ?? 0) + (p.datos?.length ?? 0) > 0);
}

/** El documento con lo elegido, que dice de dónde salió, cuándo y quién lo bajó. */
async function documento(partes: Parte[], { i }: Contenido, t: TranslateFn) {
  const eventos = partes.flatMap((p) => p.eventos ?? []).sort((a, b) => a.seg - b.seg);
  const hora = (d: Date) => d.toLocaleTimeString("es-AR", { hour: "2-digit", minute: "2-digit", hour12: false });
  // En un chat importa la hora; en lo hablado, el momento de la grabación, que es el del audio y el video.
  const cuando = (seg: number) => (i.canal === "chat" ? hora(new Date(new Date(i.inicio).getTime() + seg * 1000)) : reloj(seg));
  const conVozYChat = eventos.some((e) => e.clase === "voz") && eventos.some((e) => e.clase === "chat");
  const ahora = new Date();
  const inicio = `${i.inicio.slice(8, 10)}/${i.inicio.slice(5, 7)}/${i.inicio.slice(0, 4)} ${i.inicio.slice(11, 16)}`;
  const autor = nombreAgente(YO);
  return armarPdf(
    {
      titulo: t("reporteria.int.de", { canal: t(`reporteria.int.canal.${i.canal}`), cliente: i.cliente }),
      subtitulo: `${inicio} · ${nombreCampania(i.campaniaId)}`,
      id: i.id,
      secciones: partes.flatMap((p) => (p.datos?.length ? [{ titulo: t(`reporteria.baja.${p.id}`), datos: p.datos }] : [])),
      conversacion: eventos.length > 0 ? {
        titulo: t("reporteria.baja.conversacion"),
        lineas: eventos.map((e) => ({ hora: cuando(e.seg), quien: e.quien, texto: e.texto, clase: e.clase, lado: e.lado, rotulo: e.clase === "privado" ? t("reporteria.baja.soloAgente") : conVozYChat && (e.clase === "voz" || e.clase === "chat") ? t(`reporteria.origen.${e.clase}`) : undefined })),
      } : undefined,
      origen: t("reporteria.baja.origen"),
      exportado: t("reporteria.baja.exportado", { fecha: ahora.toLocaleDateString("es-AR", { day: "2-digit", month: "2-digit", year: "numeric" }), hora: hora(ahora), nombre: autor }),
      autor,
      pagina: (n, total) => t("reporteria.baja.pagina", { n, total }),
    },
    medirEnNavegador(),
    await logoSobre("/brand/logo-mitrol-aguila-roja.png", "#0a1128").catch(() => undefined)
  );
}

export function DescargaDialog({ abierto, onCerrar, avisar, ...contenido }: Contenido & { abierto: boolean; onCerrar: () => void; avisar: (texto: string) => void }) {
  return (
    <Dialog open={abierto} onOpenChange={(v) => !v && onCerrar()}>
      {/* Se monta al abrir: cada vez arranca con todo elegido. */}
      {abierto && <Eleccion {...contenido} onCerrar={onCerrar} avisar={avisar} />}
    </Dialog>
  );
}

function Eleccion({ onCerrar, avisar, ...contenido }: Contenido & { onCerrar: () => void; avisar: (texto: string) => void }) {
  const t = useT();
  const partes = partesDe(contenido, t);
  const todas = partes.filter((p) => !p.aparte).map((p) => p.id);
  const [elegidas, setElegidas] = useState<string[]>(todas);
  const estanTodas = todas.every((p) => elegidas.includes(p));
  const { i, agente } = contenido;

  async function descargar() {
    const van = partes.filter((p) => elegidas.includes(p.id));
    const archivos: Parameters<typeof zipDe>[0] = van.flatMap((p) => p.archivos ?? []).map((a) => ({
      // Sin acentos: no todos los programas que abren un ZIP los entienden.
      nombre: a.nombre.normalize("NFD").replace(/[^\x20-\x7e]/g, ""),
      contenido: a.texto,
    }));
    if (van.some((p) => p.grupo === "documento")) archivos.unshift({ nombre: "interaccion.pdf", contenido: (await documento(van, contenido, t)) as Uint8Array<ArrayBuffer> });
    // El nombre definido para MitCT: sin cliente, documento ni campaña.
    const nombre = [agente.replace(/\s+/g, "."), i.inicio.slice(0, 10), i.inicio.slice(11, 16).replace(":", ""), i.id].join("_").toLowerCase().normalize("NFD").replace(/[^a-z0-9._-]/g, "");
    const url = URL.createObjectURL(zipDe(archivos));
    const a = document.createElement("a");
    a.href = url;
    a.download = `${nombre}.zip`;
    a.click();
    URL.revokeObjectURL(url);
    avisar(t("reporteria.baja.lista", { nombre: `${nombre}.zip` }));
    onCerrar();
  }
  const fila = (p: Parte) => (
    <label key={p.id} className="flex items-start gap-3 px-3 py-2 text-sm">
      <Checkbox className="mt-0.5" checked={elegidas.includes(p.id)} onCheckedChange={(v) => setElegidas((x) => (v === true ? [...x, p.id] : x.filter((y) => y !== p.id)))} data-testid={`bajar-${p.id}`} />
      <span className="flex min-w-0 flex-1 flex-col">
        <span className="font-medium">{t(`reporteria.baja.${p.id}`)}</span>
        <span className="text-xs text-muted-foreground">{t(`reporteria.baja.${p.id}.ayuda`)}</span>
      </span>
      <span className="shrink-0 text-xs text-muted-foreground tabular-nums">{[p.cantidad && (p.archivos ? (p.cantidad === 1 ? t("reporteria.baja.archivo") : t("reporteria.baja.archivos", { n: p.cantidad })) : p.cantidad), p.tipo].filter(Boolean).join(" · ")}</span>
    </label>
  );

  return (
    <DialogContent className="flex max-h-[calc(100dvh-2rem)] flex-col sm:max-w-lg" data-testid="descarga">
      <DialogHeader>
        <DialogTitle>{t("reporteria.baja.titulo")}</DialogTitle>
        <DialogDescription>{t("reporteria.baja.desc")}</DialogDescription>
      </DialogHeader>
      <div className="min-h-0 divide-y overflow-y-auto rounded-xl ring-1 ring-foreground/10">
        <label className="flex items-center gap-3 bg-muted/50 px-3 py-2 text-sm font-medium">
          <Checkbox checked={estanTodas ? true : elegidas.length > 0 ? "indeterminate" : false} onCheckedChange={() => setElegidas(estanTodas ? [] : todas)} data-testid="bajar-todo" />
          {t(partes.some((p) => p.aparte) ? "reporteria.baja.todoMenos" : "reporteria.baja.todo")}
        </label>
        {(["documento", "video", "adjuntos"] as const).map((g) => {
          const suyas = partes.filter((p) => p.grupo === g);
          if (suyas.length === 0) return null;
          return (
            <div key={g} role="group" aria-label={t(`reporteria.baja.grupo.${g}`)} className="divide-y">
              <p className="flex items-baseline justify-between gap-3 px-3 pt-3 pb-1.5 text-xs font-semibold text-muted-foreground"><span>{t(`reporteria.baja.grupo.${g}`)}</span><span className="font-normal">{t(`reporteria.baja.grupo.${g}.tipo`)}</span></p>
              {suyas.map(fila)}
            </div>
          );
        })}
      </div>
      <DialogFooter>
        <DialogClose asChild><Button variant="outline">{t("common.acciones.cancelar")}</Button></DialogClose>
        <Button disabled={elegidas.length === 0} onClick={descargar} data-testid="bajar">{t("reporteria.int.descargar")}</Button>
      </DialogFooter>
    </DialogContent>
  );
}
