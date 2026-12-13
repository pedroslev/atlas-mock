"use client";

import { useState } from "react";
import { CircleCheck, Clock } from "lucide-react";
import { IconoCriticidad } from "@/components/notificaciones/criticidad";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import {
  adelantarReloj,
  atender,
  atenderCaso,
  casosActivos,
  cerrarCasos,
  comentar,
  minutosDesde,
  nombreDe,
  resolver,
  sinAtender,
  USUARIO_ACTUAL_ID,
  useActivas,
  type Notificacion,
  type Vuelta,
} from "@/lib/notificaciones";
import { simularDisparo, useAlertas } from "@/lib/alertas";
import { useLocale, useT } from "@/lib/i18n";

// Las automáticas (ATLAS-1712): en qué están y quién se ocupó. Lo usan el
// panel, los avisos flotantes y «Ver activas» de la pantalla Alertas.

export function useHora() {
  const { locale } = useLocale();
  return (iso: string) => {
    const d = new Date(iso);
    return new Intl.DateTimeFormat(locale, {
      ...(d.toDateString() === new Date().toDateString() ? {} : { day: "2-digit", month: "2-digit" }),
      hour: "2-digit",
      minute: "2-digit",
    }).format(d);
  };
}

function useQuien() {
  const t = useT();
  return (id: string) => (id === USUARIO_ACTUAL_ID ? t("alertas.situacion.vos") : nombreDe(id));
}

/** En qué está, en pocas palabras. */
export function EstadoSituacion({ n, ahora }: { n: Notificacion; ahora: number }) {
  const t = useT();
  const hora = useHora();
  const quien = useQuien();
  const s = n.situacion;
  if (!s) return null;
  // Un agente no ve cómo se está resolviendo.
  if (n.soloAviso)
    return s.fin ? <Badge variant="outline" className="text-muted-foreground">{t("alertas.situacion.terminada")}</Badge> : null;
  const cantidad = s.fin ? s.casos.length : casosActivos(n).length;
  const casos = cantidad > 1 && <span className="font-medium text-foreground">{t("alertas.situacion.casos", { n: cantidad })}</span>;
  if (sinAtender(n))
    return (
      <>
        {casos}
        <Badge variant={s.insistio ? "destructive" : "outline"}>
          {minutosDesde(s.inicio, ahora) === 0
            ? t("notificaciones.panel.sinAtender")
            : t("alertas.situacion.sinAtender", { n: minutosDesde(s.inicio, ahora) })}
        </Badge>
      </>
    );
  return (
    <>
      {casos}
      {s.atendida && (
        <span className="flex items-center gap-1 text-foreground">
          <CircleCheck className="size-3 text-success" />
          {t("alertas.situacion.atendio", { nombre: quien(s.atendida.usuarioId), hora: hora(s.atendida.cuando) })}
        </span>
      )}
      {s.fin && !s.atendida && <span>{t("alertas.situacion.nadie")}</span>}
      {s.fin && <Badge variant="outline" className="text-muted-foreground">{t("alertas.situacion.terminada")}</Badge>}
    </>
  );
}

