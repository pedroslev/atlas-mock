"use client";

import { useState } from "react";
import { CheckCircle2, ShieldAlert, XCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { AtlasWordmark } from "@/components/auth/atlas-wordmark";
import { useT } from "@/lib/i18n";

type Resultado = "permitido" | "cancelado" | null;

// Tarjeta de consentimiento de la SDK. SOLO visual: Permitir y Cancelar
// muestran el estado final en la misma tarjeta; no cierran la pestaña ni
// avisan a la aplicación (en el real: postMessage con el token y window.close).
export function Consentimiento({ origin, sinAcceso = false }: { origin: string; sinAcceso?: boolean }) {
  const t = useT();
  const [resultado, setResultado] = useState<Resultado>(null);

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

        {resultado === null ? (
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
            </div>

            <div className="flex justify-end gap-2">
              <Button
                type="button"
                variant="outline"
                data-testid="sdk-authorize-cancelar"
                onClick={() => setResultado("cancelado")}
              >
                {t("sdk.authorize.cancelar")}
              </Button>
              {!sinAcceso && (
                <Button
                  type="button"
                  data-testid="sdk-authorize-permitir"
                  onClick={() => setResultado("permitido")}
                >
                  {t("sdk.authorize.permitir")}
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
