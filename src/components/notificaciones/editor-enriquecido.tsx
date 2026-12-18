"use client";

import { useRef, useState } from "react";
import { Bold, Heading, Italic, Link2, List, ListOrdered, Strikethrough, Underline } from "lucide-react";
import { ActionTooltip } from "@/components/layout/action-tooltip";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { escaparHtml, sanearHtml } from "@/lib/sanear-email";
import { useT } from "@/lib/i18n";
import type { NombreAtajo } from "@/lib/atajos";
import { cn } from "@/lib/utils";

// Estilos del mensaje: los mismos al escribirlo y al leerlo.
const ESTILO_MENSAJE =
  "text-sm leading-relaxed break-words [&_a]:text-primary [&_a]:underline [&_h3]:my-1 [&_h3]:text-base [&_h3]:font-semibold [&_li]:my-0.5 [&_ol]:my-1 [&_ol]:list-decimal [&_ol]:pl-5 [&_p]:my-1 [&_ul]:my-1 [&_ul]:list-disc [&_ul]:pl-5";

/** Mensaje enriquecido ya enviado. Los enlaces abren en otra pestaña. */
// MOCK: sanea en el navegador con la lista blanca de los emails.
// REAL: el backend sanea al recibir, con una lista blanca que solo admite los
// formatos de esta barra, y cada aplicativo vuelve a sanear al mostrar.
export function MensajeEnriquecido({ html, className }: { html: string; className?: string }) {
  return (
    <div
      className={cn(ESTILO_MENSAJE, className)}
      dangerouslySetInnerHTML={{ __html: sanearHtml(html).replace(/<a /g, '<a target="_blank" ') }}
    />
  );
}

// El id de cada formato es el comando del navegador, salvo título y enlace.
// Cada botón con su atajo de formato: actúa con el foco en el mensaje (soloEnCampo).
const BOTONES: { id: string; icono: typeof Bold; atajo: NombreAtajo }[] = [
  { id: "titulo", icono: Heading, atajo: "titulo" },
  { id: "bold", icono: Bold, atajo: "negrita" },
  { id: "italic", icono: Italic, atajo: "cursiva" },
  { id: "underline", icono: Underline, atajo: "subrayado" },
  { id: "strikeThrough", icono: Strikethrough, atajo: "tachado" },
  { id: "insertUnorderedList", icono: List, atajo: "lista" },
  { id: "insertOrderedList", icono: ListOrdered, atajo: "listaNumerada" },
  { id: "enlace", icono: Link2, atajo: "enlace" },
];
const ESTADOS = ["bold", "italic", "underline", "strikeThrough", "insertUnorderedList", "insertOrderedList"];

