"use client";

import { useEffect, useRef, useState } from "react";
import { AlertCircle, Bot, FileText, LayoutTemplate, Mail, Paperclip, Send, X } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { plantillas, type Plantilla } from "@/lib/mock-data";
import { DialogoPlantillas } from "@/components/plantillas/dialogo-plantillas";
import { useVariablesHermes } from "@/components/pad-mock/variables-hermes";
import { quitarArchivos, resolverVariables, variablesPendientes, marcadorFaltante } from "@/lib/plantillas";
import { componerEmail } from "@/lib/componer-email";
import { escaparHtml, sanearCss, sanearHtml } from "@/lib/sanear-email";
import { useT } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import { formatoTamano } from "@/components/pad-mock/conversation-panel";
import type { AdjuntoChat, DatosMail, MensajeMail } from "@/lib/pad-mock/data";

// Pantalla de una interacción de email en el PAD: el hilo y el redactor.
// - Entrante: el hilo que llegó (con la respuesta automática del flujo, si la
//   hubo) y el redactor para responder en el mismo hilo.
// - Saliente manual: el asesor eligió una campaña con la cuenta de email como
//   saliente y escribe un mail nuevo; al enviarlo, queda como hilo.
// Todo mail saliente sale desde la casilla de la cuenta, con su firma, y lleva
// en References la raíz del hilo (conversation_ref, ADR-IDIGITALES-001).
// MOCK: el envío agrega el mail al hilo local; los adjuntos solo guardan
// nombre y tamaño. REAL: hermes-worker publica el mensaje saliente y lo envía
// atlas-gateway por SES.

// MOCK: el grupo de plantillas de la campaña de ejemplo. REAL: el de la campaña
// de la interacción (ListAgentCampaigns), como en el chat.
const GRUPO_PLANTILLAS_MAIL_MOCK = "pg-email-comercial";

// Tipografía de la firma en la vista previa (el iframe no hereda la de la app).
const CSS_FIRMA = "body{margin:6px 8px;font-family:Arial,Helvetica,sans-serif;font-size:13px;color:#1f2937}";

// Documento aislado (iframe sin permisos) para HTML del tenant: firma y
// plantillas HTML. Siempre saneado.
function VistaHtml({ html, css = "", alto, testId }: { html: string; css?: string; alto: number; testId: string }) {
  return (
    <iframe
      title={testId}
      sandbox=""
      srcDoc={componerEmail(sanearHtml(html), sanearCss(css))}
      className="w-full rounded-md border bg-white"
      style={{ height: alto }}
      data-testid={testId}
    />
  );
}

function Adjuntos({ adjuntos }: { adjuntos: AdjuntoChat[] }) {
  return (
    <div className="flex flex-wrap gap-2">
      {adjuntos.map((a) => (
        <a
          key={a.nombre}
          href={a.url}
          target="_blank"
          rel="noopener noreferrer"
          className={cn(
            "flex items-center gap-1.5 rounded-md border px-2 py-1 text-xs",
            a.url ? "hover:bg-muted" : "pointer-events-none"
          )}
        >
          <FileText className="size-3.5 text-muted-foreground" />
          {a.nombre}
          <span className="text-muted-foreground">· {a.tamano}</span>
        </a>
      ))}
    </div>
  );
}

// Un mail del hilo, como en un cliente de correo: remitente, destinatario,
// fecha, asunto, cuerpo y adjuntos.
export function TarjetaMail({ mail }: { mail: MensajeMail }) {
  const t = useT();
  return (
    <article
      className={cn("flex flex-col gap-2 rounded-xl border bg-card p-4", mail.autor === "agente" && "border-primary/30 bg-primary/5")}
      data-testid="mail-hilo-item"
    >
      <header className="flex flex-wrap items-start justify-between gap-2 text-xs">
        <div className="flex flex-col gap-0.5">
          <span className="text-sm font-medium">{mail.de}</span>
          <span className="text-muted-foreground">
            {t("padMock.mail.para")}: {mail.para}
          </span>
        </div>
        <div className="flex items-center gap-2 text-muted-foreground">
          {mail.automatica && (
            <Badge variant="outline" className="gap-1 font-normal">
              <Bot className="size-3" />
              {t("padMock.mail.automatica")}
            </Badge>
          )}
          {mail.fecha}
        </div>
      </header>
      <p className="text-sm font-medium">{mail.asunto}</p>
      <p className="whitespace-pre-wrap text-sm">{mail.texto}</p>
      {mail.adjuntos && mail.adjuntos.length > 0 && <Adjuntos adjuntos={mail.adjuntos} />}
      {/* Saliente que no se pudo enviar: el asesor ve el motivo en el hilo. */}
      {mail.fallido && (
        <p className="flex items-center gap-1.5 text-xs text-destructive" data-testid="mail-fallido">
          <AlertCircle className="size-3.5 shrink-0" />
          {t("padMock.mail.noEnviado", { motivo: mail.fallido })}
        </p>
      )}
    </article>
  );
}

