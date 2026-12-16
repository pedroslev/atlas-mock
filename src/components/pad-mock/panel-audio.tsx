"use client";

import { useEffect, useState } from "react";
import { BellRing, Ear, Headphones, Mic, Play, Square, TriangleAlert, Volume1, Volume2, type LucideIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import { useT } from "@/lib/i18n";
import {
  dispositivoFunciona,
  LIMITES,
  PREDETERMINADO,
  resolverDispositivo,
  useAudioDelAsesor,
  useDispositivos,
  useMuestra,
  usePruebaMicrofono,
  VOLUMEN_MAXIMO,
  VOLUMEN_NORMAL,
  type Canal,
  type Dispositivo,
} from "@/lib/pad-mock/audio";
import { useConexionAudio } from "@/lib/pad-mock/conexion-audio";
import { cn } from "@/lib/utils";

const BARRAS_NIVEL = 20;

// Audio del asesor (ATLAS-1713). Se despliega al costado del menú del usuario.
// No es un modal: la llamada y sus botones se siguen usando con el panel
// abierto. Todo se aplica y se guarda en el momento, sin botón Guardar.
//
// En Olimpo (`soloAvisos`) va solo Avisos: ahí no se atienden llamadas. Cada
// aplicativo guarda su propio ajuste.
export function PanelAudio({ soloAvisos = false }: { soloAvisos?: boolean }) {
  const t = useT();
  const aplicativo = soloAvisos ? "olimpo" : "hermes";
  const { preferencias, cambiarCanal, cambiarMicrofono, cambiarSegundoTimbre, restablecer } =
    useAudioDelAsesor(aplicativo);
  const dispositivos = useDispositivos();
  const { reales, salidaDelSistema, eligeSalida, actualizar } = dispositivos;
  const { faltaMicrofono, faltaParlante, simulado, simular, reemplazos, vozEnCurso } = useConexionAudio();
  // El dispositivo que no se pudo abrir, por sección: se sigue con el anterior.
  const [noFunciona, setNoFunciona] = useState<{ seccion: string; nombre: string } | null>(null);
  /** Cambia de dispositivo solo si el nuevo se puede abrir. */
  const elegir = (seccion: string, tipo: "microfono" | "salida", d: Dispositivo, aplicar: () => void) =>
    void dispositivoFunciona(tipo, d.id).then((funciona) => {
      setNoFunciona(funciona ? null : { seccion, nombre: d.nombre });
      if (funciona) aplicar();
    });
  const avisoNoFunciona = (seccion: string) =>
    noFunciona?.seccion === seccion && <Aviso>{t("audio.noFunciona", { nombre: noFunciona.nombre })}</Aviso>;
  // Los de ejemplo también se desconectan al simularlo.
  const conectados = (lista: Dispositivo[], falta: boolean) =>
    falta ? [] : simulado === "sinAuricular" ? lista.filter((d) => !d.id.endsWith("auricular")) : lista;
  const salidas = conectados(dispositivos.salidas, faltaParlante);
  const microfonos = conectados(dispositivos.microfonos, faltaMicrofono);

  const salidaLlamadas = resolverDispositivo(preferencias.llamadas.salida, salidas, reales);
  const salidaAvisos = resolverDispositivo(preferencias.avisos.salida, salidas, reales);
  const micro = resolverDispositivo(preferencias.microfono.dispositivo, microfonos, reales);

  // El segundo dispositivo del timbre: uno distinto del de Avisos.
  const segundo = preferencias.timbreTambienEn;
  const principal = salidaAvisos.enUso === PREDETERMINADO ? salidaDelSistema : salidaAvisos.enUso;
  const otrasSalidas = salidas.filter((d) => d.id !== principal);
  const segundoEnUso = otrasSalidas.find((d) => d.id === segundo?.id)?.id;
  const segundoFalta = !!segundo && !salidas.some((d) => d.id === segundo.id);
  const conSegundo = !soloAvisos && eligeSalida && !!segundoEnUso;

  // Suena por un reemplazo: el que usaba se desconectó y no eligió otro.
  const enReemplazo: Record<Canal, boolean> = {
    llamadas: salidaLlamadas.falta || reemplazos.llamadas?.elegido === preferencias.llamadas.salida.id,
    avisos: salidaAvisos.falta || reemplazos.avisos?.elegido === preferencias.avisos.salida.id,
  };
  const muestra = useMuestra(
    {
      llamadas: [salidaLlamadas.enUso],
      avisos: conSegundo ? [salidaAvisos.enUso, segundoEnUso] : [salidaAvisos.enUso],
    },
    enReemplazo,
    aplicativo
  );
  const prueba = usePruebaMicrofono(micro.enUso, actualizar, muestra.escucharVoz);

  // Una prueba a la vez: si no, la muestra se graba en la del micrófono.
  const probarCanal = (id: Canal) => {
    prueba.cancelar();
    muestra.probar(id);
  };

  // La prueba del micrófono es sin una llamada en curso: si entra o arranca
  // una, se corta sin escucharse.
  const { cancelar: cancelarPrueba } = prueba;
  const { detener: detenerMuestra, sonando: sonandoMuestra } = muestra;
  useEffect(() => {
    if (!vozEnCurso) return;
    cancelarPrueba();
    if (sonandoMuestra === "voz") detenerMuestra();
  }, [vozEnCurso, cancelarPrueba, detenerMuestra, sonandoMuestra]);

  const canal = (id: Canal, icono: LucideIcon, salida: { enUso: string; falta: boolean }) => {
    const { volumen, salida: elegida } = preferencias[id];
    const sonando = muestra.sonando === id;
    return (
      <section className="flex flex-col gap-2" aria-label={t(`audio.${id}.titulo`)} data-testid={`audio-${id}`}>
        <Titulo icono={icono} titulo={t(`audio.${id}.titulo`)} ayuda={t(`audio.${id}.ayuda`)} />
        <ControlVolumen
          de={id}
          valor={volumen}
          icono={volumen < VOLUMEN_NORMAL ? Volume1 : Volume2}
          enReemplazo={enReemplazo[id]}
          onCambio={(v) => cambiarCanal(id, { volumen: v })}
          // Al soltar el de Avisos suena una muestra, para dejarlo bien sin
          // esperar a que entre una interacción. El de Llamadas no: puede
          // haber un cliente hablando.
          onSoltar={id === "avisos" ? () => probarCanal(id) : undefined}
        />
        <div className="flex items-center gap-2">
          {eligeSalida && (
            <SelectorDispositivo
              etiqueta={t(`audio.${id}.salida`)}
              enUso={salida.enUso}
              falta={salida.falta ? elegida : undefined}
              opciones={salidas}
              onElegir={(d) => elegir(id, "salida", d, () => cambiarCanal(id, { salida: d }))}
            />
          )}
          <BotonProbar
            icono={sonando ? Square : Play}
            texto={t(sonando ? "audio.detener" : "audio.probar")}
            etiqueta={sonando ? undefined : t(`audio.${id}.probar`)}
            deshabilitado={faltaParlante}
            onClick={() => (sonando ? muestra.detener() : probarCanal(id))}
          />
        </div>
        {avisoNoFunciona(id)}
        {faltaParlante ? (
          <Aviso>{t("audio.conexion.falta.parlante")}</Aviso>
        ) : (
          eligeSalida && salida.falta && <Aviso>{t("audio.desconectado", { nombre: elegida.nombre })}</Aviso>
        )}
      </section>
    );
  };

  return (
    <div className="flex flex-col gap-4" data-testid="panel-audio">
      {!soloAvisos && (
        <>
          {canal("llamadas", Headphones, salidaLlamadas)}
          <Separator />
        </>
      )}
      {canal("avisos", BellRing, salidaAvisos)}
      {!soloAvisos && eligeSalida && (
        <div className="flex flex-col gap-2" data-testid="audio-segundo-timbre">
          <div className="flex items-center justify-between gap-3">
            <Label htmlFor="audio-segundo-timbre" className="font-normal">
              {t("audio.segundo.titulo")}
            </Label>
            <Switch
              id="audio-segundo-timbre"
              checked={!!segundo}
              disabled={!segundo && otrasSalidas.length === 0}
              onCheckedChange={(si) => cambiarSegundoTimbre(si ? otrasSalidas[0] : null)}
            />
          </div>
          {segundo && (otrasSalidas.length > 0 || segundoFalta) && (
            <SelectorDispositivo
              etiqueta={t("audio.segundo.elegir")}
              enUso={segundoEnUso ?? ""}
              falta={segundoFalta ? segundo : undefined}
              opciones={otrasSalidas}
              sinPredeterminado
              onElegir={(d) => elegir("segundo", "salida", d, () => cambiarSegundoTimbre(d))}
            />
          )}
          {!segundo && otrasSalidas.length === 0 && (
            <p className="text-xs text-muted-foreground">{t("audio.segundo.noHay")}</p>
          )}
          {avisoNoFunciona("segundo")}
          {segundoFalta && <Aviso>{t("audio.segundo.desconectado", { nombre: segundo.nombre })}</Aviso>}
          {segundo && !segundoFalta && !segundoEnUso && <Aviso>{t("audio.segundo.repetido")}</Aviso>}
        </div>
      )}
      {!eligeSalida && <p className="text-xs text-muted-foreground">{t("audio.sinSalida")}</p>}
      {!soloAvisos && (
        <>
          <Separator />
          <section className="flex flex-col gap-2" aria-label={t("audio.microfono.titulo")} data-testid="audio-microfono">
            <Titulo icono={Mic} titulo={t("audio.microfono.titulo")} ayuda={t("audio.microfono.ayuda")} />
            <ControlVolumen
              de="microfono"
              valor={preferencias.microfono.volumen}
              icono={Mic}
              onCambio={(v) => cambiarMicrofono({ volumen: v })}
            />
            <div className="flex items-center gap-2">
              <SelectorDispositivo
                etiqueta={t("audio.microfono.elegir")}
                enUso={micro.enUso}
                falta={micro.falta ? preferencias.microfono.dispositivo : undefined}
                opciones={microfonos}
                onElegir={(d) => elegir("microfono", "microfono", d, () => cambiarMicrofono({ dispositivo: d }))}
              />
              {prueba.probando ? (
                <BotonProbar icono={Ear} texto={t("audio.microfono.escucharme")} onClick={prueba.terminar} />
              ) : muestra.sonando === "voz" ? (
                <BotonProbar icono={Square} texto={t("audio.detener")} onClick={muestra.detener} />
              ) : (
                <BotonProbar
                  icono={Play}
                  texto={t("audio.probar")}
                  etiqueta={t("audio.microfono.probar")}
                  deshabilitado={faltaMicrofono || vozEnCurso}
                  onClick={() => {
                    muestra.detener();
                    prueba.empezar();
                  }}
                />
              )}
            </div>
            {vozEnCurso && !faltaMicrofono && (
              <p className="text-xs text-muted-foreground" data-testid="audio-microfono-en-llamada">
                {t("audio.microfono.enLlamada")}
              </p>
            )}
            {avisoNoFunciona("microfono")}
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
            {muestra.sonando === "voz" && (
              <p role="status" className="text-xs text-muted-foreground">{t("audio.microfono.escuchando")}</p>
            )}
            {prueba.error && <Aviso>{t(`audio.microfono.error.${prueba.error}`)}</Aviso>}
            {faltaMicrofono && <Aviso>{t("audio.conexion.falta.microfono")}</Aviso>}
            {!faltaMicrofono && micro.falta && <Aviso>{t("audio.desconectado", { nombre: preferencias.microfono.dispositivo.nombre })}</Aviso>}
          </section>
        </>
      )}

      {/* Solo para probar el mock: qué pasa al desconectar, sin desenchufar nada. */}
      {!soloAvisos && (
        <div className="flex flex-col gap-2 rounded-lg border border-dashed p-2.5" data-testid="audio-simular">
          <span className="text-xs font-medium text-muted-foreground">{t("audio.simular.titulo")}</span>
          <div className="flex flex-wrap gap-1.5">
            {([null, "sinAuricular", "sinMicrofono", "sinParlante", "sinNada"] as const).map((que) => (
              <Button
                key={que ?? "todo"}
                variant={simulado === que ? "secondary" : "outline"}
                size="sm"
                aria-pressed={simulado === que}
                onClick={() => simular(que)}
              >
                {t(`audio.simular.${que ?? "todo"}`)}
              </Button>
            ))}
          </div>
        </div>
      )}

      <div className="flex items-center justify-end gap-3 border-t pt-3">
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
  falta,
  sinPredeterminado = false,
  onElegir,
}: {
  etiqueta: string;
  enUso: string;
  opciones: Dispositivo[];
  /** El elegido, si está desconectado: se ve como tal y se puede cambiar por otro. */
  falta?: Dispositivo;
  /** Solo dispositivos puntuales, sin «Predeterminado». */
  sinPredeterminado?: boolean;
  onElegir: (d: Dispositivo) => void;
}) {
  const t = useT();
  return (
    <Select
      value={falta?.id ?? enUso}
      onValueChange={(id) => onElegir(opciones.find((d) => d.id === id) ?? { id: PREDETERMINADO, nombre: "" })}
    >
      <SelectTrigger
        className="w-full min-w-0 flex-1"
        aria-label={etiqueta}
        // Ctrl/⌘+Enter es atender: que no abra además esta lista.
        onKeyDown={(e) => {
          if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) e.preventDefault();
        }}
      >
        <SelectValue placeholder={t("audio.segundo.elegirOtro")} />
      </SelectTrigger>
      <SelectContent position="popper" className="max-w-80">
        {!sinPredeterminado && <SelectItem value={PREDETERMINADO}>{t("audio.predeterminado")}</SelectItem>}
        {falta && (
          <SelectItem value={falta.id} disabled>
            {t("audio.noConectado", { nombre: falta.nombre })}
          </SelectItem>
        )}
        {opciones.map((d) => (
          <SelectItem key={d.id} value={d.id}>
            {d.nombre}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

function BotonProbar({
  icono: Icono,
  texto,
  etiqueta,
  deshabilitado,
  onClick,
}: {
  icono: LucideIcon;
  texto: string;
  etiqueta?: string;
  deshabilitado?: boolean;
  onClick: () => void;
}) {
  return (
    <Button variant="outline" onClick={onClick} disabled={deshabilitado} aria-label={etiqueta} className="w-30 shrink-0">
      <Icono />
      {texto}
    </Button>
  );
}

// Los tres con la misma escala, de 0 a 200, con la marca de 100 (lo normal) al
// medio. El control se frena en su mínimo: nunca llega a cero.
function ControlVolumen({
  de,
  valor,
  icono: Icono,
  enReemplazo = false,
  onCambio,
  onSoltar,
}: {
  de: Canal | "microfono";
  valor: number;
  icono: LucideIcon;
  /** Suena por un reemplazo, que no pasa de 100 (ver volumenAplicado). */
  enReemplazo?: boolean;
  onCambio: (v: number) => void;
  onSoltar?: () => void;
}) {
  const t = useT();
  const { minimo, bajo } = LIMITES[de];
  return (
    <>
      <div className="flex items-center gap-3">
        <Icono aria-hidden className="size-4 shrink-0 text-muted-foreground" />
        <div className="relative flex-1">
          <span
            aria-hidden
            className="absolute inset-y-2 left-1/2 w-px bg-foreground/40"
          />
          <Slider
            min={0}
            max={VOLUMEN_MAXIMO}
            step={5}
            value={[valor]}
            onValueChange={([v]) => onCambio(Math.max(minimo, v))}
            onValueCommit={onSoltar}
            aria-label={t(`audio.${de}.volumen`)}
            aria-valuetext={`${valor} %`}
          />
        </div>
        <span className="w-11 shrink-0 text-right text-sm tabular-nums" data-testid={`audio-${de}-valor`}>
          {valor} %
        </span>
      </div>
      {valor <= bajo && <Aviso>{t(`audio.${de}.bajo`)}</Aviso>}
      {valor > VOLUMEN_NORMAL &&
        (enReemplazo ? (
          <Aviso>{t("audio.sinAmplificar")}</Aviso>
        ) : (
          <p className="text-xs text-muted-foreground">{t(`audio.${de}.alto`)}</p>
        ))}
    </>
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
