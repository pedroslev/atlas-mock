"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { CheckCircle2, CircleDashed, RefreshCw } from "lucide-react";
import { cn } from "@/lib/utils";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { cuentasDelDominio, useDominiosEmail } from "@/lib/mock-dominios-email";
import { useT } from "@/lib/i18n";
import { puedeModulo } from "@/lib/mock-claves-api";
import { BotonCopiar, useFormatoFecha } from "../../claves-api/componentes";
import { EstadoDominioBadge } from "../estado-dominio";

// Detalle de un dominio de envío: los registros que el tenant publica en su
// DNS, con el resultado de la última verificación de cada uno, y las cuentas
// de email que envían con él. "Verificar ahora" consulta el DNS en el momento;
// la plataforma además reintenta sola mientras el dominio esté pendiente.
export default function DominioEmailPage() {
  const t = useT();
  const fecha = useFormatoFecha();
  const { id } = useParams<{ id: string }>();
  const { dominios, verificar } = useDominiosEmail();
  const dominio = dominios.find((d) => d.id === id);

  // Ver el detalle y "Verificar ahora" (solo consulta el DNS) piden lectura.
  if (!puedeModulo("Dominios de email", "lectura")) {
    return (
      <div className="flex flex-col gap-6">
        <PageHeader title={t("common.nav.dominiosEmail")} backHref="/configuracion/dominios-email" />
        <p className="text-sm text-muted-foreground" data-testid="dominio-sin-acceso">{t("cuentas.dominios.sinAcceso")}</p>
      </div>
    );
  }

  if (!dominio) {
    return (
      <div className="flex flex-col gap-6">
        <PageHeader title={t("common.nav.dominiosEmail")} backHref="/configuracion/dominios-email" />
        <p className="text-sm text-muted-foreground">{t("cuentas.dominios.noExiste")}</p>
      </div>
    );
  }

  const usadoPor = cuentasDelDominio(dominio.id);
  // Pasos del alta, todos del lado del tenant. El tercero (reenvío) se ve
  // hecho en la cuenta cuando llega el primer mail.
  const pasos = [
    { hecho: dominio.estado === "verificado", texto: t("cuentas.dominios.pasos.dns") },
    { hecho: usadoPor.length > 0, texto: t("cuentas.dominios.pasos.cuenta"), link: true },
    { hecho: usadoPor.some((c) => c.email?.ultimoRecibido), texto: t("cuentas.dominios.pasos.reenvio") },
  ];

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title={dominio.dominio}
        description={<EstadoDominioBadge estado={dominio.estado} />}
        backHref="/configuracion/dominios-email"
        actions={
          // Nombre nuevo (⌘⌥V): Insertar variable no convive con esta pantalla.
          <Button atajo="verificar" variant="outline" onClick={() => verificar(dominio.id)} data-testid="dominio-verificar">
            <RefreshCw />
            {t("cuentas.dominios.verificar")}
          </Button>
        }
      />

      <Card>
        <CardHeader>
          <CardTitle>{t("cuentas.dominios.pasos.titulo")}</CardTitle>
          <CardDescription>{t("cuentas.dominios.pasos.desc")}</CardDescription>
        </CardHeader>
        <CardContent>
          <ol className="flex flex-col gap-2 text-sm" data-testid="dominio-pasos">
            {pasos.map((p, i) => (
              <li key={i} className="flex items-start gap-2" data-testid={`dominio-paso-${i + 1}`}>
                {p.hecho ? (
                  <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-success" />
                ) : (
                  <CircleDashed className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
                )}
                <span className={cn(p.hecho && "text-muted-foreground")}>
                  {i + 1}. {p.texto}{" "}
                  {p.link && !p.hecho && (
                    <Link href="/cuentas/nueva" className="font-medium text-foreground underline">
                      {t("cuentas.dominios.pasos.crearCuenta")}
                    </Link>
                  )}
                </span>
              </li>
            ))}
          </ol>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>{t("cuentas.dominios.registros.titulo")}</CardTitle>
          <CardDescription>
            {dominio.estado === "verificado"
              ? t("cuentas.dominios.registros.descVerificado")
              : t("cuentas.dominios.registros.descPendiente")}
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-3">
          <Table data-testid="dominio-registros">
            <TableHeader>
              <TableRow>
                <TableHead>{t("cuentas.dominios.registros.uso")}</TableHead>
                <TableHead>{t("cuentas.dominios.registros.tipo")}</TableHead>
                <TableHead>{t("cuentas.dominios.registros.nombre")}</TableHead>
                <TableHead>{t("cuentas.dominios.registros.valor")}</TableHead>
                <TableHead>{t("cuentas.dominios.registros.estado")}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {dominio.registros.map((r) => (
                <TableRow key={r.nombre + r.tipo} data-testid={`registro-${r.uso}`}>
                  <TableCell>{t(`cuentas.dominios.uso.${r.uso}`)}</TableCell>
                  <TableCell className="font-mono text-xs">{r.tipo}</TableCell>
                  <TableCell>
                    <span className="flex items-center gap-1 font-mono text-xs">
                      {r.nombre}
                      <BotonCopiar valor={r.nombre} etiqueta={t("cuentas.dominios.copiarNombre")} testId={`copiar-nombre-${r.uso}`} soloIcono />
                    </span>
                  </TableCell>
                  <TableCell>
                    <span className="flex items-center gap-1 font-mono text-xs break-all">
                      {r.valor}
                      <BotonCopiar valor={r.valor} etiqueta={t("cuentas.dominios.copiarValor")} testId={`copiar-valor-${r.uso}`} soloIcono />
                    </span>
                  </TableCell>
                  <TableCell>
                    {r.ok ? (
                      <span className="flex items-center gap-1 text-sm">
                        <CheckCircle2 className="size-4 text-success" />
                        {t("cuentas.dominios.registro.ok")}
                      </span>
                    ) : (
                      <span className="flex items-center gap-1 text-sm text-muted-foreground">
                        <CircleDashed className="size-4" />
                        {t("cuentas.dominios.registro.falta")}
                      </span>
                    )}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
          {dominio.ultimaVerificacion && (
            <p className="text-xs text-muted-foreground">
              {t("cuentas.dominios.ultimaVerificacion", { fecha: fecha.format(new Date(dominio.ultimaVerificacion)) })}
            </p>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>{t("cuentas.dominios.cuentas.titulo")}</CardTitle>
        </CardHeader>
        <CardContent>
          {usadoPor.length === 0 ? (
            <p className="text-sm text-muted-foreground">{t("cuentas.dominios.cuentas.ninguna")}</p>
          ) : (
            <ul className="flex flex-col gap-1 text-sm">
              {usadoPor.map((c) => (
                <li key={c.id}>
                  <Link href={`/cuentas/${c.id}`} className="font-medium hover:underline">
                    {c.nombre}
                  </Link>{" "}
                  <span className="text-muted-foreground">· {c.identificador}</span>
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