/** Todo lo que fue pasando, en orden. */
export function Recorrido({ n }: { n: Notificacion }) {
  const t = useT();
  const hora = useHora();
  const quien = useQuien();
  const s = n.situacion;
  if (!s || n.soloAviso) return null;
  const agentes = n.destinatarios.filter((d) => d.casosPropios).length;
  const pasos: { cuando: string; texto: string; detalle?: string }[] = [];
  const comienzo = (s.anteriores[0] ?? s).inicio;
  const vueltas = [...s.anteriores, s];
  // Los del primer aviso ya están en el mensaje.
  for (const c of s.casos) {
    if (c.inicio > comienzo) pasos.push({ cuando: c.inicio, texto: t("alertas.recorrido.caso", { nombre: c.sobre }) });
    // Si se atendieron todos juntos, alcanza con el paso general.
    if (c.atendido && !vueltas.some((v) => v.atendida?.cuando === c.atendido?.cuando))
      pasos.push({ cuando: c.atendido.cuando, texto: t("alertas.recorrido.atendioCaso", { nombre: quien(c.atendido.usuarioId), caso: c.sobre }) });
    if (c.fin && c.fin !== s.fin?.cuando && c.fin !== c.atendido?.cuando)
      pasos.push({
        cuando: c.fin,
        texto: c.cerradoPor
          ? t("alertas.recorrido.cerroCaso", { nombre: quien(c.cerradoPor), caso: c.sobre })
          : t("alertas.recorrido.casoFin", { nombre: c.sobre }),
      });
  }
  const deVuelta = (v: Vuelta, i: number) => {
    pasos.push({ cuando: v.inicio, texto: t(i === 0 ? "alertas.recorrido.aviso" : "alertas.recorrido.volvio", { nombres: n.destinatarios.filter((d) => !d.casosPropios).map((d) => quien(d.usuarioId)).join(", ") }) });
    if (v.insistio) pasos.push({ cuando: v.insistio, texto: t(`alertas.recorrido.insistio.${s.insistencia}`) });
    if (v.mailEnviado) pasos.push({ cuando: v.mailEnviado, texto: t("alertas.recorrido.mail") });
    if (v.mailSinAtender) pasos.push({ cuando: v.mailSinAtender, texto: t("alertas.recorrido.mailSinAtender") });
    // Atendidos todos de antes, la vuelta no suma un paso propio.
    if (v.atendida && !vueltas.slice(0, i).some((x) => x.atendida?.cuando === v.atendida?.cuando))
      pasos.push({
        cuando: v.atendida.cuando,
        texto: t("alertas.recorrido.atendio", { nombre: quien(v.atendida.usuarioId) }),
        detalle: v.atendida.comentario,
      });
  };
  vueltas.forEach(deVuelta);
  if (agentes > 0) pasos.push({ cuando: comienzo, texto: t("alertas.recorrido.agentes", { n: agentes }) });
  // La que termina al atenderla ya lo dice en el paso anterior.
  if (s.fin && s.fin.motivo !== "atendida")
    pasos.push({
      cuando: s.fin.cuando,
      texto: t(`alertas.recorrido.fin.${s.fin.motivo}`, {
        n: minutosDesde(comienzo, Date.parse(s.fin.cuando)),
        nombre: quien(s.casos.find((c) => c.fin === s.fin?.cuando)?.cerradoPor ?? ""),
      }),
      detalle: s.atendida ? undefined : t("alertas.situacion.nadie"),
    });
  return (
    <ol className="flex flex-col gap-2 text-sm" data-testid="situacion-recorrido">
      {pasos
        .sort((a, b) => Date.parse(a.cuando) - Date.parse(b.cuando))
        .map((p, i) => (
          <li key={i} className="flex gap-3">
            <span className="shrink-0 text-xs leading-5 text-muted-foreground tabular-nums">{hora(p.cuando)}</span>
            <span className="flex min-w-0 flex-col">
              {p.texto}
              {p.detalle && <span className="text-muted-foreground">{p.detalle}</span>}
            </span>
          </li>
        ))}
    </ol>
  );
}

/** Atender, con comentario opcional; quien la atendió lo puede sumar después. */
export function Atender({ n }: { n: Notificacion }) {
  const t = useT();
  const [comentario, setComentario] = useState("");
  const s = n.situacion;
  if (!s || n.soloAviso) return null;
  const pendiente = sinAtender(n);
  const sumar = s.atendida?.usuarioId === USUARIO_ACTUAL_ID && !s.atendida.comentario;
  if (!pendiente && !sumar) return null;
  return (
    <form
      className="flex gap-2"
      onSubmit={(e) => {
        e.preventDefault();
        if (pendiente) atender(n.id, comentario);
        else if (comentario.trim()) comentar(n.id, comentario);
      }}
    >
      <Input
        value={comentario}
        onChange={(e) => setComentario(e.target.value)}
        maxLength={200}
        placeholder={t("alertas.atender.comentario")}
        aria-label={t("alertas.atender.comentario")}
        data-testid="situacion-comentario"
      />
      <Button type="submit" variant={pendiente ? "default" : "outline"} disabled={!pendiente && !comentario.trim()} data-testid="situacion-atender">
        {t(pendiente ? "alertas.atender.boton" : "alertas.atender.agregar")}
      </Button>
    </form>
  );
}

/** Solo para probar el mock: lo que en la vida real hacen el tiempo y los demás. */
export function SimularSituacion({ n, onCerrar }: { n: Notificacion; onCerrar: () => void }) {
  const t = useT();
  const alerta = useAlertas().find((a) => a.id === n.situacion?.alertaId);
  const s = n.situacion;
  if (!s || s.fin) return null;
  // Con el panel cerrado, para ver cómo cambia el aviso en pantalla.
  const luego = (hacer: () => void) => {
    onCerrar();
    setTimeout(hacer, 2000);
  };
  return (
    <div className="flex flex-col gap-2 rounded-xl border border-dashed p-3 text-xs text-muted-foreground">
      {t("alertas.simular.titulo")}
      <span className="flex flex-wrap gap-2">
        {!s.atendida && !s.insistio && !s.mailSinAtender && (
          <Button size="sm" variant="outline" onClick={() => luego(() => adelantarReloj(n.id))} data-testid="simular-tiempo">
            <Clock />
            {t("alertas.simular.tiempo")}
          </Button>
        )}
        {!s.atendida && (
          <Button size="sm" variant="outline" onClick={() => luego(() => atender(n.id, "", "ag-5"))} data-testid="simular-otro">
            {t("alertas.simular.otro", { nombre: nombreDe("ag-5") })}
          </Button>
        )}
        {alerta && (
          <Button size="sm" variant="outline" onClick={() => luego(() => simularDisparo(alerta, t))} data-testid="simular-otro-caso">
            {t("alertas.simular.otroCaso")}
          </Button>
        )}
        {!s.instantanea && casosActivos(n).length > 1 && (
          <Button size="sm" variant="outline" onClick={() => luego(() => resolver(n.id, true))} data-testid="simular-termina-uno">
            {t("alertas.simular.terminaUno")}
          </Button>
        )}
        {!s.instantanea && (
          <Button size="sm" variant="outline" onClick={() => luego(() => resolver(n.id))} data-testid="simular-resuelve">
            {t("alertas.simular.resuelve")}
          </Button>
        )}
      </span>
    </div>
  );
}

