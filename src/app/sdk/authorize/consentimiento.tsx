"use client";

import { useState } from "react";
import { AlertCircle, CheckCircle2, ShieldAlert, XCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { AtlasWordmark } from "@/components/auth/atlas-wordmark";
import { useT } from "@/lib/i18n";

type Resultado = "permitido" | "cancelado" | null;

// Estados de espera y error que se pueden ver con ?estado= (en el real los decide la pantalla):
// - verificando: comprobando el acceso al PAD; Permitir deshabilitado.
// - autorizando: pidiendo el token; los dos botones deshabilitados.
// - error-accion: falló el pedido del token; aviso y Permitir para reintentar.
// - sin-ventana: la pestaña no la abrió una aplicación (sin window.opener).
// - error-invalido: falta la clave o el origen no es válido.
// - error-no-permitido: el origen no está entre los dominios de la clave.
export const ESTADOS_MOCK = [
  "verificando",
  "autorizando",
  "error-accion",
  "sin-ventana",
  "error-invalido",
  "error-no-permitido",
] as const;
export type EstadoMock = (typeof ESTADOS_MOCK)[number];

// Mensaje de cada estado de error que reemplaza a la tarjeta (no hay nada que elegir).
const ERRORES_SIN_TARJETA: Partial<Record<EstadoMock, string>> = {
  "sin-ventana": "sdk.authorize.sinVentana",
  "error-invalido": "sdk.authorize.errorInvalido",
  "error-no-permitido": "sdk.authorize.errorNoPermitido",
};

// Tarjeta de consentimiento de la SDK. SOLO visual: Permitir y Cancelar
// muestran el estado final en la misma tarjeta; no cierran la pestaña ni
// avisan a la aplicación (en el real: postMessage con el token y window.close).
export function Consentimiento({
  origin,
  sinAcceso = false,
  estadoInicial,
}: {
  origin: string;
  sinAcceso?: boolean;
  estadoInicial?: EstadoMock;
}) {
  const t = useT();
  const [resultado, setResultado] = useState<Resultado>(null);
  const errorSinTarjeta = estadoInicial ? ERRORES_SIN_TARJETA[estadoInicial] : undefined;
  const autorizando = estadoInicial === "autorizando";

  // El texto trae {origin} como marcador: se parte ahí para mostrar el origen
  // en negrita como texto de React (escapado), nunca como HTML.
  const [antes, despues] = t("sdk.authorize.texto").split("{origin}");

  return (
    <main className="flex flex-1 items-center justify-center p-6 sm:p-10">
      <div
        data-testid="sdk-authorize-tarjeta"
        className="flex w-full max-w-md flex-col gap-6 rounded-xl bg-card p-6 text-card-foreground ring-1 ring-foreground/10 sm:p-8"
      >
        <AtlasWordmark className="text-4xl" />

        {errorSinTarjeta ? (
          <p
            role="alert"
            data-testid={`sdk-authorize-${estadoInicial}`}
            className="flex items-start gap-2 rounded-md bg-destructive/10 p-3 text-sm text-destructive"
          >
            <AlertCircle className="mt-0.5 size-4 shrink-0" />
            {t(errorSinTarjeta)}
          </p>
        ) : resultado === null ? (
          <>
            <div className="flex flex-col gap-3">
              <span className="font-mono text-xs uppercase tracking-[0.25em] text-primary">
                {t("sdk.authorize.kicker")}
              </span>
              <h1 className="text-2xl font-semibold tracking-tight text-foreground">
                {t("sdk.authorize.titulo")}
              </h1>
              <p className="text-sm text-muted-foreground" data-testid="sdk-authorize-texto">
                {antes}
                <strong className="font-semibold text-foreground" data-testid="sdk-authorize-origen">
                  {origin}
                </strong>
                {despues}
              </p>
              <p className="text-xs text-muted-foreground">{t("sdk.authorize.alcance")}</p>
              {/* Asesor sin acceso a Hermes: no se le emite token, así que no hay Permitir. */}
              {sinAcceso && (
                <p
                  role="alert"
                  data-testid="sdk-authorize-sin-acceso"
                  className="flex items-start gap-2 rounded-md bg-destructive/10 p-3 text-sm text-destructive"
                >
                  <ShieldAlert className="mt-0.5 size-4 shrink-0" />
                  {t("sdk.authorize.sinAcceso")}
                </p>
              )}
              {estadoInicial === "error-accion" && (
                <p
                  role="alert"
                  data-testid="sdk-authorize-error-accion"
                  className="flex items-start gap-2 rounded-md bg-destructive/10 p-3 text-sm text-destructive"
                >
                  <AlertCircle className="mt-0.5 size-4 shrink-0" />
                  {t("sdk.authorize.errorGenerico")}
                </p>
              )}
            </div>

            <div className="flex justify-end gap-2">
              <Button
                type="button"
                variant="outline"
                data-testid="sdk-authorize-cancelar"
                disabled={autorizando}
                onClick={() => setResultado("cancelado")}
              >
                {t("sdk.authorize.cancelar")}
              </Button>
              {!sinAcceso && (
                <Button
                  type="button"
                  data-testid="sdk-authorize-permitir"
                  disabled={autorizando || estadoInicial === "verificando"}
                  onClick={() => setResultado("permitido")}
                >
                  {t(autorizando ? "sdk.authorize.autorizando" : "sdk.authorize.permitir")}
                </Button>
              )}
            </div>
          </>
        ) : (
          // Estado final: confirma qué pasó y qué tiene que hacer el asesor.
          <p
            role="status"
            data-testid={`sdk-authorize-${resultado}`}
            className="flex items-start gap-2 text-sm text-foreground"
          >
            {resultado === "permitido" ? (
              <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-primary" />
            ) : (
              <XCircle className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
            )}
            {t(resultado === "permitido" ? "sdk.authorize.listo" : "sdk.authorize.cancelado")}
          </p>
        )}
      </div>
    </main>
  );
}
