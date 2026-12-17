"use client";

import { useEffect, useRef, useState } from "react";
import { Bold, ImagePlus, Italic, Link2 } from "lucide-react";
import { ActionTooltip } from "@/components/layout/action-tooltip";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { sanearHtml } from "@/lib/sanear-email";
import { useT } from "@/lib/i18n";

// Imágenes de la firma: PNG, JPG o GIF de hasta 1 MB cada una.
const TIPOS_IMAGEN = ["image/png", "image/jpeg", "image/gif"];
const TAMANO_MAXIMO = 1024 * 1024;

// Firma de la cuenta de email en HTML: editor visual (negrita, cursiva, link e
// imagen) o el HTML pegado tal cual (de un generador de firmas, por ejemplo).
// Las dos pestañas editan el mismo HTML, que siempre pasa por el saneo.
// MOCK: la imagen queda embebida como data URL y no se guarda nada.
// REAL: la imagen se sube a assets/firmas/ del bucket del tenant, olimpo-api
// guarda el HTML saneado y el envío la adjunta inline (CID).
export function FirmaEmail({ inicial }: { inicial?: string }) {
  const t = useT();
  const [html, setHtml] = useState(inicial ?? "");
  const [modo, setModo] = useState<"visual" | "html">("visual");
  const [error, setError] = useState("");
  // Link en edición: null = cerrado. La selección se guarda al abrirlo porque
  // el foco pasa al campo de la URL.
  const [link, setLink] = useState<string | null>(null);
  const seleccion = useRef<Range | null>(null);
  const editor = useRef<HTMLDivElement>(null);
  const archivo = useRef<HTMLInputElement>(null);

  // El editor visual no es controlado por React: al entrar a la pestaña se
  // carga el HTML saneado y cada cambio lo vuelve a leer.
  useEffect(() => {
    if (modo === "visual" && editor.current) editor.current.innerHTML = sanearHtml(html);
    // Solo al cambiar de pestaña: mientras se escribe, el editor manda.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [modo]);

  // Aplica un formato del navegador sobre la selección del editor visual.
  const formato = (comando: string, valor?: string) => {
    editor.current?.focus();
    document.execCommand(comando, false, valor);
    setHtml(editor.current?.innerHTML ?? "");
  };

  const abrirLink = () => {
    const sel = window.getSelection();
    seleccion.current = sel && sel.rangeCount ? sel.getRangeAt(0) : null;
    setLink("https://");
  };

  // Solo http(s) y mailto: el saneo descarta cualquier otro esquema igual.
  const aplicarLink = () => {
    if (link && /^(https?:|mailto:)/i.test(link) && seleccion.current) {
      editor.current?.focus();
      window.getSelection()?.removeAllRanges();
      window.getSelection()?.addRange(seleccion.current);
      formato("createLink", link);
    }
    setLink(null);
  };

  // Valida tipo y tamaño y la inserta donde está el cursor.
  const subirImagen = (f: File | undefined) => {
    if (!f) return;
    if (!TIPOS_IMAGEN.includes(f.type)) return setError(t("cuentas.email.firmaImagenTipo"));
    if (f.size > TAMANO_MAXIMO) return setError(t("cuentas.email.firmaImagenTamano"));
    setError("");
    const lector = new FileReader();
    lector.onload = () => formato("insertImage", String(lector.result));
    lector.readAsDataURL(f);
  };

  return (
    <div className="flex flex-col gap-1.5 lg:col-span-2">
      <div className="flex items-center justify-between gap-2">
        <Label>{t("cuentas.email.firma")}</Label>
        <Tabs value={modo} onValueChange={(v) => setModo(v as "visual" | "html")}>
          <TabsList>
            <TabsTrigger value="visual" data-testid="email-firma-modo-visual">{t("cuentas.email.firmaVisual")}</TabsTrigger>
            <TabsTrigger value="html" data-testid="email-firma-modo-html">HTML</TabsTrigger>
          </TabsList>
        </Tabs>
      </div>

      {modo === "visual" ? (
        <div className="rounded-md border">
          <div className="flex items-center gap-1 border-b p-1">
            <ActionTooltip label={t("cuentas.email.firmaNegrita")} atajo="negrita">
              <Button type="button" aria-label={t("cuentas.email.firmaNegrita")} variant="ghost" size="icon" onClick={() => formato("bold")} data-testid="email-firma-negrita">
                <Bold />
              </Button>
            </ActionTooltip>
            <ActionTooltip label={t("cuentas.email.firmaCursiva")} atajo="cursiva">
              <Button type="button" aria-label={t("cuentas.email.firmaCursiva")} variant="ghost" size="icon" onClick={() => formato("italic")} data-testid="email-firma-cursiva">
                <Italic />
              </Button>
            </ActionTooltip>
            <ActionTooltip label={t("cuentas.email.firmaLink")} atajo="enlace">
              <Button type="button" aria-label={t("cuentas.email.firmaLink")} variant="ghost" size="icon" onClick={abrirLink} data-testid="email-firma-link">
                <Link2 />
              </Button>
            </ActionTooltip>
            <ActionTooltip label={t("cuentas.email.firmaImagen")} atajo="archivo">
              <Button type="button" aria-label={t("cuentas.email.firmaImagen")} variant="ghost" size="icon" onClick={() => archivo.current?.click()} data-testid="email-firma-imagen">
                <ImagePlus />
              </Button>
            </ActionTooltip>
            <input
              ref={archivo}
              type="file"
              accept={TIPOS_IMAGEN.join(",")}
              className="hidden"
              onChange={(e) => {
                subirImagen(e.target.files?.[0]);
                e.target.value = "";
              }}
              data-testid="email-firma-archivo"
            />
          </div>
          {link !== null && (
            <div className="flex items-center gap-2 border-b p-2">
              <Input
                autoFocus
                value={link}
                onChange={(e) => setLink(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), aplicarLink())}
                aria-label={t("cuentas.email.firmaLinkUrl")}
                className="h-8"
                data-testid="email-firma-link-url"
              />
              <ActionTooltip label={t("cuentas.email.firmaLinkAplicar")} atajo="confirmar">
                <Button type="button" size="sm" onClick={aplicarLink} data-testid="email-firma-link-aplicar">
                  {t("cuentas.email.firmaLinkAplicar")}
                </Button>
              </ActionTooltip>
            </div>
          )}
          <div
            ref={editor}
            contentEditable
            suppressContentEditableWarning
            onInput={() => setHtml(editor.current?.innerHTML ?? "")}
            className="min-h-28 p-3 text-sm outline-none [&_img]:inline-block [&_img]:max-h-24 [&_a]:underline"
            aria-label={t("cuentas.email.firma")}
            data-testid="email-firma"
          />
        </div>
      ) : (
        <Textarea
          rows={6}
          value={html}
          onChange={(e) => setHtml(e.target.value)}
          className="font-mono text-xs"
          placeholder="<p><strong>Equipo de Ventas</strong><br>Banco Sur</p>"
          aria-label={t("cuentas.email.firma")}
          data-testid="email-firma-html"
        />
      )}

      {error && <p className="text-xs text-destructive" data-testid="email-firma-error">{error}</p>}
      <p className="text-xs text-muted-foreground">{t("cuentas.email.firmaDesc")}</p>
    </div>
  );
}
