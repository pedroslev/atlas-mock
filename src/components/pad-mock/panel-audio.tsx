"use client";

import { BellRing, Headphones, Mic, Play, Square, TriangleAlert, Volume1, Volume2, VolumeX, type LucideIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { Slider } from "@/components/ui/slider";
import { useT } from "@/lib/i18n";
import {
  PREDETERMINADO,
  resolverDispositivo,
  useAudioDelAsesor,
  useDispositivos,
  useMuestra,
  usePruebaMicrofono,
  VOLUMEN_BAJO,
  type Canal,
  type Dispositivo,
} from "@/lib/pad-mock/audio";
import { cn } from "@/lib/utils";

const BARRAS_NIVEL = 20;

// Audio del asesor (ATLAS-1713). Se despliega al costado del menú del usuario.
// No es un modal: la llamada y sus botones se siguen usando con el panel
// abierto. Todo se aplica y se guarda en el momento, sin botón Guardar.
export function PanelAudio() {
  const t = useT();
  const { preferencias, cambiarCanal, cambiarMicrofono, restablecer } = useAudioDelAsesor();
  const { salidas, microfonos, reales, eligeSalida, actualizar } = useDispositivos();

  const salidaLlamadas = resolverDispositivo(preferencias.llamadas.salida, salidas, reales);
  const salidaAvisos = resolverDispositivo(preferencias.avisos.salida, salidas, reales);
  const micro = resolverDispositivo(preferencias.microfono, microfonos, reales);

  const muestra = useMuestra(
    { llamadas: preferencias.llamadas.volumen, avisos: preferencias.avisos.volumen },
    { llamadas: salidaLlamadas.enUso, avisos: salidaAvisos.enUso }
  );
  const prueba = usePruebaMicrofono(micro.enUso, actualizar);

  const canal = (id: Canal, icono: LucideIcon, salida: { enUso: string; falta: boolean }) => {
    const { volumen, salida: elegida } = preferencias[id];
    const IconoVolumen = volumen === 0 ? VolumeX : volumen < 50 ? Volume1 : Volume2;
    const sonando = muestra.sonando === id;
    return (
      <section className="flex flex-col gap-2" aria-label={t(`audio.${id}.titulo`)} data-testid={`audio-${id}`}>
        <Titulo icono={icono} titulo={t(`audio.${id}.titulo`)} ayuda={t(`audio.${id}.ayuda`)} />
        <div className="flex items-center gap-3">
          <IconoVolumen aria-hidden className="size-4 shrink-0 text-muted-foreground" />
          <Slider
            min={0}
            max={100}
            step={5}
            value={[volumen]}
            onValueChange={([v]) => cambiarCanal(id, { volumen: v })}
            // Al soltar el de Avisos suena una muestra, para dejarlo bien sin
            // esperar a que entre una interacción. El de Llamadas no: puede
            // haber un cliente hablando.
            onValueCommit={id === "avisos" ? ([v]) => (v > 0 ? void muestra.probar(id) : muestra.detener()) : undefined}
            aria-label={t(`audio.${id}.volumen`)}
            aria-valuetext={`${volumen} %`}
          />
          <span className="w-11 shrink-0 text-right text-sm tabular-nums" data-testid={`audio-${id}-valor`}>
            {volumen} %
          </span>
        </div>
        <div className="flex items-center gap-2">
          {eligeSalida && (
            <SelectorDispositivo
              etiqueta={t(`audio.${id}.salida`)}
              enUso={salida.enUso}
              opciones={salidas}
              onElegir={(d) => cambiarCanal(id, { salida: d })}
            />
          )}
          <BotonProbar
            activo={sonando}
            etiqueta={t(`audio.${id}.probar`)}
            onClick={() => (sonando ? muestra.detener() : void muestra.probar(id))}
          />
        </div>
        {volumen <= VOLUMEN_BAJO && <Aviso>{t(volumen === 0 ? `audio.${id}.enCero` : `audio.${id}.bajo`)}</Aviso>}
        {eligeSalida && salida.falta && <Aviso>{t("audio.desconectado", { nombre: elegida.nombre })}</Aviso>}
      </section>
    );
  };

  return (
    <div className="flex flex-col gap-4" data-testid="panel-audio">
      {canal("llamadas", Headphones, salidaLlamadas)}
      <Separator />
      {canal("avisos", BellRing, salidaAvisos)}
      {!eligeSalida && <p className="text-xs text-muted-foreground">{t("audio.sinSalida")}</p>}
      <Separator />

      <section className="flex flex-col gap-2" aria-label={t("audio.microfono.titulo")} data-testid="audio-microfono">
        <Titulo icono={Mic} titulo={t("audio.microfono.titulo")} ayuda={t("audio.microfono.ayuda")} />
        <div className="flex items-center gap-2">
          <SelectorDispositivo
            etiqueta={t("audio.microfono.elegir")}
            enUso={micro.enUso}
            opciones={microfonos}
            onElegir={cambiarMicrofono}
          />
          <BotonProbar activo={prueba.probando} etiqueta={t("audio.microfono.probar")} onClick={prueba.alternar} />
        </div>
        {prueba.probando && (
          <div className="flex flex-col gap-1.5">
            <div
              role="meter"
              aria-label={t("audio.microfono.nivel")}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={Math.round(prueba.nivel * 100)}
              className="flex h-3 gap-0.5"
              data-testid="audio-nivel"
            >
              {Array.from({ length: BARRAS_NIVEL }, (_, i) => (
                <span
                  key={i}
                  className={cn(
                    "flex-1 rounded-sm transition-colors duration-75",
                    i < Math.round(prueba.nivel * BARRAS_NIVEL) ? "bg-success" : "bg-foreground/15"
                  )}
                />
              ))}
            </div>
            {prueba.sinVoz ? (
              <Aviso>{t("audio.microfono.sinVoz")}</Aviso>
            ) : (
              <p className="text-xs text-muted-foreground">{t("audio.microfono.hablar")}</p>
            )}
          </div>
        )}
        {prueba.error && <Aviso>{t(`audio.microfono.error.${prueba.error}`)}</Aviso>}
        {micro.falta && <Aviso>{t("audio.desconectado", { nombre: preferencias.microfono.nombre })}</Aviso>}
      </section>

      <div className="flex items-center justify-between gap-3 border-t pt-3">
        <p className="text-xs text-muted-foreground">{t("audio.seGuarda")}</p>
        <Button variant="ghost" size="sm" onClick={restablecer} data-testid="audio-restablecer">
          {t("audio.restablecer")}
        </Button>
      </div>
    </div>
  );
}

function Titulo({ icono: Icono, titulo, ayuda }: { icono: LucideIcon; titulo: string; ayuda: string }) {
  return (
    <div className="flex items-start gap-2">
      <Icono aria-hidden className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
      <div className="flex flex-col">
        <h3 className="text-sm font-medium">{titulo}</h3>
        <p className="text-xs text-muted-foreground">{ayuda}</p>
      </div>
    </div>
  );
}

function SelectorDispositivo({
  etiqueta,
  enUso,
  opciones,
  onElegir,
}: {
  etiqueta: string;
  enUso: string;
  opciones: Dispositivo[];
  onElegir: (d: Dispositivo) => void;
}) {
  const t = useT();
  return (
    <Select
      value={enUso}
      onValueChange={(id) => onElegir(opciones.find((d) => d.id === id) ?? { id: PREDETERMINADO, nombre: "" })}
    >
      <SelectTrigger
        className="min-w-0 flex-1"
        aria-label={etiqueta}
        // Ctrl/⌘+Enter es atender: que no abra además esta lista.
        onKeyDown={(e) => {
          if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) e.preventDefault();
        }}
      >
        <SelectValue />
      </SelectTrigger>
      <SelectContent position="popper" className="max-w-80">
        <SelectItem value={PREDETERMINADO}>{t("audio.predeterminado")}</SelectItem>
        {opciones.map((d) => (
          <SelectItem key={d.id} value={d.id}>
            {d.nombre}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

function BotonProbar({ activo, etiqueta, onClick }: { activo: boolean; etiqueta: string; onClick: () => void }) {
  const t = useT();
  return (
    <Button variant="outline" onClick={onClick} aria-label={activo ? undefined : etiqueta} className="w-24 shrink-0">
      {activo ? <Square /> : <Play />}
      {t(activo ? "audio.detener" : "audio.probar")}
    </Button>
  );
}

function Aviso({ children }: { children: React.ReactNode }) {
  return (
    <p role="status" className="flex items-start gap-1.5 text-xs text-foreground">
      <TriangleAlert aria-hidden className="mt-px size-3.5 shrink-0 text-warning" />
      {children}
    </p>
  );
}
