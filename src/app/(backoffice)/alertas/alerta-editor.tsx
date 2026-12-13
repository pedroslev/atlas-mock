"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Lock, Plus, Trash2 } from "lucide-react";
import { ListaSeleccionable, opcionesDeCampanias, type Opcion } from "@/components/asignacion/lista-seleccionable";
import { IconoCriticidad } from "@/components/notificaciones/criticidad";
import { MensajeRepetido } from "@/components/layout/campos-unicos";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  ALCANCES,
  condicionDe,
  ESTADOS_FIJOS,
  fraseAviso,
  fraseCuando,
  gruposFeriados,
  guardarAlerta,
  indicadorDe,
  indicadoresDe,
  nuevaCondicion,
  useAlertas,
  VIGILA,
  type Alcance,
  type Alerta,
  type Condicion,
  type Insistencia,
  type Operador,
  type Unidad,
  type Vigila,
} from "@/lib/alertas";
import { seRepite } from "@/lib/campos-unicos";
import { useT } from "@/lib/i18n";
import { agentes, estadosAuxiliares, gruposTrabajo, proyectos } from "@/lib/mock-data";
import { CRITICIDADES, type Criticidad } from "@/lib/notificaciones";
import { cn } from "@/lib/utils";
import { BusinessHoursEditor } from "../proyectos/business-hours-editor";

function opcionesDe(tipo: Alcance["tipo"]): Opcion[] {
  if (tipo === "grupos") return gruposTrabajo.map((g) => ({ id: g.id, nombre: g.nombre }));
  if (tipo === "proyectos") return proyectos.map((p) => ({ id: p.id, nombre: p.nombre }));
  if (tipo === "campanias") return opcionesDeCampanias();
  return [];
}

const PERSONAS: Opcion[] = agentes
  .filter((a) => a.habilitado)
  .map((a) => ({ id: a.id, nombre: a.nombre, detalle: a.email }));

