"use client";

import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { useT } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import {
  MAX_PARTICIPANTES_PLATAFORMA,
  type ConferenceParams,
  type ConferenciaFormas,
} from "@/lib/mock-data";

// ATLAS-1639 (propuesta, sin acordar con Pedro): solapa "Conferencia" de la
// campaña. Un interruptor general y, debajo, en qué tipos de contacto, a
// quién se puede sumar, cómo (solo consultando primero, o también directo),
// el máximo de participantes y si el asesor se puede retirar. Con el
// interruptor apagado, el resto se ve pero deshabilitado (mismo criterio
// que "Obligar a clasificar" cuando no se permite clasificar).
type ClaveMedio = keyof ConferenceParams["medios"];
type ClaveDestino = keyof ConferenceParams["destinos"];

const MEDIOS: ClaveMedio[] = ["voz", "videoWebcall", "chat", "mensajeria", "mail"];
const DESTINOS: ClaveDestino[] = ["agentes", "supervisores", "colas", "numeroExterno"];
const FORMAS: ConferenciaFormas[] = ["consulta", "consultaODirecto"];

function CasillaConDesc({
  id,
  label,
  description,
  checked,
  disabled,
  onChange,
}: {
  id: string;
  label: string;
  description?: string;
  checked: boolean;
  disabled?: boolean;
  onChange: (v: boolean) => void;
}) {
  return (
    <div className="flex items-start gap-2.5">
      <Checkbox
        id={id}
        checked={checked}
        disabled={disabled}
        onCheckedChange={(v) => onChange(v === true)}
        className="mt-0.5"
      />
      <div className="flex flex-col gap-0.5">
        <Label htmlFor={id} className="text-sm font-medium">
          {label}
        </Label>
        {description && <p className="text-xs text-muted-foreground">{description}</p>}
      </div>
    </div>
  );
}

