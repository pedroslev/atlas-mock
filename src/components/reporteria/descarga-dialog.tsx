"use client";

// Descargar una interacción terminada (ATLAS-1585): se elige qué partes, entre las que tiene y la
// persona puede ver. Parte de la exportación individual ya definida para MitCT (T4-3919).
// MOCK: baja un ZIP con los textos; donde van el audio y los videos hay un texto que lo dice.
// REAL: lo arma el servidor, que vuelve a controlar los permisos y registra quién bajó qué. Los
// formatos y cómo se avisa que está listo están a definir.

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { filasDeFicha, veCampo } from "@/components/reporteria/datos-cliente";
import { nombreFuente } from "@/components/reporteria/visor-video";
import { useT, type TranslateFn } from "@/lib/i18n";
import { fichaDe, fuentesDe, nombreCampania, type Frase, type Interaccion, type Mensaje } from "@/lib/mock-interacciones";
import { reloj } from "@/lib/mock-reporteria";
import { zipDe } from "@/lib/zip";

type Contenido = { i: Interaccion; agente: string; duracion: number; frases: Frase[]; mensajes: Mensaje[]; marcas: { seg: number; texto: string }[] };
type Parte = { id: string; detalle?: string; archivos: { nombre: string; texto: string }[]; /** Es interno: no va salvo que se lo pida. */ aparte?: boolean };

const filas = (f: [string, string][]) => f.map(([k, v]) => `${k}: ${v}`).join("\r\n");

/** Lo que tiene esta interacción y la persona puede ver. Lo que no, no se ofrece. */
function partesDe({ i, agente, duracion, frases, mensajes, marcas }: Contenido, t: TranslateFn): Parte[] {
  const nombres = { cliente: i.cliente, agente };
  const conAudio = i.canal !== "chat";
  const fuentes = fuentesDe(i);
  const simulado = (que: string) => `${que}. ${t("reporteria.baja.simulado")}`;
  const videos = (tipo: string, carpeta: string): Parte["archivos"] =>
    fuentes.filter((f) => f.tipo === tipo).map((f) => ({ nombre: `${carpeta}/${nombreFuente(t, f, nombres)}.txt`, texto: simulado(nombreFuente(t, f, nombres)) }));
  const quien = (m: Mensaje) => ({ cliente: i.cliente, agente, bot: t("reporteria.chat.bot"), supervisor: t("reporteria.int.supervisor"), sistema: "" })[m.quien];
  const linea = (m: Mensaje) => `[${reloj(m.seg)}] ${quien(m) ? `${quien(m)}: ` : ""}${m.texto}${m.archivo ? ` [${m.archivo.nombre}]` : ""}`;
  const publicos = mensajes.filter((m) => !m.privado);
  const privados = mensajes.filter((m) => m.privado);
  const adjuntos = publicos.flatMap((m) => m.archivo ?? []);
  const ficha = fichaDe(i);
  const delCliente = ficha ? filasDeFicha(ficha, t) : [];
  const camaras = videos("camara", "camaras");
  const compartidas = videos("compartida", "pantallas-compartidas");
  const monitores = videos("monitor", "pantalla-del-agente");
  const cuantos = (n: number) => (n === 1 ? t("reporteria.baja.archivo") : t("reporteria.baja.archivos", { n }));

  const partes: Parte[] = [
    { id: "audio", archivos: conAudio ? [{ nombre: "audio.txt", texto: simulado(t("reporteria.baja.audio")) }] : [] },
    { id: "camaras", detalle: cuantos(camaras.length), archivos: camaras },
    { id: "compartidas", detalle: cuantos(compartidas.length), archivos: compartidas },
    { id: "monitores", detalle: cuantos(monitores.length), archivos: monitores },
    { id: "transcripcion", archivos: conAudio && frases.length > 0 ? [{ nombre: "transcripcion.txt", texto: frases.map((f) => `[${reloj(f.seg)}] ${nombres[f.quien]}: ${f.texto}`).join("\r\n") }] : [] },
    { id: "chat", archivos: publicos.length > 0 ? [{ nombre: "chat.txt", texto: publicos.map(linea).join("\r\n") }] : [] },
    { id: "adjuntos", detalle: cuantos(adjuntos.length), archivos: adjuntos.map((a) => ({ nombre: `archivos-del-chat/${a.nombre}.txt`, texto: simulado(a.nombre) })) },
    { id: "marcas", detalle: String(marcas.length), archivos: marcas.length > 0 ? [{ nombre: "marcas.txt", texto: marcas.map((m) => `[${reloj(m.seg)}] ${m.texto}`).join("\r\n") }] : [] },
    {
      id: "interaccion",
      archivos: [{
        nombre: "datos-de-la-interaccion.txt",
        texto: filas([
          ["ID", i.id],
          [t("reporteria.tabla.canal"), t(`reporteria.int.canal.${i.canal}`)],
          [t("reporteria.datos.sentido"), t(`reporteria.int.sentido.${i.sentido}`)],
          [t("reporteria.int.agente"), agente],
          [t("reporteria.tabla.campania"), nombreCampania(i.campaniaId)],
          [t("reporteria.tabla.inicio"), i.inicio.replace("T", " ")],
          [t("reporteria.tabla.duracion"), reloj(duracion)],
          [t("reporteria.tabla.clasificacion"), i.clasificacion ?? t("reporteria.int.sinClasificar")],
          ...(veCampo(i.contacto.startsWith("+") ? "telefono" : "email") ? [[t("reporteria.int.contacto"), i.contacto] as [string, string]] : []),
        ]),
      }],
    },
    { id: "cliente", archivos: delCliente.length > 0 ? [{ nombre: "datos-del-cliente.txt", texto: filas(delCliente) }] : [] },
    { id: "susurros", detalle: String(privados.length), archivos: privados.length > 0 ? [{ nombre: "susurros.txt", texto: privados.map(linea).join("\r\n") }] : [], aparte: true },
  ];
  return partes.filter((p) => p.archivos.length > 0);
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

  function descargar() {
    const archivos = partes.filter((p) => elegidas.includes(p.id)).flatMap((p) => p.archivos);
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
      {p.detalle && <span className="shrink-0 text-xs text-muted-foreground tabular-nums">{p.detalle}</span>}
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
        {partes.map(fila)}
      </div>
      <DialogFooter>
        <DialogClose asChild><Button variant="outline">{t("common.acciones.cancelar")}</Button></DialogClose>
        <Button disabled={elegidas.length === 0} onClick={descargar} data-testid="bajar">{t("reporteria.int.descargar")}</Button>
      </DialogFooter>
    </DialogContent>
  );
}
