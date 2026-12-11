import { Consentimiento, ESTADOS_MOCK, type EstadoMock } from "./consentimiento";

// Pestaña que abre atlas.agent.login(): el asesor autoriza a otra aplicación
// a operar su PAD. El origen llega por ?origin= (en el real lo resuelve Hermes
// a partir de la clave de la SDK); sin parámetro, uno de ejemplo.
export default async function SdkAuthorizePage({
  searchParams,
}: {
  searchParams: Promise<{
    origin?: string | string[];
    acceso?: string | string[];
    estado?: string | string[];
  }>;
}) {
  const { origin, acceso, estado } = await searchParams;
  // Si un parámetro viene repetido, el primero.
  const primero = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);
  const valor = primero(origin);
  // MOCK: ?acceso=no muestra el caso del asesor sin acceso a Hermes. REAL: lo
  // decide hermes-worker con HasHermesAccess al pedir el token.
  const sinAcceso = primero(acceso) === "no";
  // MOCK: ?estado= muestra cada estado de espera o error de la pantalla (ver ESTADOS_MOCK).
  // REAL: los decide la pantalla según la query del worker, la ventana que la abrió y la
  // respuesta de POST /api/agent/token.
  const pedido = primero(estado);
  const estadoInicial = ESTADOS_MOCK.find((e) => e === pedido) as EstadoMock | undefined;
  return (
    <Consentimiento
      origin={valor?.trim() || "crm.ejemplo.com"}
      sinAcceso={sinAcceso}
      estadoInicial={estadoInicial}
    />
  );
}