export function ConferenciaTab({
  value,
  onChange,
}: {
  value: ConferenceParams;
  onChange: (v: ConferenceParams) => void;
}) {
  const t = useT();
  const off = !value.enabled;
  const sinMedios = MEDIOS.every((m) => !value.medios[m]);
  const sinDestinos = DESTINOS.every((d) => !value.destinos[d]);

  return (
    <Card>
      <CardHeader>
        <CardTitle>{t("conferencia.olimpo.titulo")}</CardTitle>
        <CardDescription>{t("conferencia.olimpo.desc")}</CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
        <div className="flex flex-col gap-2 rounded-lg p-3 ring-1 ring-foreground/10">
          <div className="flex items-center justify-between gap-3">
            <Label htmlFor="conf-enabled" className="text-sm font-medium">
              {t("conferencia.olimpo.enabled")}
            </Label>
            <Switch
              id="conf-enabled"
              checked={value.enabled}
              onCheckedChange={(v) => onChange({ ...value, enabled: v })}
            />
          </div>
          <p className="text-xs text-muted-foreground">{t("conferencia.olimpo.enabledDesc")}</p>
        </div>

        <div className={cn("grid gap-4 lg:grid-cols-2", off && "opacity-60")}>
          <fieldset className="flex flex-col gap-3 rounded-lg p-3 ring-1 ring-foreground/10" disabled={off}>
            <legend className="px-1 text-sm font-medium">{t("conferencia.olimpo.mediosTitulo")}</legend>
            {MEDIOS.map((m) => (
              <CasillaConDesc
                key={m}
                id={`conf-medio-${m}`}
                label={t(`conferencia.olimpo.medio.${m}`)}
                description={t(`conferencia.olimpo.medio.${m}Desc`)}
                checked={value.medios[m]}
                disabled={off}
                onChange={(v) => onChange({ ...value, medios: { ...value.medios, [m]: v } })}
              />
            ))}
            {!off && sinMedios && (
              <p className="text-xs text-destructive">{t("conferencia.olimpo.sinMedios")}</p>
            )}
          </fieldset>

          <fieldset className="flex flex-col gap-3 rounded-lg p-3 ring-1 ring-foreground/10" disabled={off}>
            <legend className="px-1 text-sm font-medium">{t("conferencia.olimpo.destinosTitulo")}</legend>
            {DESTINOS.map((d) => (
              <CasillaConDesc
                key={d}
                id={`conf-destino-${d}`}
                label={t(`conferencia.olimpo.destino.${d}`)}
                description={d === "numeroExterno" ? t("conferencia.olimpo.destino.numeroExternoDesc") : undefined}
                checked={value.destinos[d]}
                disabled={off}
                onChange={(v) => onChange({ ...value, destinos: { ...value.destinos, [d]: v } })}
              />
            ))}
            {!off && sinDestinos && (
              <p className="text-xs text-destructive">{t("conferencia.olimpo.sinDestinos")}</p>
            )}
          </fieldset>

          <fieldset className="flex flex-col gap-3 rounded-lg p-3 ring-1 ring-foreground/10" disabled={off}>
            <legend className="px-1 text-sm font-medium">{t("conferencia.olimpo.formasTitulo")}</legend>
            <div role="radiogroup" className="flex flex-col gap-2">
              {FORMAS.map((f) => {
                const sel = value.formas === f;
                return (
                  <button
                    key={f}
                    type="button"
                    role="radio"
                    aria-checked={sel}
                    disabled={off}
                    onClick={() => onChange({ ...value, formas: f })}
                    className={cn(
                      "flex items-start gap-2.5 rounded-md border p-2.5 text-left transition-colors disabled:pointer-events-none",
                      sel ? "border-primary bg-primary/5" : "border-border hover:bg-muted/50"
                    )}
                  >
                    <span
                      className={cn(
                        "mt-0.5 flex size-4 shrink-0 items-center justify-center rounded-full border",
                        sel ? "border-primary" : "border-muted-foreground/50"
                      )}
                    >
                      {sel && <span className="size-2 rounded-full bg-primary" />}
                    </span>
                    <span className="flex flex-col gap-0.5">
                      <span className="text-sm font-medium">{t(`conferencia.olimpo.forma.${f}`)}</span>
                      <span className="text-xs text-muted-foreground">{t(`conferencia.olimpo.forma.${f}Desc`)}</span>
                    </span>
                  </button>
                );
              })}
            </div>
          </fieldset>

          <div className="flex flex-col gap-3">
            <div className="flex flex-col gap-2 rounded-lg p-3 ring-1 ring-foreground/10">
              <Label htmlFor="conf-max" className="text-sm font-medium">
                {t("conferencia.olimpo.maxParticipantes")}
              </Label>
              <div className="flex items-center gap-2">
                <Input
                  id="conf-max"
                  type="number"
                  min={3}
                  max={MAX_PARTICIPANTES_PLATAFORMA}
                  className="h-8 w-24"
                  value={value.maxParticipantes}
                  disabled={off}
                  onChange={(e) =>
                    onChange({
                      ...value,
                      maxParticipantes: Math.min(
                        MAX_PARTICIPANTES_PLATAFORMA,
                        Math.max(3, Math.round(Number(e.target.value)) || 3)
                      ),
                    })
                  }
                />
                <span className="text-xs text-muted-foreground">{t("conferencia.olimpo.personas")}</span>
              </div>
              <p className="text-xs text-muted-foreground">
                {t("conferencia.olimpo.maxParticipantesDesc", { max: MAX_PARTICIPANTES_PLATAFORMA })}
              </p>
            </div>

            <div className="flex flex-col gap-2 rounded-lg p-3 ring-1 ring-foreground/10">
              <div className="flex items-center justify-between gap-3">
                <Label htmlFor="conf-retirarse" className="text-sm font-medium">
                  {t("conferencia.olimpo.permitirRetirarse")}
                </Label>
                <Switch
                  id="conf-retirarse"
                  checked={value.permitirRetirarse}
                  disabled={off}
                  onCheckedChange={(v) => onChange({ ...value, permitirRetirarse: v })}
                />
              </div>
              <p className="text-xs text-muted-foreground">
                {off ? t("conferencia.olimpo.deshabilitado") : t("conferencia.olimpo.permitirRetirarseDesc")}
              </p>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
