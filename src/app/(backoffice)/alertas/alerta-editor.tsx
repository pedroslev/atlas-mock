"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Lock, Plus, Trash2 } from "lucide-react";
import { ListaSeleccionable, opcionesDeCampanias, type Opcion } from "@/components/asignacion/lista-seleccionable";
import { ConsultaAvanzada } from "@/components/clientes/consulta-avanzada";
import { IconoCriticidad } from "@/components/notificaciones/criticidad";
import { MensajeRepetido } from "@/components/layout/campos-unicos";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { Card, CardAction, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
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
  ambitoDe,
  clientesQueCumplen,
  condicionDe,
  condicionesIniciales,
  errorConsulta,
  escribirConsulta,
  ESTADOS_FIJOS,
  fraseAviso,
  fraseCuando,
  gruposFeriados,
  guardarAlerta,
  indicadorDe,
  indicadoresDe,
  nuevaCondicionCliente,
  opcionesDe,
  puedeAvisarAgentes,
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
import { CAMPOS_FILTRO, campoFiltro, OPERADORES, valoresDeLista, type Condicion as CondicionCliente } from "@/lib/filtro-clientes";
import { useT } from "@/lib/i18n";
import { clientes, etiquetasCatalogo } from "@/lib/mock-clientes";
import { agentes, cuentas, estadosAuxiliares, gruposTrabajo, proyectos } from "@/lib/mock-data";
import { CRITICIDADES, type Criticidad } from "@/lib/notificaciones";
import { cn } from "@/lib/utils";
import { BusinessHoursEditor } from "../proyectos/business-hours-editor";

function opcionesAlcance(tipo: Alcance["tipo"]): Opcion[] {
  if (tipo === "grupos") return gruposTrabajo.map((g) => ({ id: g.id, nombre: g.nombre }));
  if (tipo === "proyectos") return proyectos.map((p) => ({ id: p.id, nombre: p.nombre }));
  if (tipo === "campanias") return opcionesDeCampanias();
  if (tipo === "cuentas") return cuentas.map((c) => ({ id: c.id, nombre: c.nombre, detalle: c.tipo }));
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
  /** Con grupo, se muestran separadas bajo su título. */
  opciones: { id: T; texto: string; grupo?: string }[];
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
        {[...new Set(opciones.map((o) => o.grupo))].map((grupo) => (
          <SelectGroup key={grupo ?? ""}>
            {grupo && <SelectLabel>{grupo}</SelectLabel>}
            {opciones
              .filter((o) => o.grupo === grupo)
              .map((o) => (
                <SelectItem key={o.id} value={o.id}>
                  {o.texto}
                </SelectItem>
              ))}
          </SelectGroup>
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
/** Tienen campaña, así que pueden usar su horario. */
const CON_CAMPANIA: Vigila[] = ["campania", "interaccion"];

const EJEMPLOS: Record<Vigila, [string, string][]> = {
  agente: [
    ['Estado EN (Almuerzo, Descanso) Y "Tiempo en el estado" > 20m', "alertas.ej.agente.1"],
    ['(Estado = ACW Y "Tiempo en el estado" > 2m) O (Estado = Disponible Y "Tiempo en el estado" > 15m)', "alertas.ej.agente.2"],
  ],
  grupo: [['"Agentes conectados" < 3 O "Agentes en Almuerzo" > 5', "alertas.ej.grupo.1"]],
  campania: [
    ['("Interacciones en cola" > 0 Y "Agentes disponibles" = 0) O "Espera más larga" > 3m', "alertas.ej.campania.1"],
  ],
  interaccion: [
    ['"Etiqueta del cliente" = VIP Y "Espera en cola" > 1m', "alertas.ej.interaccion.1"],
    ['Canal EN (Llamada, Videollamada) Y Duración > 30m', "alertas.ej.interaccion.2"],
    ['"Dejó de compartir pantalla" = Sí O "Cliente en espera" > 3m', "alertas.ej.interaccion.3"],
  ],
  cuenta: [
    ['Funciona = No O "Fallas seguidas" > 4', "alertas.ej.cuenta.1"],
    ['Tipo = Email Y "Sin recibir nada" > 3h', "alertas.ej.cuenta.2"],
  ],
  cliente: [
    ['etiquetas EN ("MORA +90") Y "Días de mora" >= 60', "clientes.consulta.ej1"],
    ['Vencimiento >= hoy Y Vencimiento <= +7d', "clientes.consulta.ej2"],
    ['(Producto = "Tarjeta Visa" O Deuda > 500000) Y NO etiquetas EN (REFINANCIADO)', "clientes.consulta.ej3"],
  ],
};

export function AlertaEditor({ inicial, existente = false }: { inicial: Alerta; existente?: boolean }) {
  const t = useT();
  const router = useRouter();
  const otras = useAlertas().filter((a) => a.id !== inicial.id || !existente);
  const [a, setA] = useState(inicial);
  const [conOtras, setConOtras] = useState(inicial.otrasPersonas.length > 0);
  // Con qué se abrió el avanzado: si no se tocó, volver no pierde nada.
  const [generada, setGenerada] = useState<string | null>(null);
  const [descartando, setDescartando] = useState(false);
  const ambito = useMemo(() => ambitoDe(a.vigila, t), [a.vigila, t]);
  const deCliente = a.vigila === "cliente";
  const avanzado = a.modo === "avanzado";
  const error = avanzado ? errorConsulta(a.consulta, a.vigila, t) : null;
  const cumplen = deCliente ? clientesQueCumplen(a, t) : null;
  const cambiar = (parte: Partial<Alerta>) => setA((x) => ({ ...x, ...parte }));
  const cambiarCondicion = (id: string, parte: Partial<Condicion>) =>
    setA((x) => ({ ...x, condiciones: x.condiciones.map((c) => (c.id === id ? { ...c, ...parte } : c)) }));

  const repetido = seRepite(a.nombre, otras.map((x) => x.nombre));
  const claves = a.condiciones.map((c) => [c.indicador, c.opcion, c.operador].join());
  // Lo primero que falta, en el orden de la pantalla. El repetido se avisa en su campo.
  const faltas: [string, boolean][] = [
    ["nombre", !a.nombre.trim()],
    ["consulta", error !== null],
    [
      "valor",
      (!avanzado &&
        (a.condiciones.some((c) => !valido(c.valor, minimoDe(c))) || a.condicionesCliente.some((c) => !c.valor.trim()))) ||
        !valido(a.masDeClientes, 0) ||
        !valido(a.sostiene, 0) ||
        (a.mailSinAtender && !valido(a.minutosMail, 1)) ||
        (a.insistencia !== "no" && !valido(a.minutosInsistir, 1)),
    ],
    ["repetida", !avanzado && new Set(claves).size < claves.length],
    ["alcance", a.alcance.tipo !== "todos" && a.alcance.ids.length === 0],
    ["horario", a.horario === "propio" && !Object.values(a.horas ?? {}).some((d) => d && d.length > 0)],
    ["personas", conOtras && a.otrasPersonas.length === 0],
  ];
  const falta = faltas.find(([, f]) => f)?.[0] ?? null;

  function pasarAAvanzado() {
    const consulta = escribirConsulta(a, t);
    setGenerada(consulta);
    cambiar({ modo: "avanzado", consulta });
  }
  function pasarABasico(descartar = false) {
    if (!descartar && a.consulta !== generada && a.consulta.trim()) return setDescartando(true);
    setDescartando(false);
    cambiar({
      modo: "basico",
      consulta: "",
      // Una que se guardó en avanzado puede no tener condiciones armadas.
      ...(a.condiciones.length + a.condicionesCliente.length === 0 ? condicionesIniciales(a.vigila) : {}),
    });
  }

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
    <div className="flex flex-col gap-4 pb-6">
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

      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]">
        <div className="flex flex-col gap-1.5">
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

        {/* La regla dicha en palabras: se rearma con cada cambio. */}
        <p
          className="flex flex-col justify-center rounded-xl border border-primary/30 bg-accent/60 px-4 py-2 text-sm leading-relaxed"
          aria-live="polite"
          data-testid="alerta-frase"
        >
          <span>
            {fraseCuando(vista, t)} {fraseAviso(vista, t)}
          </span>
        </p>
      </div>

      <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
        <div className="flex min-w-0 flex-col gap-4">
          {/* Sin recorte: la lista de sugerencias del avanzado sobresale. */}
          <Card className="relative z-1 overflow-visible">
            <CardHeader>
              <CardTitle>{t("alertas.parte.que")}</CardTitle>
              <CardAction className="-my-1">
                {/* Igual que en Clientes: básico o la misma consulta escrita. */}
                <div className="flex items-center gap-1 rounded-md bg-muted p-0.5">
                  {(["basico", "avanzado"] as const).map((m) => (
                    <Button
                      key={m}
                      size="sm"
                      variant={a.modo === m ? "default" : "ghost"}
                      onClick={() => a.modo !== m && (m === "avanzado" ? pasarAAvanzado() : pasarABasico())}
                      data-testid={`modo-${m}`}
                    >
                      {t(`alertas.modo.${m}`)}
                    </Button>
                  ))}
                </div>
              </CardAction>
            </CardHeader>
            <CardContent className="flex flex-col gap-3">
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
                          ...condicionesIniciales(v),
                          aLosAgentes: false,
                          masDeClientes: 0,
                          sostiene: v === "cliente" ? 0 : a.sostiene,
                          alcance: { tipo: "todos", ids: [] },
                          horario: !CON_CAMPANIA.includes(v) && a.horario === "campania" ? "siempre" : a.horario,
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

              <div className="flex flex-col gap-3 border-t pt-3">
                {descartando && (
                  <div className="flex flex-wrap items-center gap-3 rounded-lg border border-warning/40 bg-warning/5 px-4 py-2 text-sm">
                    <span className="min-w-60 flex-1">{t("alertas.modo.volver")}</span>
                    <Button size="sm" variant="ghost" onClick={() => setDescartando(false)}>
                      {t("alertas.modo.quedarme")}
                    </Button>
                    <Button size="sm" variant="outline" onClick={() => pasarABasico(true)} data-testid="modo-descartar">
                      {t("alertas.modo.descartar")}
                    </Button>
                  </div>
                )}

                {avanzado ? (
                  <ConsultaAvanzada
                    key={a.vigila}
                    valor={a.consulta}
                    onChange={(consulta) => {
                      setDescartando(false);
                      cambiar({ consulta });
                    }}
                    error={error}
                    resultados={null}
                    ambito={ambito}
                    placeholder={t(`alertas.consulta.placeholder.${a.vigila}`)}
                    ejemplos={EJEMPLOS[a.vigila]}
                    ayuda={deCliente ? undefined : t("alertas.consulta.ayuda")}
                  />
                ) : (
                  <div className="flex flex-col gap-2">
                    {a.condiciones.length + a.condicionesCliente.length > 1 ? (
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
                      {a.condicionesCliente.map((c) => (
                        <FilaCliente
                          key={c.id}
                          c={c}
                          onCambiar={(parte) =>
                            cambiar({
                              condicionesCliente: a.condicionesCliente.map((x) => (x.id === c.id ? { ...x, ...parte } : x)),
                            })
                          }
                          onQuitar={
                            a.condicionesCliente.length > 1
                              ? () => cambiar({ condicionesCliente: a.condicionesCliente.filter((x) => x.id !== c.id) })
                              : undefined
                          }
                        />
                      ))}
                    </ul>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="w-fit"
                      onClick={() =>
                        cambiar(
                          deCliente
                            ? { condicionesCliente: [...a.condicionesCliente, nuevaCondicionCliente()] }
                            : { condiciones: [...a.condiciones, condicionDe(indicadoresDe(a.vigila)[0].id)] }
                        )
                      }
                      data-testid="condicion-agregar"
                    >
                      <Plus />
                      {t("alertas.condicion.agregar")}
                    </Button>
                  </div>
                )}
              </div>

              {deCliente ? (
                <div className="flex flex-wrap items-center gap-2 border-t pt-3 text-sm">
                  {t("alertas.clientes.cuando")} {t("alertas.clientes.masDe")}
                  <Numero
                    valor={a.masDeClientes}
                    minimo={0}
                    onChange={(masDeClientes) => cambiar({ masDeClientes })}
                    etiqueta={t("alertas.clientes.cuando")}
                    testid="alerta-mas-de"
                  />
                  {t("alertas.clientes.clientes")}
                  {cumplen !== null && falta !== "valor" && (
                    <span className="text-xs text-muted-foreground" data-testid="alerta-cumplen">
                      {t("alertas.clientes.hoy", { n: cumplen, total: clientes.length })}
                    </span>
                  )}
                </div>
              ) : (
                <div className="flex flex-wrap items-center gap-2 border-t pt-3 text-sm">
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
              )}
            </CardContent>
          </Card>

          {/* Lado a lado, salvo con horario propio: los días necesitan el ancho. */}
          <div className={cn("grid items-start gap-4", a.horario !== "propio" && "md:grid-cols-2")}>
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
                  className="w-full"
                  testid="alerta-alcance"
                />
                {a.alcance.tipo !== "todos" && (
                  <ListaSeleccionable
                    key={a.alcance.tipo}
                    opciones={opcionesAlcance(a.alcance.tipo)}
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

            <Card>
              <CardHeader>
                <CardTitle>{t("alertas.parte.cuando")}</CardTitle>
              </CardHeader>
              <CardContent className="flex flex-col gap-3">
                <div className="flex flex-col gap-1.5">
                  <Elegir
                    valor={a.horario}
                    onChange={(horario) => cambiar({ horario })}
                    opciones={(["siempre", "campania", "propio"] as const)
                      .filter((h) => h !== "campania" || CON_CAMPANIA.includes(a.vigila))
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
          </div>
        </div>

        <div className="flex min-w-0 flex-col gap-4">
          <Card>
            <CardHeader>
              <CardTitle>{t("alertas.parte.quien")}</CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col gap-3 text-sm">
              <div className="flex items-start gap-2">
                <Lock className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
                <span className="flex flex-col">
                  {t(a.vigila === "cuenta" ? "alertas.quien.cuentas" : "alertas.quien.supervisan")}
                  <span className="text-xs text-muted-foreground">
                    {t(a.vigila === "cuenta" ? "alertas.quien.cuentas.ayuda" : "alertas.quien.supervisan.ayuda")}
                  </span>
                </span>
              </div>
              {puedeAvisarAgentes(a.vigila) && (
                <label className="flex items-start gap-2">
                  <Checkbox
                    className="mt-0.5"
                    checked={!!a.aLosAgentes}
                    onCheckedChange={(v) => cambiar({ aLosAgentes: v === true })}
                    data-testid="alerta-agentes"
                  />
                  <span className="flex flex-col">
                    {t(`alertas.quien.agentes.${a.vigila}`)}
                    {a.aLosAgentes && (
                      <span className="text-xs text-muted-foreground" data-testid="alerta-agentes-ayuda">
                        {t("alertas.quien.agentes.ayuda")}
                      </span>
                    )}
                  </span>
                </label>
              )}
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
                <Checkbox
                  checked={a.porMail}
                  onCheckedChange={(v) => cambiar({ porMail: v === true })}
                  data-testid="alerta-mail"
                />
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
                {/* Con su propio tiempo: puede insistir antes y mandar el mail después. */}
                <div className="flex min-h-8 flex-wrap items-center gap-2 text-sm">
                  <label className="flex items-center gap-2">
                    <Checkbox
                      checked={a.mailSinAtender}
                      onCheckedChange={(v) => cambiar({ mailSinAtender: v === true })}
                      data-testid="alerta-mail-sin-atender"
                    />
                    {t("alertas.insistencia.mail")}
                  </label>
                  {a.mailSinAtender && (
                    <>
                      {t("alertas.insistencia.luego")}
                      <Numero
                        valor={a.minutosMail}
                        minimo={1}
                        onChange={(minutosMail) => cambiar({ minutosMail })}
                        etiqueta={t("alertas.insistencia.mail")}
                        testid="alerta-mail-minutos"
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
      opciones={(["segundos", "minutos", "horas"] as Unidad[]).map((id) => ({ id, texto: t(`alertas.unidad.${id}`) }))}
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
        opciones={indicadoresDe(vigila).map((x) => ({
          id: x.id,
          texto: t(`alertas.ind.${x.id}`),
          grupo: indicadoresDe(vigila).some((y) => y.conducta)
            ? t(x.conducta ? "alertas.ind.grupoConducta" : `alertas.ind.grupo.${vigila}`)
            : undefined,
        }))}
        etiqueta={t("alertas.condicion.indicador")}
        testid="condicion-indicador"
      />
      {i.pide && i.pide !== "estado" && (
        <Elegir
          valor={c.opcion ?? ""}
          onChange={(opcion) => onCambiar({ opcion })}
          opciones={opcionesDe(i.pide, t)}
          etiqueta={t(`alertas.ind.${i.id}`)}
          testid="condicion-opcion"
        />
      )}
      {i.pide === "estado" && (
        <Select value={c.opcion} onValueChange={(opcion) => onCambiar({ opcion })}>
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
      {i.tipo === "tiempo" && <span className="text-sm">{t(i.antes ? "alertas.op.antes" : "alertas.op.mayor")}</span>}
      {i.tipo === "cantidad" && (
        <Elegir
          valor={c.operador}
          onChange={(operador) => onCambiar({ operador })}
          opciones={(["mayor", "menor", "igual"] as Operador[]).map((id) => ({ id, texto: t(`alertas.op.${id}`) }))}
          etiqueta={t("alertas.condicion.operador")}
          testid="condicion-operador"
        />
      )}
      {i.tipo !== "hecho" && (
        <Numero
          valor={c.valor}
          minimo={minimoDe(c)}
          onChange={(valor) => onCambiar({ valor })}
          etiqueta={t("alertas.condicion.valor")}
          testid="condicion-valor"
        />
      )}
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

/** Una condición sobre los datos de un cliente: los campos del filtro de Clientes. */
function FilaCliente({
  c,
  onCambiar,
  onQuitar,
}: {
  c: CondicionCliente;
  onCambiar: (parte: Partial<CondicionCliente>) => void;
  onQuitar?: () => void;
}) {
  const t = useT();
  const campo = campoFiltro(c.campo);
  const deDias = c.operador === "proximosDias" || c.operador === "haceMasDias";
  const opciones =
    campo.tipo === "etiqueta"
      ? etiquetasCatalogo.map((e) => ({ id: e.id, texto: e.nombre }))
      : campo.tipo === "lista"
        ? valoresDeLista(campo.id).map((v) => ({ id: v, texto: v }))
        : null;
  return (
    <li className="flex flex-wrap items-center gap-1.5 rounded-lg border bg-muted/30 p-1.5" data-testid="condicion">
      <Elegir
        valor={c.campo}
        onChange={(id) => onCambiar({ campo: id, operador: OPERADORES[campoFiltro(id).tipo][0], valor: "" })}
        opciones={CAMPOS_FILTRO.map((x) => ({ id: x.id, texto: x.nombre }))}
        etiqueta={t("filtro.campo")}
        testid="cliente-campo"
      />
      <Elegir
        valor={c.operador}
        // Pasar de días a fecha cambia qué se escribe.
        onChange={(operador) => onCambiar({ operador, valor: campo.tipo === "fecha" ? "" : c.valor })}
        opciones={OPERADORES[campo.tipo].map((id) => ({ id, texto: t(`filtro.op.${id}`) }))}
        etiqueta={t("filtro.operador")}
        testid="cliente-operador"
      />
      {opciones ? (
        <Select value={c.valor} onValueChange={(valor) => onCambiar({ valor })}>
          <SelectTrigger aria-label={t("filtro.valor")} data-testid="cliente-valor">
            <SelectValue placeholder={t("filtro.elegir")} />
          </SelectTrigger>
          <SelectContent>
            {opciones.map((o) => (
              <SelectItem key={o.id} value={o.id}>
                {o.texto}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      ) : (
        <Input
          type={campo.tipo === "texto" ? "text" : campo.tipo === "fecha" && !deDias ? "date" : "number"}
          min={0}
          value={c.valor}
          onChange={(e) => onCambiar({ valor: e.target.value })}
          aria-label={t("filtro.valor")}
          className={deDias ? "w-16" : "w-36"}
          data-testid="cliente-valor"
        />
      )}
      {deDias && <span className="text-sm">{t("filtro.dias")}</span>}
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