export function ConversacionMail({
  mail,
  para,
  datosCliente,
  campania,
  finalizada = false,
}: {
  mail: DatosMail;
  /** Nombre de la campaña, para {{campania.nombre}}. */
  campania?: string;
  /** Dirección del cliente a la que se responde o escribe. */
  para: string;
  datosCliente?: Record<string, string>;
  finalizada?: boolean;
}) {
  const t = useT();
  const [hilo, setHilo] = useState<MensajeMail[]>(mail.hilo);
  const nuevo = hilo.length === 0;
  // El asunto no cambia, para que el mail quede en la conversación del cliente: una
  // respuesta lleva el del primer mail del hilo, tal cual. Solo un mail nuevo lo
  // elige, hasta enviarlo; ese envío abre el hilo y desde ahí queda fijo.
  const [asuntoNuevo, setAsunto] = useState("");
  const asunto = nuevo ? asuntoNuevo : (hilo[0]?.asunto ?? "");
  const [texto, setTexto] = useState("");
  // Plantilla de email elegida: con cuerpo HTML se envía su HTML (vista previa
  // abajo) en lugar del texto; con texto plano, se vuelca en el cuerpo.
  const [plantillaHtmlId, setPlantillaHtmlId] = useState<string | null>(null);
  const [adjuntos, setAdjuntos] = useState<AdjuntoChat[]>([]);
  const archivo = useRef<HTMLInputElement>(null);
  // Al llegar o enviar un mail, el hilo baja hasta el último.
  const finHilo = useRef<HTMLDivElement>(null);
  useEffect(() => {
    finHilo.current?.scrollIntoView({ block: "end" });
  }, [hilo.length]);

  const [dialogoAbierto, setDialogoAbierto] = useState(false);
  const plantillaHtml = plantillas.find((p) => p.id === plantillaHtmlId);
  const datos = { ...datosCliente, "campania.nombre": campania ?? "", "asesor.nombre": "Marina" };
  // «{{» en el asunto y en el mensaje: inserta el dato del cliente, o su
  // marcador ([NOMBRE]) si falta, que bloquea Enviar hasta completarlo.
  const faltante = (clave: string) => marcadorFaltante(clave);
  const varsAsunto = useVariablesHermes(datos, setAsunto);
  const varsTexto = useVariablesHermes(datos, setTexto);
  const sinDato = [
    ...new Set([
      ...(nuevo ? variablesPendientes(asunto, datos) : []),
      ...variablesPendientes(texto, datos),
      // Plantilla HTML: lo que le falta también bloquea Enviar.
      ...(plantillaHtml ? variablesPendientes(resolverVariables(plantillaHtml.contenido, datos, { faltante }).texto, datos) : []),
    ]),
  ];

  // Elegir plantilla: resuelve las variables con los datos del cliente; el
  // asunto de la plantilla solo se usa en un mail nuevo (la respuesta sigue
  // el hilo). Sus archivos quedan adjuntos.
  const usarPlantilla = (p: Plantilla) => {
    if (nuevo && p.asunto) setAsunto(resolverVariables(p.asunto, datos, { faltante }).texto);
    if (p.bodyFormat === "html") setPlantillaHtmlId(p.id);
    else {
      setPlantillaHtmlId(null);
      // Las marcas [[archivo:…]] no van en el cuerpo: el archivo va adjunto.
      setTexto(quitarArchivos(resolverVariables(p.contenido, datos, { faltante }).texto));
    }
    setAdjuntos((cur) => [
      ...cur,
      ...p.adjuntos.filter((a) => !cur.some((c) => c.nombre === a.nombre)).map((a) => ({ nombre: a.nombre, tamano: a.tamano, esImagen: false })),
    ]);
  };

  const htmlPlantilla = plantillaHtml
    ? quitarArchivos(resolverVariables(plantillaHtml.contenido, datos, { transformar: escaparHtml }).texto)
    : "";
  const puedeEnviar =
    !finalizada &&
    sinDato.length === 0 &&
    (!nuevo || asunto.trim() !== "") &&
    (texto.trim() !== "" || plantillaHtml !== undefined);

  const enviar = () => {
    if (!puedeEnviar) return;
    const fecha = new Date().toLocaleString("es-AR", { day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" }).replace(",", "");
    setHilo((cur) => [
      ...cur,
      {
        autor: "agente",
        de: `${mail.remitente} <${mail.casilla}>`,
        para,
        asunto: asunto.trim(),
        // En el hilo del mock la plantilla HTML se ve por su nombre.
        texto: plantillaHtml ? `${t("padMock.mail.plantillaEnviada")}: ${plantillaHtml.nombre}` : texto,
        fecha,
        adjuntos: adjuntos.length ? adjuntos : undefined,
        // MOCK: la cuenta con un error conocido falla siempre. REAL: el estado
        // llega por el evento de envío de atlas-gateway.
        fallido: mail.errorEnvio,
      },
    ]);
    setTexto("");
    setPlantillaHtmlId(null);
    setAdjuntos([]);
  };

  return (
    <div className="flex h-full min-h-0 flex-col">
      <div className="min-h-0 flex-1 overflow-y-auto p-4">
        {nuevo ? (
          <p className="text-sm text-muted-foreground" data-testid="mail-nuevo-aviso">
            {t("padMock.mail.nuevoAviso", { casilla: mail.casilla })}
          </p>
        ) : (
          <div className="flex flex-col gap-3" data-testid="mail-hilo">
            {hilo.map((m, i) => (
              <TarjetaMail key={i} mail={m} />
            ))}
            <div ref={finHilo} />
          </div>
        )}
      </div>

      {finalizada ? (
        <p className="border-t px-4 py-3 text-sm text-muted-foreground">{t("padMock.mail.finalizada")}</p>
      ) : (
        <form
          className="flex max-h-[60%] shrink-0 flex-col gap-2 overflow-y-auto border-t bg-card p-4"
          onSubmit={(e) => {
            e.preventDefault();
            enviar();
          }}
          data-testid="mail-redactor"
        >
          <div className="grid grid-cols-[auto_1fr] items-center gap-x-3 gap-y-2 text-sm">
            <span className="text-xs text-muted-foreground">{t("padMock.mail.de")}</span>
            <span className="text-xs">{mail.remitente} &lt;{mail.casilla}&gt;</span>
            <span className="text-xs text-muted-foreground">{t("padMock.mail.para")}</span>
            <span className="text-xs" data-testid="mail-para">{para}</span>
            {nuevo ? (
              <>
                <Label htmlFor="mail-asunto" className="text-xs font-normal text-muted-foreground">
                  {t("padMock.mail.asunto")}
                </Label>
                <div className="relative">
                  <Input
                    id="mail-asunto"
                    className="h-8"
                    value={asunto}
                    onChange={(e) => {
                      setAsunto(e.target.value);
                      varsAsunto.evaluar(e.currentTarget);
                    }}
                    onKeyDown={(e) => {
                      varsAsunto.onKeyDown(e);
                      // Enter en el asunto no envía: se envía con el botón.
                      if (!e.defaultPrevented && e.key === "Enter") e.preventDefault();
                    }}
                    onSelect={(e) => varsAsunto.evaluar(e.currentTarget)}
                    onBlur={varsAsunto.cerrar}
                    placeholder={t("padMock.mail.asuntoPlaceholder")}
                    data-testid="mail-asunto"
                  />
                  {varsAsunto.lista}
                </div>
              </>
            ) : (
              // En un hilo el asunto es fijo, como De y Para: texto, no un campo (un mail sin
              // asunto se responde sin asunto).
              <>
                <span className="text-xs text-muted-foreground">{t("padMock.mail.asunto")}</span>
                <span className={cn("text-xs", !asunto && "text-muted-foreground")} data-testid="mail-asunto">
                  {asunto || t("padMock.mail.sinAsunto")}
                </span>
              </>
            )}
          </div>

          {plantillaHtml ? (
            <div className="flex flex-col gap-1">
              <div className="flex items-center justify-between text-xs">
                <span className="flex items-center gap-1.5 font-medium">
                  <LayoutTemplate className="size-3.5" />
                  {plantillaHtml.nombre}
                </span>
                <Button type="button" variant="ghost" size="sm" onClick={() => setPlantillaHtmlId(null)} data-testid="mail-quitar-plantilla">
                  <X />
                  {t("padMock.mail.quitarPlantilla")}
                </Button>
              </div>
              <VistaHtml html={htmlPlantilla} css={plantillaHtml.cuerpoCss} alto={220} testId="mail-plantilla-vista" />
            </div>
          ) : (
            <div className="relative">
              <Textarea
                rows={5}
                value={texto}
                onChange={(e) => {
                  setTexto(e.target.value);
                  varsTexto.evaluar(e.currentTarget);
                }}
                onKeyDown={varsTexto.onKeyDown}
                onSelect={(e) => varsTexto.evaluar(e.currentTarget)}
                onBlur={varsTexto.cerrar}
                placeholder={t("padMock.mail.cuerpoPlaceholder")}
                aria-label={t("padMock.mail.cuerpo")}
                data-testid="mail-cuerpo"
              />
              {varsTexto.lista}
            </div>
          )}

          {sinDato.length > 0 && (
            <p className="text-xs text-warning" data-testid="mail-sin-dato">
              {t("padMock.mail.sinDato", { campos: sinDato.map((c) => marcadorFaltante(c)).join(", ") })}
            </p>
          )}

          {adjuntos.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {adjuntos.map((a) => (
                <span key={a.nombre} className="flex items-center gap-1 rounded-md border px-2 py-1 text-xs">
                  <FileText className="size-3.5 text-muted-foreground" />
                  {a.nombre}
                  <button
                    type="button"
                    aria-label={t("padMock.mail.quitarAdjunto", { nombre: a.nombre })}
                    onClick={() => setAdjuntos((cur) => cur.filter((x) => x.nombre !== a.nombre))}
                  >
                    <X className="size-3" />
                  </button>
                </span>
              ))}
            </div>
          )}

          {/* La firma de la cuenta se agrega sola al final; acá solo se ve. */}
          <div className="flex flex-col gap-1">
            <span className="text-xs text-muted-foreground">{t("padMock.mail.firma")}</span>
            <VistaHtml html={mail.firma} css={CSS_FIRMA} alto={56} testId="mail-firma" />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Button type="button" variant="outline" size="sm" onClick={() => setDialogoAbierto(true)} data-testid="mail-plantilla">
                <LayoutTemplate />
                {t("padMock.mail.plantilla")}
              </Button>
              {dialogoAbierto && (
                <DialogoPlantillas
                  canal="email"
                  grupoId={GRUPO_PLANTILLAS_MAIL_MOCK}
                  datos={datos}
                  open={dialogoAbierto}
                  onOpenChange={setDialogoAbierto}
                  onElegir={usarPlantilla}
                />
              )}
              <Button type="button" variant="outline" size="sm" onClick={() => archivo.current?.click()} data-testid="mail-adjuntar">
                <Paperclip />
                {t("padMock.mail.adjuntar")}
              </Button>
              <input
                ref={archivo}
                type="file"
                multiple
                className="hidden"
                onChange={(e) => {
                  const nuevos = Array.from(e.target.files ?? []).map((f) => ({
                    nombre: f.name,
                    tamano: formatoTamano(f.size),
                    esImagen: f.type.startsWith("image/"),
                  }));
                  setAdjuntos((cur) => [...cur, ...nuevos.filter((n) => !cur.some((c) => c.nombre === n.nombre))]);
                  e.target.value = "";
                }}
              />
            </div>
            <Button type="submit" disabled={!puedeEnviar} data-testid="mail-enviar">
              <Send />
              {t("padMock.mail.enviar")}
            </Button>
          </div>
        </form>
      )}
    </div>
  );
}

// Historial: la conversación completa de un mail (todas sus interacciones,
// por conversation_ref), con las respuestas automáticas del flujo.
export function ConversacionMailDialog({
  open,
  onOpenChange,
  titulo,
  hilo,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  titulo: string;
  hilo: MensajeMail[];
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-2xl" data-testid="conversacion-mail">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-1.5 text-base">
            <Mail className="size-4 text-muted-foreground" />
            {titulo}
          </DialogTitle>
        </DialogHeader>
        <div className="flex max-h-[65vh] flex-col gap-3 overflow-y-auto pr-1">
          {hilo.map((m, i) => (
            <TarjetaMail key={i} mail={m} />
          ))}
        </div>
      </DialogContent>
    </Dialog>
  );
}
