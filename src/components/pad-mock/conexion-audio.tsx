"use client";

import { useEffect, useRef, useState } from "react";
import { CircleCheck, HeadphoneOff, MicOff, Pause, Unplug, VolumeX, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useT } from "@/lib/i18n";
import { useConexionAudio, type AvisoDeAudio } from "@/lib/pad-mock/conexion-audio";

const SEGUNDOS_DEL_AVISO = 10;

/** Qué falta, como sufijo de las claves de texto. */
export type Falta = "microfono" | "parlante" | "ambos";

// Aviso flotante, arriba al centro: no tapa los controles de la llamada ni los
// avisos de interacciones que entran, que van abajo.
export function AvisoConexionAudio({ enEspera }: { enEspera: boolean }) {
  const { aviso, cerrarAviso } = useConexionAudio();
  if (!aviso) return null;
  return <Aviso key={aviso.id} aviso={aviso} enEspera={enEspera} onCerrar={cerrarAviso} />;
}

function Aviso({ aviso, enEspera, onCerrar }: { aviso: AvisoDeAudio; enEspera: boolean; onCerrar: () => void }) {
  const t = useT();
  const cerrar = useRef(onCerrar);
  useEffect(() => {
    cerrar.current = onCerrar;
  }, [onCerrar]);
  // El de desconexión queda hasta que el asesor lo cierra, para que no se le
  // pase. Los de que ya se resolvió se van solos.
  const paso = aviso.tipo === "paso";
  useEffect(() => {
    if (paso) return;
    const id = window.setTimeout(() => cerrar.current(), SEGUNDOS_DEL_AVISO * 1000);
    return () => window.clearTimeout(id);
  }, [paso]);

  const titulo =
    aviso.tipo === "listo" ? t("audio.conexion.listo") : t(`audio.conexion.${aviso.tipo}`, { nombre: aviso.nombre });
  const detalle =
    aviso.tipo === "paso"
      ? t(`audio.conexion.paso.${aviso.microfono && aviso.salida ? "ambos" : aviso.microfono ? "microfono" : "parlante"}`)
      : aviso.tipo === "volvio"
        ? t("audio.conexion.volvioDetalle")
        : t(enEspera ? "audio.conexion.listoEnEspera" : "audio.conexion.listoDetalle");
  return (
    <div
      role="status"
      data-testid="aviso-conexion-audio"
      className="fixed top-16 left-1/2 z-50 flex w-96 max-w-[calc(100vw-2rem)] -translate-x-1/2 items-start gap-3 rounded-xl border border-border bg-card p-4 shadow-lg"
    >
      {paso ? (
        <HeadphoneOff className="mt-0.5 size-5 shrink-0 text-warning" />
      ) : (
        <CircleCheck className="mt-0.5 size-5 shrink-0 text-success" />
      )}
      <div className="flex min-w-0 flex-1 flex-col gap-0.5">
        <span className="text-sm font-semibold">{titulo}</span>
        <span className="text-sm text-muted-foreground">{detalle}</span>
      </div>
      <Button variant="ghost" size="icon-sm" onClick={onCerrar} aria-label={t("audio.conexion.cerrar")}>
        <X />
      </Button>
    </div>
  );
}

/**
 * Franja fija mientras falta un dispositivo y hay algo en curso. Con una
 * llamada, dice que no se escuchan y ofrece la espera; con un chat o un mail,
 * que se puede terminar.
 */
export function FranjaSinAudio({
  falta,
  voz,
  enEspera,
  onPonerEnEspera,
}: {
  falta: Falta;
  /** Con quién se habla: un cliente o, en una interna, otro agente. Sin voz, null. */
  voz: "cliente" | "interna" | null;
  enEspera: boolean;
  /** Sin esto no se ofrece la espera (no es la interacción a la vista). */
  onPonerEnEspera?: () => void;
}) {
  const t = useT();
  const Icono = falta === "parlante" ? VolumeX : MicOff;
  const titulo = !voz
    ? t(`audio.conexion.falta.${falta}`)
    : t(`audio.conexion.${voz}.${enEspera ? "enEspera" : falta}`);
  return (
    <div
      role="alert"
      data-testid="franja-sin-audio"
      className="flex shrink-0 flex-wrap items-center gap-x-3 gap-y-2 border-b border-destructive/30 bg-destructive/10 px-4 py-2.5"
    >
      <Icono className="size-5 shrink-0 text-destructive" />
      <p className="min-w-0 flex-1 text-sm">
        <span className="font-semibold">{titulo}</span>{" "}
        {t(voz ? `audio.conexion.conecta.${falta}` : "audio.conexion.terminar")}
      </p>
      {voz && !enEspera && onPonerEnEspera && (
        <Button variant="outline" onClick={onPonerEnEspera}>
          <Pause />
          {t("audio.conexion.ponerEnEspera")}
        </Button>
      )}
    </div>
  );
}

/** Bloqueo sin nada en curso: el mismo que al entrar sin micrófono. Se va solo al conectar uno. */
export function BloqueoSinAudio({ falta }: { falta: Falta }) {
  const t = useT();
  const { revisar } = useConexionAudio();
  const boton = useRef<HTMLButtonElement>(null);
  const [sinExito, setSinExito] = useState(false);
  useEffect(() => boton.current?.focus(), []);
  return (
    <div className="absolute inset-0 z-40 flex items-center justify-center p-4">
      <div
        role="alertdialog"
        aria-labelledby="bloqueo-audio-titulo"
        aria-describedby="bloqueo-audio-detalle"
        data-testid="bloqueo-sin-audio"
        className="flex w-full max-w-md flex-col items-center gap-3 rounded-xl border border-border bg-card p-6 text-center shadow-lg"
      >
        <span className="flex size-12 items-center justify-center rounded-full bg-destructive/10 text-destructive">
          <Unplug className="size-6" />
        </span>
        <h2 id="bloqueo-audio-titulo" className="text-base font-semibold">
          {t(`audio.conexion.bloqueo.${falta}`)}
        </h2>
        <p id="bloqueo-audio-detalle" className="text-sm text-muted-foreground">
          {t(`audio.conexion.bloqueoDetalle.${falta}`)}
        </p>
        {/* Si lo encuentra, el bloqueo se va; si sigue acá, es que no. */}
        <Button ref={boton} onClick={() => void revisar().then(() => setSinExito(true))}>
          {t("audio.conexion.reintentar")}
        </Button>
        {sinExito && (
          <p role="status" className="text-xs text-muted-foreground">
            {t("audio.conexion.sinExito")}
          </p>
        )}
      </div>
    </div>
  );
}
