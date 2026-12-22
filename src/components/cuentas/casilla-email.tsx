"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { AlertTriangle, CheckCircle2, Clock } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { BotonCopiar, useFormatoFecha } from "@/app/(backoffice)/configuracion/claves-api/componentes";
import { FirmaEmail } from "./firma-email";
import { useDominiosEmail } from "@/lib/mock-dominios-email";
import { fijarFaltaDato } from "@/components/cuentas/workflow-cuenta";
import type { Cuenta } from "@/lib/mock-data";
import { useT } from "@/lib/i18n";

// Tarjetas propias de la cuenta de email (ADR-IDIGITALES-001 §Email), iguales
// para cualquier proveedor de email:
// - Casilla: la dirección del tenant (usuario + uno de sus dominios de envío),
//   el nombre del remitente y la firma. La dirección es también el
//   identificador de la cuenta (`accounts.account`).
// - Recepción: la dirección de entrada a la que el tenant reenvía su casilla.
//   Se genera al crear la cuenta y no se edita.
// Estado local: en el mock no se guarda.
export function CasillaEmail({ cuenta }: { cuenta?: Cuenta }) {
  const t = useT();
  const fecha = useFormatoFecha();
  const { dominios } = useDominiosEmail();
  const [usuario, setUsuario] = useState(cuenta?.identificador.split("@")[0] ?? "");
  const [dominioId, setDominioId] = useState(cuenta?.email?.dominioId ?? dominios[0]?.id ?? "");
  const dominio = dominios.find((d) => d.id === dominioId);
  // La dirección es el identificador y el remitente: obligatoria al crear y
  // fija después (el detalle la muestra sin editar).
  const fija = cuenta !== undefined;
  useEffect(() => {
    fijarFaltaDato(!fija && (usuario === "" || !dominio));
    return () => fijarFaltaDato(false);
  }, [fija, usuario, dominio]);

  return (
    <div className="flex flex-col gap-4">
      <Card>
        <CardHeader>
          <CardTitle>{t("cuentas.email.casilla.titulo")}</CardTitle>
          <CardDescription>{t("cuentas.email.casilla.desc")}</CardDescription>
        </CardHeader>
        <CardContent className="grid gap-4 lg:grid-cols-2">
          <div className="flex flex-col gap-1.5 lg:col-span-2">
            <Label htmlFor="email-usuario">{t("cuentas.email.direccion")}</Label>
            {dominios.length === 0 ? (
              // Sin dominios no hay dirección posible: primero se carga uno.
              <p className="text-sm text-muted-foreground" data-testid="email-sin-dominios">
                {t("cuentas.email.sinDominios")}{" "}
                <Link href="/configuracion/dominios-email" className="font-medium text-foreground underline">
                  {t("cuentas.email.irADominios")}
                </Link>
              </p>
            ) : (
              <div className="flex items-center gap-2">
                <Input
                  id="email-usuario"
                  className="max-w-56"
                  value={usuario}
                  readOnly={fija}
                  disabled={fija}
                  onChange={(e) => setUsuario(e.target.value.trim().toLowerCase())}
                  placeholder={t("cuentas.email.usuarioPlaceholder")}
                  data-testid="email-usuario"
                />
                <span className="text-muted-foreground">@</span>
                <Select value={dominioId} onValueChange={setDominioId} disabled={fija}>
                  <SelectTrigger className="w-64" aria-label={t("cuentas.email.dominio")} data-testid="email-dominio">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {dominios.map((d) => (
                      <SelectItem key={d.id} value={d.id} data-testid={`email-dominio-${d.dominio}`}>
                        {d.dominio}
                        {d.estado !== "verificado" && (
                          <Badge variant="outline" className="ml-2 font-normal">
                            {t(`cuentas.dominios.estado.${d.estado}`)}
                          </Badge>
                        )}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            )}
            {/* La cuenta solo envía con un dominio verificado; con uno pendiente
                se puede crear igual y empieza a enviar cuando se verifique. */}
            {dominio && dominio.estado !== "verificado" && (
              <p className="flex items-center gap-1.5 text-xs text-warning" data-testid="email-dominio-sin-verificar">
                <AlertTriangle className="size-3.5 shrink-0" />
                {t("cuentas.email.dominioSinVerificar")}{" "}
                <Link href={`/configuracion/dominios-email/${dominio.id}`} className="underline">
                  {t("cuentas.email.verDominio")}
                </Link>
              </p>
            )}
          </div>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="email-remitente">{t("cuentas.email.remitente")}</Label>
            <Input
              id="email-remitente"
              defaultValue={cuenta?.email?.remitente}
              placeholder={t("cuentas.email.remitentePlaceholder")}
              data-testid="email-remitente"
            />
            <p className="text-xs text-muted-foreground">{t("cuentas.email.remitenteDesc")}</p>
          </div>
          <FirmaEmail inicial={cuenta?.email?.firma} />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>{t("cuentas.email.recepcion.titulo")}</CardTitle>
          <CardDescription>{t("cuentas.email.recepcion.desc")}</CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-3">
          {cuenta?.email?.entrada ? (
            <>
              <div className="flex flex-col gap-1.5">
                <Label>{t("cuentas.email.entrada")}</Label>
                <div className="flex items-center gap-2">
                  <code className="rounded-md bg-muted px-2 py-1 font-mono text-sm" data-testid="email-entrada">
                    {cuenta.email.entrada}
                  </code>
                  <BotonCopiar valor={cuenta.email.entrada} etiqueta={t("cuentas.email.copiarEntrada")} testId="email-entrada-copiar" soloIcono />
                </div>
                <p className="text-xs text-muted-foreground">
                  {t("cuentas.email.entradaDesc", { casilla: cuenta.identificador })}
                </p>
              </div>
              {/* Gmail confirma el reenvío con un link que llega a la dirección de
                  entrada: se muestra con la casilla que lo pide, para que el tenant
                  confirme solo la suya. */}
              {cuenta.email.linkReenvio && (
                <div className="flex flex-col gap-1.5 rounded-md border border-warning/40 bg-warning/5 p-3" data-testid="email-reenvio-link">
                  <p className="text-sm">
                    {cuenta.email.linkReenvio.casilla
                      ? t("cuentas.email.linkReenvio", { casilla: cuenta.email.linkReenvio.casilla })
                      : t("cuentas.email.linkReenvioSinCasilla")}
                  </p>
                  <Button asChild size="sm" variant="outline" className="self-start">
                    <a href={cuenta.email.linkReenvio.url} target="_blank" rel="noopener noreferrer" data-testid="email-confirmar-reenvio">
                      {t("cuentas.email.confirmarReenvio")}
                    </a>
                  </Button>
                </div>
              )}
              {/* Un código guardado se muestra para pegarlo en Gmail. */}
              {cuenta.email.confirmacionReenvio && (
                <div className="flex flex-col gap-1.5 rounded-md border border-warning/40 bg-warning/5 p-3" data-testid="email-confirmacion-reenvio">
                  <p className="text-sm">{t("cuentas.email.confirmacionReenvio")}</p>
                  <div className="flex items-center gap-2">
                    <code className="rounded-md bg-muted px-2 py-1 font-mono text-sm">{cuenta.email.confirmacionReenvio}</code>
                    <BotonCopiar valor={cuenta.email.confirmacionReenvio} etiqueta={t("cuentas.email.copiarCodigo")} testId="email-confirmacion-copiar" soloIcono />
                  </div>
                </div>
              )}
              <p className="text-xs text-muted-foreground">{t("cuentas.email.ayudaMicrosoft")}</p>
              {/* Estado de la recepción: se sabe que el reenvío funciona cuando
                  llega el primer mail a la dirección de entrada. */}
              {cuenta.email.ultimoRecibido ? (
                <p className="flex items-center gap-1.5 text-sm" data-testid="email-recepcion-ok">
                  <CheckCircle2 className="size-4 text-success" />
                  {t("cuentas.email.recibiendo", { fecha: fecha.format(new Date(cuenta.email.ultimoRecibido)) })}
                </p>
              ) : (
                <p className="flex items-center gap-1.5 text-sm text-muted-foreground" data-testid="email-recepcion-esperando">
                  <Clock className="size-4" />
                  {t("cuentas.email.esperando")}
                </p>
              )}
            </>
          ) : (
            <p className="text-sm text-muted-foreground" data-testid="email-entrada-al-crear">
              {t("cuentas.email.entradaAlCrear")}
            </p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
