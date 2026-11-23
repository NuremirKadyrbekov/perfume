import type { Metadata, Viewport } from "next";
import { redirect } from "next/navigation";
import { getCatalogResults, getSite } from "@/lib/data";
import {normalizeGenderCategory} from "@/lib/gender-categories";
import { readCatalogParams } from "@/lib/catalog-state";
import { PalaceCatalog } from "@/components/PalaceCatalog";
import { palaceFont } from "@/lib/palace-font";
import s from "@/components/PalaceCatalog.module.scss";
export const metadata: Metadata = {
  title: { absolute: "Каталог | Hayat Parfume" },
  description:
    "Каталог парфюмерии. Поиск по названию, бренду и описанию, фильтры по категории, цене и наличию.",
  alternates: { canonical: "/catalog" },
};
export const viewport: Viewport = { themeColor: "#f4f4f6" };
export const dynamic = "force-dynamic";
export default async function Catalog({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const raw = await searchParams;
  const params = new URLSearchParams();
  Object.entries(raw).forEach(([key, value]) => {
    if (value) params.set(key, Array.isArray(value) ? value[0] : value);
  });
  const { filters, view } = readCatalogParams(params);
  if (view === "favorites") {
    params.delete("view");
    redirect(`/favorites${params.size ? `?${params}` : ""}`);
  }
  const [{ settings, categories }, result] = await Promise.all([
    getSite(),
    getCatalogResults(filters),
  ]);
  return (
    <div className={`${s.page} ${palaceFont.variable}`}>
      <PalaceCatalog
        settings={settings}
        categories={categories}
        initialFilters={normalizeGenderCategory(filters,categories,settings)}
        initialView={view}
        initialProducts={result.products}
        initialCount={result.count}
        initialFetchedAt={Date.now()}
      />
    </div>
  );
}
