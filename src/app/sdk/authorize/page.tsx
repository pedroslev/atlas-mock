import { Consentimiento } from "./consentimiento";

// Pestaña que abre atlas.agent.login(): el asesor autoriza a otra aplicación
// a operar su PAD. El origen llega por ?origin= (en el real lo resuelve Hermes
// a partir de la clave de la SDK); sin parámetro, uno de ejemplo.
export default async function SdkAuthorizePage({
  searchParams,
}: {
  searchParams: Promise<{ origin?: string | string[]; acceso?: string | string[] }>;
}) {
  const { origin, acceso } = await searchParams;
  // Si el parámetro viene repetido, el primero.
  const valor = Array.isArray(origin) ? origin[0] : origin;
  // MOCK: ?acceso=no muestra el caso del asesor sin acceso a Hermes. REAL: lo
  // decide hermes-worker con HasHermesAccess al pedir el token.
  const sinAcceso = (Array.isArray(acceso) ? acceso[0] : acceso) === "no";
  return <Consentimiento origin={valor?.trim() || "crm.ejemplo.com"} sinAcceso={sinAcceso} />;
}
