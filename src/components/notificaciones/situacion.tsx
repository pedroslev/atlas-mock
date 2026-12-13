"use client";

import { useState } from "react";
import { CircleCheck, Clock } from "lucide-react";
import { IconoCriticidad } from "@/components/notificaciones/criticidad";
import { MensajeEnriquecido } from "@/components/notificaciones/editor-enriquecido";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import {
  adelantarReloj,
  atender,
  casosActivos,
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
  if (!s) return null;
  const pasos: { cuando: string; texto: string; detalle?: string }[] = [];
  const comienzo = (s.anteriores[0] ?? s).inicio;
  // Los del primer aviso ya están en el mensaje.
  for (const c of s.casos) {
    if (c.inicio > comienzo) pasos.push({ cuando: c.inicio, texto: t("alertas.recorrido.caso", { nombre: c.sobre }) });
    if (c.fin && c.fin !== s.fin?.cuando) pasos.push({ cuando: c.fin, texto: t("alertas.recorrido.casoFin", { nombre: c.sobre }) });
  }
  const deVuelta = (v: Vuelta, i: number) => {
    pasos.push({ cuando: v.inicio, texto: t(i === 0 ? "alertas.recorrido.aviso" : "alertas.recorrido.volvio", { nombres: n.destinatarios.map((d) => quien(d.usuarioId)).join(", ") }) });
    if (v.insistio) pasos.push({ cuando: v.insistio, texto: t(`alertas.recorrido.insistio.${s.insistencia}`) });
    if (v.mailEnviado) pasos.push({ cuando: v.mailEnviado, texto: t("alertas.recorrido.mail") });
    if (v.mailSinAtender) pasos.push({ cuando: v.mailSinAtender, texto: t("alertas.recorrido.mailSinAtender") });
    if (v.atendida)
      pasos.push({
        cuando: v.atendida.cuando,
        texto: t("alertas.recorrido.atendio", { nombre: quien(v.atendida.usuarioId) }),
        detalle: v.atendida.comentario,
      });
  };
  [...s.anteriores, s].forEach(deVuelta);
  // La que termina al atenderla ya lo dice en el paso anterior.
  if (s.fin && s.fin.motivo !== "atendida")
    pasos.push({
      cuando: s.fin.cuando,
      texto: t(`alertas.recorrido.fin.${s.fin.motivo}`, { n: minutosDesde(comienzo, Date.parse(s.fin.cuando)) }),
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
  if (!s) return null;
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
  const [ahora] = useState(() => Date.now());
  // Primero lo que nadie atendió.
  const activas = useActivas(alerta.id).sort((a, b) => Number(!!a.situacion?.atendida) - Number(!!b.situacion?.atendida));
  return (
    <>
      <DialogHeader>
        <DialogTitle>{alerta.nombre}</DialogTitle>
        <DialogDescription>{t("alertas.activas.descripcion")}</DialogDescription>
      </DialogHeader>
      <ul className="flex max-h-[60vh] flex-col gap-3 overflow-y-auto" data-testid="activas">
        {activas.length === 0 && <li className="py-6 text-center text-sm text-muted-foreground">{t("alertas.activas.vacio")}</li>}
        {activas.map((n) => (
          <li key={n.id} className="flex flex-col gap-3 rounded-lg border p-3">
            <div className="flex items-start gap-2">
              <IconoCriticidad criticidad={n.criticidad} />
              <span className="min-w-0 flex-1">
                <MensajeEnriquecido html={n.html} />
              </span>
              <span className="flex shrink-0 items-center gap-2 text-xs">
                {sinAtender(n) && <EstadoSituacion n={n} ahora={ahora} />}
              </span>
            </div>
            <Recorrido n={n} />
            <Atender n={n} />
          </li>
        ))}
      </ul>
    </>
  );
}