/** «Ver activas» de una alerta: lo que está pasando ahora, atendido o no. */
export function ActivasDialog({ alerta, onClose }: { alerta: { id: string; nombre: string } | null; onClose: () => void }) {
  return (
    <Dialog open={alerta !== null} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="sm:max-w-xl">{alerta && <Activas alerta={alerta} />}</DialogContent>
    </Dialog>
  );
}

function Activas({ alerta }: { alerta: { id: string; nombre: string } }) {
  const t = useT();
  const hora = useHora();
  const quien = useQuien();
  const [ahora] = useState(() => Date.now());
  const activas = useActivas(alerta.id);
  const casos = activas.flatMap(casosActivos);
  const faltan = casos.filter((c) => !c.atendido).length;
  return (
    <>
      <DialogHeader>
        <DialogTitle>{alerta.nombre}</DialogTitle>
        <DialogDescription>{t("alertas.activas.descripcion")}</DialogDescription>
      </DialogHeader>
      {casos.length === 0 && <p className="py-6 text-center text-sm text-muted-foreground">{t("alertas.activas.vacio")}</p>}
      {casos.length > 0 && (
        <div className="flex flex-wrap items-center gap-2 text-sm">
          <span className="flex-1 text-muted-foreground" data-testid="activas-resumen">
            {t("alertas.activas.resumen", { n: casos.length, faltan })}
          </span>
          {faltan > 0 && (
            <Button size="sm" onClick={() => activas.forEach((n) => atender(n.id))} data-testid="activas-atender-todas">
              {t("alertas.activas.atenderTodas", { n: faltan })}
            </Button>
          )}
          <Button size="sm" variant="outline" onClick={() => activas.forEach((n) => cerrarCasos(n.id))} data-testid="activas-cerrar-todas">
            {t("alertas.activas.cerrarTodas", { n: casos.length })}
          </Button>
        </div>
      )}
      <div className="flex max-h-[60vh] flex-col gap-4 overflow-y-auto" data-testid="activas">
        {activas.map((n) => (
          <section key={n.id} className="flex flex-col gap-3">
            <ul className="divide-y rounded-lg border">
              {/* Primero lo que nadie atendió. */}
              {casosActivos(n)
                .sort((a, b) => Number(!!a.atendido) - Number(!!b.atendido))
                .map((c) => (
                  <li key={`${c.inicio}-${c.sobre}`} className="flex items-center gap-3 p-3 text-sm" data-testid="activa-caso">
                    <IconoCriticidad criticidad={n.criticidad} />
                    <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                      <span>
                        <b className="font-medium">{c.sobre}</b>
                        {c.donde && ` · ${c.donde}`}
                      </span>
                      <span className="text-xs text-muted-foreground">{c.hechos.join(" ")}</span>
                      <span className="flex items-center gap-1 text-xs">
                        {c.atendido ? (
                          <>
                            <CircleCheck className="size-3 text-success" />
                            {t("alertas.situacion.atendio", { nombre: quien(c.atendido.usuarioId), hora: hora(c.atendido.cuando) })}
                          </>
                        ) : (
                          t("alertas.situacion.sinAtender", { n: minutosDesde(c.inicio, ahora) })
                        )}
                      </span>
                    </span>
                    {!c.atendido && (
                      <Button size="sm" onClick={() => atenderCaso(n.id, c.inicio, c.sobre)} data-testid="activa-atender">
                        {t("alertas.atender.boton")}
                      </Button>
                    )}
                    <Button size="sm" variant="outline" onClick={() => cerrarCasos(n.id, c)} data-testid="activa-cerrar">
                      {t("alertas.activas.cerrar")}
                    </Button>
                  </li>
                ))}
            </ul>
            {!sinAtender(n) && <Atender n={n} />}
            <details className="text-sm">
              <summary className="cursor-pointer text-muted-foreground">{t("alertas.activas.recorrido")}</summary>
              <div className="pt-2">
                <Recorrido n={n} />
              </div>
            </details>
          </section>
        ))}
      </div>
    </>
  );
}
