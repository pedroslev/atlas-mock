import { SidebarProvider, SidebarInset } from "@/components/ui/sidebar";
import { AdminSidebar } from "@/components/admin/admin-sidebar";
import { AdminHeader } from "@/components/admin/admin-header";

// Shell propio de la Administración Mitrol (consola interna). Mismo patrón que
// el layout del backoffice: SidebarProvider en flex-col para que el header vaya
// punta a punta y el sidebar arranque debajo. No toca el layout del backoffice.
export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <SidebarProvider className="h-dvh w-full flex-col">
      <AdminHeader />
      <div className="flex min-h-0 flex-1">
        <AdminSidebar />
        {/* min-w-0: sin esto, una tabla ancha (p.ej. Grupos de permisos) estira
            el contenido más allá del espacio disponible y corre el encabezado
            y los botones hacia la derecha. Igual que el layout del backoffice. */}
        <SidebarInset className="min-w-0">
          {/* [scrollbar-gutter:stable]: lugar de la barra de scroll reservado
              aunque no scrollee, así el ancho no salta entre pantallas. h-dvh
              (arriba): alto real del viewport en mobile, sin el salto de
              h-screen con la barra del navegador. */}
          <main className="flex flex-1 flex-col gap-6 overflow-y-auto overscroll-none [scrollbar-gutter:stable] px-6 pb-6">
            {children}
          </main>
        </SidebarInset>
      </div>
    </SidebarProvider>
  );
}
