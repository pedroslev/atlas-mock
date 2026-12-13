"use client";

// El chat de una interacción: el de un chat, o el que acompaña a una videollamada (ATLAS-1585).
// MOCK: los archivos no se descargan.
// REAL: sale del chat guardado con la interacción, con sus archivos.

import { useEffect, useMemo, useRef, useState } from "react";
import { Download, EyeOff, FileText, ImageIcon, Search, SendHorizontal } from "lucide-react";
import { Rol } from "@/components/reporteria/rol";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { InputGroup, InputGroupAddon, InputGroupInput } from "@/components/ui/input-group";
import { useT } from "@/lib/i18n";
import type { Mensaje } from "@/lib/mock-interacciones";
import { cn } from "@/lib/utils";

export function Adjunto({ archivo: a }: { archivo: NonNullable<Mensaje["archivo"]> }) {
  const t = useT();
  return (
    <span className="mt-2 flex items-center gap-2 rounded-md bg-card p-2 text-card-foreground ring-1 ring-foreground/10">
      {a.imagen ? <ImageIcon className="size-5 shrink-0 text-muted-foreground" /> : <FileText className="size-5 shrink-0 text-muted-foreground" />}
      <span className="flex min-w-0 flex-1 flex-col"><span className="truncate">{a.nombre}</span><span className="text-xs text-muted-foreground">{a.peso}</span></span>
      <Button variant="ghost" size="icon-sm" aria-label={t("reporteria.chat.descargar", { nombre: a.nombre })}><Download /></Button>
    </span>
  );
}

export function Conversacion({
  mensajes, inicio, cliente, agente, vivo, hasta, onIr, escribir, onEnviar, borrador: texto = "", setBorrador: setTexto = () => {}, className,
}: {
  mensajes: Mensaje[];
  inicio: string;
  cliente: string;
  agente: string;
  vivo: boolean;
  /** En una videollamada terminada, por dónde va la reproducción: lo que falta se ve atenuado. */
  hasta?: number;
  onIr?: (seg: number) => void;
  /** Con qué participa el supervisor, si participa. */
  escribir?: "susurrar" | "intervenir" | "tomar" | null;
  onEnviar?: (texto: string) => void;
  /** Lo que está escribiendo. Vive afuera para no perderse al pasar a otra interacción. */
  borrador?: string;
  setBorrador?: (x: string) => void;
  className?: string;
}) {
  const t = useT();
  const [buscar, setBuscar] = useState("");
  const caja = useRef<HTMLOListElement>(null);
  const q = buscar.trim().toLowerCase();
  const coincide = useMemo(() => mensajes.filter((m) => q && `${m.texto} ${m.archivo?.nombre ?? ""}`.toLowerCase().includes(q)), [mensajes, q]);
  const ultimo = hasta === undefined ? mensajes.length - 1 : mensajes.reduce((a, m, n) => (m.seg <= hasta ? n : a), 0);

  useEffect(() => {
    const ol = caja.current;
    const el = ol?.children[ultimo] as HTMLElement | undefined;
    // Un chat terminado se lee desde el principio; en vivo y con reproductor, sigue solo.
    if (!ol || !el || q || (!vivo && hasta === undefined)) return;
    ol.scrollTop = el.offsetTop - ol.clientHeight + el.clientHeight + 8;
  }, [ultimo, q, vivo, hasta]);

  const hora = (seg: number) => new Date(new Date(inicio).getTime() + seg * 1000).toLocaleTimeString("es-AR", { hour: "2-digit", minute: "2-digit", hour12: false });
  const quien = { cliente, agente, bot: t("reporteria.chat.bot"), supervisor: t("reporteria.chat.supervisor"), sistema: "" };

  return (
    <div className={cn("flex min-h-0 flex-col gap-3", className)}>
      <div className="flex items-center gap-2">
        <InputGroup>
          <InputGroupAddon><Search /></InputGroupAddon>
          <InputGroupInput type="search" value={buscar} onChange={(e) => setBuscar(e.target.value)} placeholder={t("reporteria.int.buscar")} aria-label={t("reporteria.int.buscar")} />
        </InputGroup>
        {q && <span className="shrink-0 text-xs text-muted-foreground" role="status">{t("reporteria.int.coincidencias", { n: coincide.length })}</span>}
      </div>
      <ol ref={caja} className="relative flex min-h-0 flex-1 flex-col gap-2 overflow-y-auto pr-1" data-testid="conversacion">
        {mensajes.length === 0 && <li className="text-sm text-muted-foreground">{t("reporteria.chat.vacio")}</li>}
        {mensajes.map((m, n) =>
          m.quien === "sistema" ? (
            <li key={n} className="self-center rounded-full bg-muted px-3 py-0.5 text-xs text-muted-foreground">{m.texto} · {hora(m.seg)}</li>
          ) : (
            <li
              key={n}
              className={cn(
                "max-w-[80%] rounded-lg px-3 py-2 text-sm",
                m.quien === "cliente" ? "self-start bg-muted dark:bg-background" : "self-end bg-accent text-accent-foreground",
                m.privado && "border border-dashed border-warning bg-warning-tint text-foreground",
                ((q && !coincide.includes(m)) || n > ultimo) && "opacity-40"
              )}
            >
              <span className="flex items-baseline gap-2 text-xs">
                {m.quien === "cliente" || m.quien === "agente" ? <Rol quien={m.quien} className="font-medium">{quien[m.quien]}</Rol> : <span className="font-medium">{quien[m.quien]}</span>}
                {onIr ? <button type="button" onClick={() => onIr(m.seg)} className="text-chart-1 tabular-nums hover:underline">{hora(m.seg)}</button> : <span className="text-muted-foreground tabular-nums">{hora(m.seg)}</span>}
                {m.privado && <span className="inline-flex items-center gap-1 text-muted-foreground"><EyeOff className="size-3" />{t("reporteria.chat.privado", { nombre: agente })}</span>}
              </span>
              <span className="break-words">{m.texto}</span>
              {m.archivo && <Adjunto archivo={m.archivo} />}
            </li>
          )
        )}
      </ol>
      {escribir && onEnviar && (
        <form
          className="flex gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            if (!texto.trim()) return;
            onEnviar(texto.trim());
            setTexto("");
          }}
        >
          <Input value={texto} onChange={(e) => setTexto(e.target.value)} autoFocus placeholder={t(escribir === "susurrar" ? "reporteria.chat.susurrar" : "reporteria.chat.intervenir", { nombre: agente })} aria-label={t(escribir === "susurrar" ? "reporteria.chat.susurrar" : "reporteria.chat.intervenir", { nombre: agente })} data-testid="chat-escribir" />
          <Button type="submit" size="icon" disabled={!texto.trim()} aria-label={t("reporteria.chat.enviar")}><SendHorizontal /></Button>
        </form>
      )}
    </div>
  );
}
