// Consentimiento de la SDK: vive fuera del shell del pad (sin header ni
// barra del asesor), igual que /login. Contenedor propio a pantalla completa
// que puede scrollear en mobile (el body es overflow-hidden). Es SOLO visual.
export default function SdkAuthorizeLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    // [scrollbar-gutter:stable]: lugar de la barra de scroll reservado aunque
    // el contenido no scrollee, así el ancho no salta.
    <div className="flex h-full flex-col overflow-y-auto [scrollbar-gutter:stable] bg-background">
      {children}
    </div>
  );
}
