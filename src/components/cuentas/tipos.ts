import { Headset, Mail, MessageSquare, Phone, Video } from "lucide-react";
import type { Cuenta } from "@/lib/mock-data";
import type { CanalWorkflow } from "@/lib/mock-workflows";

// Tipos de cuenta que gestiona el ADM de cuentas (Llamada = `sipcall` en la
// base; Chat, Videollamada, Webcall y Email son los canales digitales; Webcall es la llamada de voz por web, sin carrier). Un solo lugar para el
// ícono y la clave de traducción, que usan el alta, el detalle y el listado.
export type TipoCuenta = Extract<Cuenta["tipo"], "Llamada" | "Chat" | "Videollamada" | "Webcall" | "Email">;

// `canal` es el canal del workflow que atiende ese tipo de cuenta: la cuenta
// solo puede elegir workflows de su canal (ver mock-workflows.ts).
export const TIPOS_CUENTA: { value: TipoCuenta; canal: CanalWorkflow; icon: typeof Phone; tKey: string }[] = [
  { value: "Llamada", canal: "sipcall", icon: Phone, tKey: "cuentas.tipo.telefoniaSip" },
  { value: "Chat", canal: "chat", icon: MessageSquare, tKey: "cuentas.tipo.chat" },
  { value: "Videollamada", canal: "videocall", icon: Video, tKey: "cuentas.tipo.videollamada" },
  { value: "Webcall", canal: "webcall", icon: Headset, tKey: "cuentas.tipo.webcall" },
  { value: "Email", canal: "email", icon: Mail, tKey: "cuentas.tipo.email" },
];

/** Ícono y rótulo de un canal de workflow (los mismos que el tipo de cuenta). */
export const infoCanal = (canal: CanalWorkflow) => TIPOS_CUENTA.find((x) => x.canal === canal)!;

/** Canal de workflow de un tipo de cuenta. */
export const canalDeTipo = (tipo: string) => TIPOS_CUENTA.find((x) => x.value === tipo)?.canal;

// Solo la telefonía tiene "uso de la línea" (número, entrante/saliente).
export const esTelefonia = (tipo: string) => tipo === "Llamada";
