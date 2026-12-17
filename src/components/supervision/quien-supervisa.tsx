"use client";

// Consulta desde el otro lado: en un área, grupo, proyecto, campaña o usuario se
// ve la supervisión; para cambiarla se va a la pantalla Supervisión.

import Link from "next/link";
import { UserPlus } from "lucide-react";
import { ActionTooltip } from "@/components/layout/action-tooltip";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardAction, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useT } from "@/lib/i18n";
import { puedeModulo } from "@/lib/mock-claves-api";
import { alcanza, esGeneral, usuario, useReglas, useSupervision, type Destino, type Regla } from "@/lib/mock-supervision";
import { textoAsignacion } from "./textos";

function Lineas({ reglas }: { reglas: Regla[] }) {
  const t = useT();
  const s = useSupervision();
  return (
    <ul className="flex flex-col gap-0.5 text-muted-foreground">
      {reglas.map((r) => (
        <li key={r.id}>
          {esGeneral(r) ? <Badge variant="secondary">{t("supervision.general")}</Badge> : textoAsignacion(t, s, r)}
        </li>
      ))}
    </ul>
  );
}

export function QuienSupervisa({ tipo, destinoId }: { tipo: Destino; destinoId: string }) {
  const t = useT();
  const s = useSupervision();
  const reglas = useReglas().filter((r) => alcanza(r, tipo, destinoId, s.areaDeGrupo));
  const ids = [...new Set(reglas.map((r) => r.usuarioId))];

  return (
    <Card data-testid="quien-supervisa">
      <CardHeader>
        <CardTitle>{t("supervision.ver.titulo")}</CardTitle>
        {puedeModulo("Supervisión", "escritura") && (
          <CardAction>
            <ActionTooltip label={t("supervision.ver.asignar")} atajo="agregar">
              <Button variant="outline" size="sm" asChild>
                <Link href={`/supervision/nueva?${tipo}=${destinoId}`}>
                  <UserPlus />
                  {t("supervision.ver.asignar")}
                </Link>
              </Button>
            </ActionTooltip>
          </CardAction>
        )}
      </CardHeader>
      <CardContent className="flex flex-col gap-2">
        {ids.length === 0 && <p className="text-sm text-muted-foreground">{t("supervision.ver.nadie")}</p>}
        {ids.map((id) => (
          <div key={id} className="grid items-center gap-x-4 gap-y-1 rounded-lg px-3 py-2 text-sm ring-1 ring-foreground/10 sm:grid-cols-[14rem_1fr]">
            <span className="inline-flex items-center gap-2">
              {puedeModulo("Supervisión", "escritura") ? (
                <Link href={`/supervision/${id}`} className="font-medium hover:underline">
                  {usuario(id)?.nombre ?? id}
                </Link>
              ) : (
                <span className="font-medium">{usuario(id)?.nombre ?? id}</span>
              )}
              {usuario(id)?.habilitado === false && <Badge variant="outline">{t("supervision.deshabilitado")}</Badge>}
            </span>
            <Lineas reglas={reglas.filter((r) => r.usuarioId === id)} />
          </div>
        ))}
      </CardContent>
    </Card>
  );
}

/** Ficha del usuario → qué supervisa. */
export function QueSupervisaUsuario({ usuarioId }: { usuarioId: string }) {
  const t = useT();
  const mias = useReglas().filter((r) => r.usuarioId === usuarioId);

  return (
    <Card data-testid="que-supervisa">
      <CardHeader>
        <CardTitle>{t("supervision.usuario.titulo")}</CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col items-start gap-2 text-sm">
        {mias.length === 0 ? (
          <p className="text-muted-foreground">{t("supervision.usuario.nada")}</p>
        ) : (
          <Lineas reglas={mias} />
        )}
        {puedeModulo("Supervisión", "escritura") && (mias.length > 0 || usuario(usuarioId)?.habilitado) && (
          // Asignar es un alta dentro de la ficha (⌘⌥A); Editar, como editar un proyecto (⌘⌥9).
          <Button atajo={mias.length > 0 ? "ver" : "agregar"} variant="outline" asChild>
            <Link href={mias.length > 0 ? `/supervision/${usuarioId}` : `/supervision/nueva?usuario=${usuarioId}`}>
              {t(mias.length > 0 ? "supervision.usuario.editar" : "supervision.ver.asignar")}
            </Link>
          </Button>
        )}
      </CardContent>
    </Card>
  );
}
