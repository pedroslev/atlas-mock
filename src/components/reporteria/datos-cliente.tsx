"use client";

// Los datos del cliente de una interacción: los mismos de su ficha en Olimpo, solo para consultar.
// Muestra lo que el grupo de trabajo de quien mira tiene permitido ver (solapa «Ficha del cliente»
// del grupo, la misma configuración que usa Hermes). Lo que no puede ver, no aparece.
// MOCK: usa el primer grupo de trabajo del usuario conectado.
// REAL: el servidor manda solo los campos permitidos.

import { EtiquetaBadge } from "@/components/clientes/clientes-ui";
import { Badge } from "@/components/ui/badge";
import { useT, type TranslateFn } from "@/lib/i18n";
import { camposAdicionalesSistema, formatFecha, getEtiqueta, permisoCampo, type Cliente } from "@/lib/mock-clientes";
import { getGruposDeUsuario } from "@/lib/mock-data";
import { YO } from "@/lib/mock-reporteria";

const GRUPO = getGruposDeUsuario(YO)[0]?.id ?? "";
export const veCampo = (campo: string) => permisoCampo(GRUPO, campo).ver;
const CAMPO_DE_FORMA = { telefono: "telefono", email: "email", whatsapp: "redes", red: "redes" } as const;

export function Seccion({ titulo, children }: { titulo: string; children: React.ReactNode }) {
  return (
    <section className="flex flex-col gap-2">
      <h3 className="border-b pb-1 text-xs font-semibold text-muted-foreground">{titulo}</h3>
      {children}
    </section>
  );
}

export function Filas({ filas }: { filas: [string, React.ReactNode][] }) {
  return (
    <dl className="grid grid-cols-[minmax(0,2fr)_minmax(0,3fr)] gap-x-4 gap-y-1.5 text-sm">
      {filas.map(([k, v]) => (
        <div key={k} className="contents"><dt className="text-muted-foreground">{k}</dt><dd className="min-w-0 break-words">{v || "—"}</dd></div>
      ))}
    </dl>
  );
}

/** La ficha como texto, con los mismos campos que se ven en pantalla. */
export function filasDeFicha(c: Cliente, t: TranslateFn): [string, string][] {
  const basicos: [string, string, string][] = [
    ["nombre", t("clientes.ficha.nombre"), c.nombre],
    ["apellido", t("clientes.ficha.apellido"), c.apellido],
    ["tipoDoc", t("clientes.ficha.tipoDoc"), c.tipoDoc],
    ["nroDoc", t("clientes.ficha.nroDoc"), c.nroDoc],
    ["idExterno", t("clientes.ficha.idExterno"), c.idExterno ?? "—"],
  ];
  return [
    ...basicos.filter(([campo]) => veCampo(campo)).map(([, k, v]): [string, string] => [k, v]),
    ...(veCampo("etiquetas") && c.etiquetas.length > 0 ? [[t("clientes.ficha.etiquetas"), c.etiquetas.map((id) => getEtiqueta(id)?.nombre ?? "").join(", ")] as [string, string]] : []),
    ...c.formasContacto.filter((f) => veCampo(CAMPO_DE_FORMA[f.tipo])).map((f): [string, string] => [f.etiqueta, f.valor]),
    ...camposAdicionalesSistema.filter((a) => veCampo(a.id) && a.nombre in c.infoAdicional).map((a): [string, string] => [a.nombre, a.tipo === "fecha" ? formatFecha(c.infoAdicional[a.nombre]) : c.infoAdicional[a.nombre]]),
  ];
}

export function DatosCliente({ cliente: c }: { cliente?: Cliente }) {
  const t = useT();
  if (!c) return <p className="rounded-lg bg-muted px-3 py-2 text-sm text-muted-foreground">{t("reporteria.datos.sinFicha")}</p>;
  const basicos: [string, string, React.ReactNode][] = [
    ["nombre", t("clientes.ficha.nombre"), c.nombre],
    ["apellido", t("clientes.ficha.apellido"), c.apellido],
    ["tipoDoc", t("clientes.ficha.tipoDoc"), c.tipoDoc],
    ["nroDoc", t("clientes.ficha.nroDoc"), c.nroDoc],
    ["idExterno", t("clientes.ficha.idExterno"), c.idExterno],
  ];
  const verBasicos = basicos.filter(([campo]) => veCampo(campo));
  const formas = c.formasContacto.filter((f) => veCampo(CAMPO_DE_FORMA[f.tipo]));
  const adicionales = camposAdicionalesSistema.filter((a) => veCampo(a.id) && a.nombre in c.infoAdicional);
  return (
    <div className="flex flex-col gap-4" data-testid="datos-cliente">
      {veCampo("etiquetas") && c.etiquetas.length > 0 && (
        <div className="flex flex-wrap gap-1">
          {c.etiquetas.map((id) => {
            const e = getEtiqueta(id);
            return e ? <EtiquetaBadge key={id} etiqueta={e} /> : null;
          })}
        </div>
      )}
      {verBasicos.length > 0 && <Seccion titulo={t("clientes.ficha.datosBasicos")}><Filas filas={verBasicos.map(([, k, v]) => [k, v])} /></Seccion>}
      {formas.length > 0 && (
        <Seccion titulo={t("clientes.ficha.formasContacto")}>
          <Filas
            filas={formas.map((f) => [
              f.etiqueta,
              <span key={f.valor} className="inline-flex flex-wrap items-center gap-2">
                {f.valor}
                {f.principal && <Badge variant="info">{t("clientes.ficha.principal")}</Badge>}
              </span>,
            ])}
          />
        </Seccion>
      )}
      {adicionales.length > 0 && (
        <Seccion titulo={t("clientes.ficha.infoAdicional")}>
          <Filas filas={adicionales.map((a) => [a.nombre, a.tipo === "fecha" ? formatFecha(c.infoAdicional[a.nombre]) : c.infoAdicional[a.nombre]])} />
        </Seccion>
      )}
    </div>
  );
}