/** Selector corto: opciones con su texto ya resuelto. */
function Elegir<T extends string>({
  valor,
  onChange,
  opciones,
  etiqueta,
  className,
  testid,
}: {
  valor: T;
  onChange: (v: T) => void;
  opciones: { id: T; texto: string }[];
  etiqueta: string;
  className?: string;
  testid?: string;
}) {
  return (
    <Select value={valor} onValueChange={(v) => onChange(v as T)}>
      <SelectTrigger aria-label={etiqueta} className={className} data-testid={testid}>
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        {opciones.map((o) => (
          <SelectItem key={o.id} value={o.id}>
            {o.texto}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

function Numero({
  valor,
  onChange,
  minimo,
  etiqueta,
  testid,
}: {
  valor: number;
  onChange: (n: number) => void;
  minimo: number;
  etiqueta: string;
  testid?: string;
}) {
  return (
    <Input
      type="number"
      min={minimo}
      step={1}
      value={Number.isNaN(valor) ? "" : valor}
      onChange={(e) => onChange(e.target.value === "" ? NaN : Number(e.target.value))}
      aria-label={etiqueta}
      aria-invalid={!valido(valor, minimo)}
      className="w-16"
      data-testid={testid}
    />
  );
}
const valido = (n: number, minimo: number) => Number.isInteger(n) && n >= minimo;
const minimoDe = (c: Condicion) => (indicadorDe(c.indicador).tipo === "tiempo" ? 1 : 0);

export function AlertaEditor({ inicial, existente = false }: { inicial: Alerta; existente?: boolean }) {
  const t = useT();
  const router = useRouter();
  const otras = useAlertas().filter((a) => a.id !== inicial.id || !existente);
  const [a, setA] = useState(inicial);
  const [conOtras, setConOtras] = useState(inicial.otrasPersonas.length > 0);
  const cambiar = (parte: Partial<Alerta>) => setA((x) => ({ ...x, ...parte }));
  const cambiarCondicion = (id: string, parte: Partial<Condicion>) =>
    setA((x) => ({ ...x, condiciones: x.condiciones.map((c) => (c.id === id ? { ...c, ...parte } : c)) }));

  const repetido = seRepite(a.nombre, otras.map((x) => x.nombre));
  const claves = a.condiciones.map((c) => [c.indicador, c.estado, c.operador].join());
  const falta =
    !a.nombre.trim()
      ? "nombre"
      : a.condiciones.some((c) => !valido(c.valor, minimoDe(c))) ||
          !valido(a.sostiene, 0) ||
          (a.insistencia !== "no" && !valido(a.minutosInsistir, 1))
        ? "valor"
        : new Set(claves).size < claves.length
          ? "repetida"
          : a.alcance.tipo !== "todos" && a.alcance.ids.length === 0
            ? "alcance"
            : conOtras && a.otrasPersonas.length === 0
              ? "personas"
              : null;

  function confirmar() {
    guardarAlerta({
      ...a,
      id: existente ? a.id : `al-${Date.now()}`,
      nombre: a.nombre.trim(),
      otrasPersonas: conOtras ? a.otrasPersonas : [],
      feriadosId: a.horario === "propio" ? a.feriadosId : undefined,
    });
    router.push("/alertas");
  }

  const vista = { ...a, otrasPersonas: conOtras ? a.otrasPersonas : [] };

  return (
    <div className="flex flex-col gap-6 pb-10">
      <PageHeader
        title={existente ? inicial.nombre : t("alertas.nueva")}
        backHref="/alertas"
        actions={
          <>
            {falta && (
              <span className="text-xs text-muted-foreground" data-no-vigilar data-testid="alerta-falta">
                {t(`alertas.falta.${falta}`)}
              </span>
            )}
            <Button variant="outline" asChild>
              <Link href="/alertas">{t("common.acciones.cancelar")}</Link>
            </Button>
            <Button disabled={falta !== null || repetido} onClick={confirmar} data-guarda-cambios data-testid="alerta-confirmar">
              {t(existente ? "common.acciones.confirmar" : "alertas.crear")}
            </Button>
          </>
        }
      />

      {/* La regla dicha en palabras: se rearma con cada cambio. */}
      <p
        className="rounded-xl border border-primary/30 bg-accent/60 px-4 py-3 text-sm leading-relaxed"
        aria-live="polite"
        data-testid="alerta-frase"
      >
        {fraseCuando(vista, t)} {fraseAviso(vista, t)}
      </p>

      <div className="flex max-w-md flex-col gap-1.5">
        <Label htmlFor="nombre">{t("alertas.nombre")}</Label>
        <Input
          id="nombre"
          value={a.nombre}
          maxLength={100}
          placeholder={t("alertas.nombre.placeholder")}
          aria-invalid={repetido}
          onChange={(e) => cambiar({ nombre: e.target.value })}
        />
        {repetido ? <MensajeRepetido /> : <span className="text-xs text-muted-foreground">{t("alertas.nombre.ayuda")}</span>}
      </div>

      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
        <div className="flex flex-col gap-6">
          <Card>
            <CardHeader>
              <CardTitle>{t("alertas.parte.que")}</CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col gap-4">
              <div className="flex flex-col gap-1.5">
                <div className="flex flex-wrap gap-2" role="radiogroup" aria-label={t("alertas.parte.que")}>
                  {VIGILA.map((v) => (
                    <Opcion3
                      key={v}
                      activa={a.vigila === v}
                      // Cambiar qué se vigila cambia los indicadores: se empieza de nuevo.
                      onClick={() =>
                        a.vigila !== v &&
                        cambiar({
                          vigila: v as Vigila,
                          condiciones: [nuevaCondicion(v)],
                          alcance: { tipo: "todos", ids: [] },
                          horario: v !== "campania" && a.horario === "campania" ? "siempre" : a.horario,
                        })
                      }
                      testid={`vigila-${v}`}
                    >
                      {t(`alertas.vigila.${v}`)}
                    </Opcion3>
                  ))}
                </div>
                <span className="text-xs text-muted-foreground">{t(`alertas.vigila.${a.vigila}.ayuda`)}</span>
              </div>

              <div className="flex flex-col gap-2 border-t pt-4">
                {a.condiciones.length > 1 ? (
                  <div className="flex flex-wrap items-center gap-2 text-sm">
                    {t(a.union === "todas" ? "alertas.union.antesVarias" : "alertas.union.antes")}
                    <Elegir
                      valor={a.union}
                      onChange={(union) => cambiar({ union })}
                      opciones={(["todas", "alguna"] as const).map((id) => ({ id, texto: t(`alertas.union.${id}`) }))}
                      etiqueta={t("alertas.union.antes")}
                      testid="alerta-union"
                    />
                    {t("alertas.union.despues")}
                  </div>
                ) : (
                  <span className="text-sm">{t("alertas.union.una")}</span>
                )}

                <ul className="flex flex-col gap-2">
                  {a.condiciones.map((c) => (
                    <FilaCondicion
                      key={c.id}
                      c={c}
                      vigila={a.vigila}
                      onCambiar={(parte) => cambiarCondicion(c.id, parte)}
                      onQuitar={
                        a.condiciones.length > 1
                          ? () => cambiar({ condiciones: a.condiciones.filter((x) => x.id !== c.id) })
                          : undefined
                      }
                    />
                  ))}
                </ul>
                <Button
                  variant="ghost"
                  size="sm"
                  className="w-fit"
                  onClick={() => cambiar({ condiciones: [...a.condiciones, nuevaCondicion(a.vigila)] })}
                  data-testid="condicion-agregar"
                >
                  <Plus />
                  {t("alertas.condicion.agregar")}
                </Button>
              </div>

              <div className="flex flex-wrap items-center gap-2 border-t pt-4 text-sm">
                <span>{t("alertas.sostiene.titulo")}</span>
                <Elegir
                  valor={a.sostiene === 0 ? "momento" : "tiempo"}
                  onChange={(v) => cambiar({ sostiene: v === "momento" ? 0 : 1 })}
                  opciones={(["momento", "tiempo"] as const).map((id) => ({ id, texto: t(`alertas.sostiene.${id}`) }))}
                  etiqueta={t("alertas.sostiene.titulo")}
                  testid="alerta-sostiene"
                />
                {a.sostiene !== 0 && (
                  <>
                    <Numero
                      valor={a.sostiene}
                      minimo={1}
                      // El 0 es «apenas se cumple»: acá se toma como vacío.
                      onChange={(n) => cambiar({ sostiene: n === 0 ? NaN : n })}
                      etiqueta={t("alertas.sostiene.tiempo")}
                    />
                    <ElegirUnidad valor={a.unidadSostiene} onChange={(unidadSostiene) => cambiar({ unidadSostiene })} />
                  </>
                )}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>{t("alertas.parte.alcance")}</CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col gap-3">
              <Elegir
                valor={a.alcance.tipo}
                onChange={(tipo) => cambiar({ alcance: { tipo, ids: [] } })}
                opciones={ALCANCES[a.vigila].map((id) => ({ id, texto: t(`alertas.alcance.${a.vigila}.${id}`) }))}
                etiqueta={t("alertas.parte.alcance")}
                className="w-full max-w-md"
                testid="alerta-alcance"
              />
              {a.alcance.tipo !== "todos" && (
                <ListaSeleccionable
                  key={a.alcance.tipo}
                  opciones={opcionesDe(a.alcance.tipo)}
                  elegidos={a.alcance.ids}
                  onChange={(ids) => cambiar({ alcance: { ...a.alcance, ids } })}
                  placeholder={t("alertas.alcance.buscar")}
                  vacio={t("alertas.alcance.sinResultados")}
                />
              )}
              {/* Una lista de campañas o de grupos a vigilar es fija. */}
              {(a.alcance.tipo === "todos" || a.vigila === "agente" || a.alcance.tipo === "proyectos") && (
                <span className="text-xs text-muted-foreground">{t("alertas.alcance.futuros")}</span>
              )}
            </CardContent>
          </Card>
        </div>

        <div className="flex flex-col gap-6">
          <Card>
            <CardHeader>
              <CardTitle>{t("alertas.parte.cuando")}</CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col gap-4">
              <div className="flex flex-col gap-1.5">
                <span className="text-sm font-medium">{t("alertas.horario")}</span>
                <Elegir
                  valor={a.horario}
                  onChange={(horario) => cambiar({ horario })}
                  opciones={(["siempre", "campania", "propio"] as const)
                    .filter((h) => h !== "campania" || a.vigila === "campania")
                    .map((id) => ({ id, texto: t(`alertas.horario.${id}`) }))}
                  etiqueta={t("alertas.horario")}
                  className="w-full"
                  testid="alerta-horario"
                />
                <span className="text-xs text-muted-foreground">{t(`alertas.horario.${a.horario}.ayuda`)}</span>
              </div>
              {/* Los feriados se eligen solo con horario propio: en «siempre» no
                  cortan y en el de la campaña son los de cada campaña. */}
              {a.horario === "propio" && (
                <>
                  <BusinessHoursEditor initialValue={a.horas} onChange={(horas) => cambiar({ horas })} />
                  <div className="flex flex-col gap-1.5">
                    <span className="text-sm font-medium">{t("alertas.feriados")}</span>
                    <Elegir
                      valor={a.feriadosId ?? "ninguno"}
                      onChange={(v) => cambiar({ feriadosId: v === "ninguno" ? undefined : v })}
                      opciones={[
                        { id: "ninguno", texto: t("alertas.feriados.ninguno") },
                        ...gruposFeriados.map((f) => ({ id: f.id, texto: t("alertas.feriados.grupo", { nombre: f.nombre }) })),
                      ]}
                      etiqueta={t("alertas.feriados")}
                      className="w-full"
                      testid="alerta-feriados"
                    />
                    <span className="text-xs text-muted-foreground">{t("alertas.feriados.ayuda")}</span>
                  </div>
                </>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>{t("alertas.parte.quien")}</CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col gap-3 text-sm">
              <div className="flex items-start gap-2">
                <Lock className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
                <span className="flex flex-col">
                  {t("alertas.quien.supervisan")}
                  <span className="text-xs text-muted-foreground">{t("alertas.quien.supervisan.ayuda")}</span>
                </span>
              </div>
              <label className="flex items-center gap-2">
                <Checkbox checked={conOtras} onCheckedChange={(v) => setConOtras(v === true)} data-testid="alerta-otras" />
                {t("alertas.quien.otras")}
              </label>
              {conOtras && (
                <ListaSeleccionable
                  opciones={PERSONAS}
                  elegidos={a.otrasPersonas}
                  onChange={(otrasPersonas) => cambiar({ otrasPersonas })}
                  placeholder={t("alertas.alcance.buscar")}
                  vacio={t("alertas.alcance.sinResultados")}
                />
              )}
              <label className="flex items-center gap-2">
                <Checkbox checked={a.porMail} onCheckedChange={(v) => cambiar({ porMail: v === true })} />
                {t("alertas.quien.mail")}
              </label>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>{t("alertas.parte.como")}</CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col gap-4">
              <div className="flex flex-col gap-1.5">
                <span className="text-sm font-medium">{t("alertas.criticidad")}</span>
                <div className="flex flex-wrap gap-2" role="radiogroup" aria-label={t("alertas.criticidad")}>
                  {CRITICIDADES.map((c: Criticidad) => (
                    <Opcion3
                      key={c}
                      activa={a.criticidad === c}
                      onClick={() =>
                        cambiar({
                          criticidad: c,
                          insistencia: c === "critica" && a.insistencia === "subir" ? "repetir" : a.insistencia,
                        })
                      }
                      testid={`criticidad-${c}`}
                    >
                      <IconoCriticidad criticidad={c} className="size-4" />
                      {t(`notificaciones.criticidad.${c}`)}
                    </Opcion3>
                  ))}
                </div>
              </div>
              <div className="flex flex-col gap-1.5">
                <span className="text-sm font-medium">{t("alertas.insistencia")}</span>
                <div className="flex flex-wrap items-center gap-2 text-sm">
                  <Elegir
                    valor={a.insistencia}
                    onChange={(insistencia) => cambiar({ insistencia })}
                    opciones={(["no", "repetir", "subir"] as Insistencia[])
                      .filter((i) => i !== "subir" || a.criticidad !== "critica")
                      .map((id) => ({ id, texto: t(`alertas.insistencia.${id}`) }))}
                    etiqueta={t("alertas.insistencia")}
                    testid="alerta-insistencia"
                  />
                  {a.insistencia !== "no" && (
                    <>
                      {t("alertas.insistencia.luego")}
                      <Numero
                        valor={a.minutosInsistir}
                        minimo={1}
                        onChange={(minutosInsistir) => cambiar({ minutosInsistir })}
                        etiqueta={t("alertas.insistencia.minutos")}
                      />
                      {t("alertas.insistencia.minutos")}
                    </>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

function Opcion3({
  activa,
  onClick,
  testid,
  children,
}: {
  activa: boolean;
  onClick: () => void;
  testid: string;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      role="radio"
      aria-checked={activa}
      onClick={onClick}
      className={cn(
        "flex items-center gap-2 rounded-lg border px-3 py-1.5 text-sm font-medium transition-colors hover:bg-muted",
        activa && "border-primary bg-accent hover:bg-accent"
      )}
      data-testid={testid}
    >
      {children}
    </button>
  );
}

function ElegirUnidad({ valor, onChange }: { valor: Unidad; onChange: (u: Unidad) => void }) {
  const t = useT();
  return (
    <Elegir
      valor={valor}
      onChange={onChange}
      opciones={(["segundos", "minutos"] as Unidad[]).map((id) => ({ id, texto: t(`alertas.unidad.${id}`) }))}
      etiqueta={t("alertas.condicion.unidad")}
    />
  );
}

function FilaCondicion({
  c,
  vigila,
  onCambiar,
  onQuitar,
}: {
  c: Condicion;
  vigila: Vigila;
  onCambiar: (parte: Partial<Condicion>) => void;
  onQuitar?: () => void;
}) {
  const t = useT();
  const i = indicadorDe(c.indicador);
  return (
    <li className="flex flex-wrap items-center gap-1.5 rounded-lg border bg-muted/30 p-1.5" data-testid="condicion">
      <Elegir
        valor={c.indicador}
        // El id se conserva: es la misma fila con otro indicador.
        onChange={(indicador) => onCambiar({ ...condicionDe(indicador), id: c.id })}
        opciones={indicadoresDe(vigila).map((x) => ({ id: x.id, texto: t(`alertas.ind.${x.id}`) }))}
        etiqueta={t("alertas.condicion.indicador")}
        testid="condicion-indicador"
      />
      {i.pideEstado && (
        <Select value={c.estado} onValueChange={(estado) => onCambiar({ estado })}>
          <SelectTrigger aria-label={t("alertas.condicion.estado")} data-testid="condicion-estado">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectGroup>
              <SelectLabel>{t("alertas.estado.grupoAtlas")}</SelectLabel>
              {ESTADOS_FIJOS.map((e) => (
                <SelectItem key={e} value={e}>
                  {t(`alertas.estado.${e}`)}
                </SelectItem>
              ))}
            </SelectGroup>
            <SelectGroup>
              <SelectLabel>{t("alertas.estado.grupoAuxiliares")}</SelectLabel>
              {estadosAuxiliares.map((e) => (
                <SelectItem key={e.id} value={e.id}>
                  {e.nombre}
                </SelectItem>
              ))}
            </SelectGroup>
          </SelectContent>
        </Select>
      )}
      {i.tipo === "tiempo" ? (
        <span className="text-sm">{t("alertas.op.mayor")}</span>
      ) : (
        <Elegir
          valor={c.operador}
          onChange={(operador) => onCambiar({ operador })}
          opciones={(["mayor", "menor", "igual"] as Operador[]).map((id) => ({ id, texto: t(`alertas.op.${id}`) }))}
          etiqueta={t("alertas.condicion.operador")}
          testid="condicion-operador"
        />
      )}
      <Numero
        valor={c.valor}
        minimo={minimoDe(c)}
        onChange={(valor) => onCambiar({ valor })}
        etiqueta={t("alertas.condicion.valor")}
        testid="condicion-valor"
      />
      {i.tipo === "tiempo" && (
        <ElegirUnidad valor={c.unidad ?? "minutos"} onChange={(unidad) => onCambiar({ unidad })} />
      )}
      {onQuitar && (
        <Button
          variant="ghost"
          size="icon-sm"
          className="ml-auto"
          onClick={onQuitar}
          aria-label={t("alertas.condicion.quitar")}
          data-testid="condicion-quitar"
        >
          <Trash2 />
        </Button>
      )}
    </li>
  );
}
