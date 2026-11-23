import type { Metadata, Viewport } from "next";
import { getSite, getProducts } from "@/lib/data";
import { PalaceHome } from "@/components/PalaceHome";
import { alternateNewArrivals } from "@/lib/new-arrivals";
import { palaceFont } from "@/lib/palace-font";
import s from "@/components/PalaceHome.module.scss";
export const dynamic = "force-dynamic";
export const viewport: Viewport = { themeColor: "#f3f3f5" };
export async function generateMetadata(): Promise<Metadata> {
  const { settings } = await getSite();
  return {
    title: { absolute: settings.home_name || "hayat Parfume" },
    description:
      "Коллекция парфюмерии. Найдите свой аромат и познакомьтесь с популярными товарами.",
    alternates: { canonical: "/" },
  };
}
export default async function Home() {
  const [{ settings }, popular, fresh] = await Promise.all([
    getSite(),
    getProducts({ badge: "popular", sort: "popular" }),
    getProducts({ badge: "new", sort: "new" }),
  ]);
  return (
    <div className={`${s.page} ${palaceFont.variable}`}>
      <PalaceHome
        settings={settings}
        popularProducts={popular.products.slice(0, 12)}
        newProducts={alternateNewArrivals(fresh.products).slice(0, 12)}
      />
    </div>
  );
}