// Editor del mensaje. Lo que se pega entra como texto, sin el formato de
// origen: así no se cuelan estilos ni imágenes de otro lado.
export function EditorEnriquecido({
  id,
  inicial = "",
  onChange,
}: {
  id: string;
  /** El mensaje con el que abre, al editar. */
  inicial?: string;
  /** El HTML y el largo del texto visible. */
  onChange: (html: string, largo: number) => void;
}) {
  const t = useT();
  const editor = useRef<HTMLDivElement>(null);
  // Se fija al abrir: después lo que vale es lo que la persona escribe.
  const [contenidoInicial] = useState(() => ({ __html: sanearHtml(inicial) }));
  const seleccion = useRef<Range | null>(null);
  const [activos, setActivos] = useState<string[]>([]);
  // Enlace en edición: null = cerrado.
  const [enlace, setEnlace] = useState<string | null>(null);

  function refrescar() {
    const ahora = ESTADOS.filter((e) => document.queryCommandState(e));
    if (document.queryCommandValue("formatBlock").toLowerCase() === "h3") ahora.push("titulo");
    setActivos(ahora);
  }

  function avisar() {
    const el = editor.current;
    if (!el) return;
    // El navegador tacha con <strike>, que el saneo no admite.
    onChange(el.innerHTML.replace(/<(\/?)strike\b/gi, "<$1s"), (el.textContent ?? "").trim().length);
    refrescar();
  }

  function aplicar(comando: string, valor?: string) {
    editor.current?.focus();
    document.execCommand(comando, false, valor);
    avisar();
  }

  function abrirEnlace() {
    const sel = window.getSelection();
    const dentro = sel?.rangeCount && editor.current?.contains(sel.anchorNode);
    seleccion.current = dentro ? sel.getRangeAt(0).cloneRange() : null;
    setEnlace("https://");
  }

  // Solo http(s) y mailto: el saneo descarta cualquier otro esquema igual.
  const enlaceValido = enlace !== null && /^(https?:\/\/\S+\.\S+|mailto:\S+@\S+)$/i.test(enlace.trim());

  function aplicarEnlace() {
    if (!enlaceValido || enlace === null) return;
    const url = enlace.trim();
    editor.current?.focus();
    const sel = window.getSelection();
    if (seleccion.current && sel) {
      sel.removeAllRanges();
      sel.addRange(seleccion.current);
    }
    // Sin texto seleccionado se inserta la dirección como texto del enlace.
    if (!seleccion.current || seleccion.current.collapsed) {
      const seguro = escaparHtml(url);
      aplicar("insertHTML", `<a href="${seguro}">${seguro}</a>&nbsp;`);
    } else aplicar("createLink", url);
    setEnlace(null);
  }

  function usar(id: string) {
    if (id === "enlace") abrirEnlace();
    else if (id === "titulo") aplicar("formatBlock", activos.includes("titulo") ? "p" : "h3");
    else aplicar(id);
  }

  return (
    <div className="flex flex-col rounded-lg border border-input min-h-0 flex-1 focus-within:ring-2 focus-within:ring-ring">
      <div className="flex flex-wrap items-center gap-0.5 border-b p-1" role="toolbar" aria-label={t("notificaciones.editor.barra")}>
        {BOTONES.map((b) => (
          <ActionTooltip key={b.id} label={t(`notificaciones.editor.${b.id}`)} atajo={b.atajo}>
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              aria-label={t(`notificaciones.editor.${b.id}`)}
              aria-pressed={activos.includes(b.id)}
              className={cn(activos.includes(b.id) && "bg-accent text-accent-foreground")}
              // No le saca el foco al mensaje: el formato va sobre lo seleccionado.
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => usar(b.id)}
              data-testid={`notif-formato-${b.id}`}
            >
              <b.icono />
            </Button>
          </ActionTooltip>
        ))}
      </div>
      {enlace !== null && (
        <div className="flex items-center gap-2 border-b p-2" data-no-vigilar>
          <Input
            autoFocus
            value={enlace}
            onChange={(e) => setEnlace(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                aplicarEnlace();
              }
              // Esc cierra solo el enlace, no la ventana.
              if (e.key === "Escape") {
                e.stopPropagation();
                setEnlace(null);
              }
            }}
            aria-label={t("notificaciones.editor.direccion")}
            data-testid="notif-enlace-url"
          />
          <ActionTooltip label={t("notificaciones.editor.insertar")} atajo="confirmar">
            <Button type="button" size="sm" disabled={!enlaceValido} onClick={aplicarEnlace}>
              {t("notificaciones.editor.insertar")}
            </Button>
          </ActionTooltip>
        </div>
      )}
      <div
        ref={editor}
        id={id}
        role="textbox"
        aria-multiline="true"
        aria-label={t("notificaciones.enviar.mensaje")}
        contentEditable
        suppressContentEditableWarning
        dangerouslySetInnerHTML={contenidoInicial}
        onInput={avisar}
        onKeyUp={refrescar}
        onMouseUp={refrescar}
        onPaste={(e) => {
          e.preventDefault();
          document.execCommand("insertText", false, e.clipboardData.getData("text/plain"));
        }}
        onDrop={(e) => e.preventDefault()}
        className={cn(ESTILO_MENSAJE, "min-h-12 flex-1 overflow-y-auto p-3 outline-none")}
        data-testid="notif-mensaje"
      />
    </div>
  );
}
