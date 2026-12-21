"use client";

import { PageHeader } from "@/components/layout/page-header";
import { useT } from "@/lib/i18n";

export function NoEsta({ texto }: { texto: string }) {
  const t = useT();
  return (
    <div className="flex flex-col gap-6">
      <PageHeader title={t("reporteria.titulo")} backHref="/reporteria" />
      <p className="text-muted-foreground">{texto}</p>
    </div>
  );
}
