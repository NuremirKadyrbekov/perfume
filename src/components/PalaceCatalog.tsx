"use client";
import {PUBLIC_DATA_FRESH_MS} from '@/lib/cache-policy';
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { motion, useReducedMotion } from "motion/react";
import { Grid2X2, Heart, Search, SlidersHorizontal, X } from "./Icons";
import { PalaceDialog } from "./PalaceDialog";
import { CatalogCard } from "./CatalogCard";
import { ProductGridSkeleton } from "./PageSkeleton";
import { ClientHeader } from "./ClientHeader";
import { useFavorites } from "@/lib/use-favorites";
import {
  activeFilterCount,
  catalogParams,
  readCatalogParams,
  readFavoriteIds,
  FAVORITES_KEY,
  type CatalogView,
} from "@/lib/catalog-state";
import {catalogGenders,visibleGenderCategories,normalizeGenderCategory} from '@/lib/gender-categories';
import {catalogCache,catalogCacheKey,PUBLIC_DATA_CHANGED,type CatalogResult} from '@/lib/catalog-cache';
import { PAGE_SIZE, parseFilters } from "@/lib/catalog";
import type { Category, Filters, Product, Settings } from "@/lib/types";
import s from "./PalaceCatalog.module.scss";

const genderOptions=catalogGenders;

type Props = {
  settings: Settings;
  categories: Category[];
  initialFilters: Filters;
  initialView: CatalogView;
  initialProducts: Product[];
  initialCount: number;
  initialFetchedAt: number;
};
export function PalaceCatalog({
  settings,
  categories,
  initialFilters,
  initialView,
  initialProducts,
  initialCount,
  initialFetchedAt,
}: Props) {
  const [initialFavoriteResult]=useState(()=>{
    if(initialView!=='favorites'||typeof window==='undefined')return undefined;
    try{return catalogCache.peek(catalogCacheKey(initialFilters,'favorites',readFavoriteIds(localStorage.getItem(FAVORITES_KEY))))?.value;}
    catch{return undefined;}
  });
  const [filters, setFilters] = useState(initialFilters),
    [view, setView] = useState(initialView);
  const [query, setQuery] = useState(initialFilters.q || "");
  const [products, setProducts] = useState(initialFavoriteResult?.products??initialProducts),
    [count, setCount] = useState(initialFavoriteResult?.count??initialCount);
  const [loading, setLoading] = useState(initialView === "favorites"&&!initialFavoriteResult),
    [error, setError] = useState(""),
    [reload, setReload] = useState(0);
  const [filterOpen, setFilterOpen] = useState(false),
    [draft, setDraft] = useState(initialFilters),
    [filterError, setFilterError] = useState("");
  const favorites = useFavorites();
  const reduced = useReducedMotion();
  const countFilters = activeFilterCount(filters),
    page = parseFilters(filters).page,
    pages = Math.ceil(count / PAGE_SIZE);
  const idsKey = view === "favorites" ? favorites.ids.join(",") : "";
  const requestKey = JSON.stringify({ filters, view, idsKey, reload });
  const refreshAfter=useRef(initialFetchedAt);
  const initialSignature = JSON.stringify({
    initialFilters,
    initialView,
    initialProducts,
    initialCount,
  });
  const lastInitial = useRef(initialSignature);
  useEffect(() => {
    if (lastInitial.current === initialSignature) return;
    lastInitial.current = initialSignature;
    setFilters(initialFilters);
    setView(initialView);
    setQuery(initialFilters.q || "");
    setProducts(initialProducts);
    setCount(initialCount);
    setError("");
    refreshAfter.current=initialFetchedAt;
  }, [
    initialSignature,
    initialFilters,
    initialView,
    initialProducts,
    initialCount,
    initialFetchedAt,
  ]);
  function navigate(
    next: Filters,
    nextView: CatalogView = view,
    replace = false,
  ) {
    next=normalizeGenderCategory({...next,gender:next.gender||'men'},categories,settings);
    setFilters(next);
    setView(nextView);
    setQuery(next.q || "");
    setError("");
    const params = catalogParams(next, nextView);
    if (nextView === "favorites") params.delete("view");
    const url = `${nextView === "favorites" ? "/favorites" : "/catalog"}${params.size ? `?${params}` : ""}`;
    if (replace) window.history.replaceState(null, "", url);
    else window.history.pushState(null, "", url);
  }
  useEffect(() => {
    const sync = () => {
      const next = readCatalogParams(
        new URLSearchParams(window.location.search),
      );
      const normalized=normalizeGenderCategory(next.filters,categories,settings);
      setFilters(normalized);
      setView(
        window.location.pathname === "/favorites" ? "favorites" : next.view,
      );
      setQuery(normalized.q || "");
    };
    window.addEventListener("popstate", sync);
    return () => window.removeEventListener("popstate", sync);
  }, [categories,settings]);
  useEffect(() => {
    if (query === (filters.q || "")) return;
    const timer = setTimeout(
      () =>
        navigate({ ...filters, q: query.slice(0, 100), page: "1" }, view, true),
      300,
    );
    return () => clearTimeout(timer);
  }, [query, filters, view]);
  useEffect(()=>{
    // Seed only once per server response, never extend freshness on every render.
    if(initialView==='catalog')catalogCache.seed(catalogCacheKey(initialFilters,initialView),{products:initialProducts,count:initialCount},initialFetchedAt);
  },[initialFilters,initialView,initialProducts,initialCount,initialFetchedAt]);
  const lastReload=useRef(reload);
  useEffect(() => {
    if (view === "favorites" && !favorites.ready) return;
    let active=true;
    const key=catalogCacheKey(filters,view,idsKey.split(',').filter(Boolean));
    const cached=catalogCache.peek(key);
    const force=lastReload.current!==reload;lastReload.current=reload;
    if(cached){setProducts(cached.value.products);setCount(cached.value.count);}
    else {setProducts([]);setCount(0);}
    setError('');
    if(cached?.fresh&&!force){setLoading(false);return;}
    setLoading(true);
    const params=catalogParams(filters,view);
    if(view==='favorites')params.set('ids',idsKey);
    // Shared requests survive unmount; a departed view only unsubscribes.
    catalogCache.load(key,async()=>{
      const res=await fetch(`/api/catalog?${params}`,{cache:'no-store'});
      const data=await res.json();
      if(!res.ok)throw new Error(data.error||'Не удалось загрузить товары');
      return data as CatalogResult;
    },force).then(data=>{
      if(active){setProducts(data.products);setCount(data.count);refreshAfter.current=Date.now();}
    }).catch(e=>{if(active)setError(e instanceof Error?e.message:'Ошибка загрузки');})
      .finally(()=>{if(active)setLoading(false);});
    return()=>{active=false;};
  }, [requestKey, filters, view, idsKey, favorites.ready,reload]);
  useEffect(()=>{
    const refresh=()=>{if(document.visibilityState==='visible'&&Date.now()-refreshAfter.current>=PUBLIC_DATA_FRESH_MS){refreshAfter.current=Date.now();setReload(n=>n+1);}};
    const invalidate=()=>{refreshAfter.current=Date.now();setReload(n=>n+1);};
    window.addEventListener('focus',refresh);document.addEventListener('visibilitychange',refresh);window.addEventListener(PUBLIC_DATA_CHANGED,invalidate);
    return()=>{window.removeEventListener('focus',refresh);document.removeEventListener('visibilitychange',refresh);window.removeEventListener(PUBLIC_DATA_CHANGED,invalidate);};
  },[]);
  function applyFilters(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const min = Number(draft.min),
      max = Number(draft.max);
    if (draft.min && draft.max && min > max) {
      setFilterError("Минимальная цена не должна быть выше максимальной.");
      return;
    }
    setFilterOpen(false);
    navigate({ ...draft, page: "1" });
  }
  const visibleCategories=visibleGenderCategories(categories,settings,filters.gender);
  const draftCategories=visibleGenderCategories(categories,settings,draft.gender);
  const title = view === "favorites" ? "Избранное" : "Каталог";
  return (
    <>
      <main id="main" className={s.main}>
        <ClientHeader
          name={settings.home_name || "Hayat Parfume"}
          favoriteCount={favorites.ready ? favorites.ids.length : 0}
          favoritesActive={view === "favorites"}
        />
        <h1 className={s.title}>{title}</h1>
        <div className={s.searchRow}>
          <form
            className={s.search}
            role="search"
            onSubmit={(e) => {
              e.preventDefault();
              navigate(
                { ...filters, q: query.slice(0, 100), page: "1" },
                view,
                true,
              );
            }}
          >
            <Search aria-hidden="true" />
            <input
              aria-label="Поиск по названию, бренду или описанию"
              placeholder="Поиск по названию, бренду или нотам..."
              maxLength={100}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
            {query && (
              <button
                type="button"
                aria-label="Очистить поиск"
                onClick={() => {
                  setQuery("");
                  navigate({ ...filters, q: "", page: "1" }, view, true);
                }}
              >
                <X />
              </button>
            )}
          </form>
          <motion.button
            type="button"
            whileTap={reduced ? undefined : { scale: 0.97 }}
            className={s.filterButton}
            onClick={() => {
              setDraft({ ...filters, q: query });
              setFilterError("");
              setFilterOpen(true);
            }}
            aria-label={
              countFilters
                ? `Открыть фильтры, активно: ${countFilters}`
                : "Открыть фильтры"
            }
            aria-expanded={filterOpen}
          >
            <SlidersHorizontal aria-hidden="true" />
            {countFilters > 0 && (
              <span className={s.filterCount} aria-hidden="true">
                {countFilters}
              </span>
            )}
          </motion.button>
        </div>
        <div className={s.genderSwitch} role="group" aria-label="Для кого аромат">
          {genderOptions.map(option=><motion.button key={option.value} type="button"
            className={(filters.gender||'men')===option.value?s.genderSelected:undefined}
            aria-pressed={(filters.gender||'men')===option.value}
            whileTap={reduced?undefined:{scale:.97}}
            onClick={()=>{
              const next={...filters,q:query,gender:option.value,category:'',page:'1'};
              setDraft(next);
              setFilterError('');
              navigate(next);
            }}
          >{option.label}</motion.button>)}
        </div>
        <div
          className={s.categories}
          role="group"
          aria-label="Категории ароматов"
        >
          <button
            className={`${s.category} ${!filters.category ? s.selectedCategory : ""}`}
            aria-pressed={!filters.category}
            onClick={() => navigate({ ...filters, category: "", page: "1" })}
          >
            <span className={s.allCategory}>
              <Grid2X2 />
            </span>
            <span>Все</span>
          </button>
          {visibleCategories.map((c) => (
            <button
              key={c.id}
              className={`${s.category} ${filters.category === c.slug ? s.selectedCategory : ""}`}
              aria-pressed={filters.category === c.slug}
              onClick={() =>
                navigate({ ...filters, category: c.slug, page: "1" })
              }
            >
              <span className={s.categoryImage}>
                <Image
                  src={c.image || "/images/placeholder.svg"}
                  alt=""
                  fill
                  sizes="(max-width: 600px) 52px, 90px"
                />
              </span>
              <span>{c.name}</span>
            </button>
          ))}
        </div>

        <div className={s.resultMeta} aria-live="polite" role="status">
          {loading ? "Обновляем каталог…" : `Найдено: ${count}`}
        </div>
        {favorites.error && (
          <p role="alert" className={s.error}>
            {favorites.error}
          </p>
        )}
        {error&&products.length>0&&<p role="alert" className={s.error}>{error} <button type="button" onClick={()=>setReload(n=>n+1)}>Повторить</button></p>}
        {error&&products.length===0 ? (
          <div role="alert" className={s.empty}>
            <h2>Не удалось обновить каталог</h2>
            <p>{error}</p>
            <button
              onClick={() => setReload((n) => n + 1)}
              className={s.primary}
            >
              Повторить
            </button>
          </div>
        ) : (
          <div
            className={
              loading && products.length > 0 ? s.loadingResults : undefined
            }
            aria-busy={loading}
          >
            {loading && products.length === 0 ? (
              <ProductGridSkeleton />
            ) : products.length > 0 ? (
              <div className={s.grid}>
                {products.map((p, i) => (
                  <CatalogCard
                    key={p.id}
                    product={p}
                    priority={i < 2}
                    favorite={favorites.ids.includes(p.id)}
                    canFavorite={favorites.ready}
                    onFavorite={() => favorites.toggle(p.id)}
                  />
                ))}
              </div>
            ) : (
              !loading && (
                <div className={s.empty}>
                  {view === "favorites" ? <Heart /> : <Search />}
                  <h2>
                    {view === "favorites"
                      ? "В избранном пока нет подходящих ароматов"
                      : "Ароматы не найдены"}
                  </h2>
                  <p>
                    {view === "favorites"
                      ? "Нажмите на сердце у товара, чтобы сохранить его здесь. Скрытые магазином товары не отображаются."
                      : "Измените поисковый запрос или сбросьте фильтры."}
                  </p>
                  <button
                    className={s.primary}
                    onClick={() => navigate({ sort: "popular",gender:"men" }, view)}
                  >
                    Сбросить фильтры
                  </button>
                  {view === "favorites" && (
                    <Link href="/catalog" className={s.textButton}>
                      Открыть весь каталог
                    </Link>
                  )}
                </div>
              )
            )}
          </div>
        )}
        {pages > 1 && (
          <nav className={s.pagination} aria-label="Страницы каталога">
            <button
              disabled={loading || page <= 1}
              onClick={() => navigate({ ...filters, page: String(page - 1) })}
            >
              Назад
            </button>
            <span>
              {page} / {pages}
            </span>
            <button
              disabled={loading || page >= pages}
              onClick={() => navigate({ ...filters, page: String(page + 1) })}
            >
              Далее
            </button>
          </nav>
        )}
      </main>
      <PalaceDialog
        open={filterOpen}
        onClose={() => setFilterOpen(false)}
        label="Фильтры"
      >
        <form className={s.filterForm} onSubmit={applyFilters}>
          <label>
            Категория
            <select
              value={draft.category || ""}
              onChange={(e) => setDraft({ ...draft, category: e.target.value })}
            >
              <option value="">Все ароматы</option>
              {draftCategories.map((c) => (
                <option key={c.id} value={c.slug}>
                  {c.name}
                </option>
              ))}
            </select>
          </label>
          <fieldset>
            <legend>Цена, сом</legend>
            <div className={s.priceInputs}>
              <label>
                От
                <input
                  aria-label="Минимальная цена"
                  type="number"
                  min="0"
                  max="10000000"
                  step="0.01"
                  placeholder="Любая"
                  value={draft.min || ""}
                  onChange={(e) => setDraft({ ...draft, min: e.target.value })}
                />
              </label>
              <label>
                До
                <input
                  aria-label="Максимальная цена"
                  type="number"
                  min="0"
                  max="10000000"
                  step="0.01"
                  placeholder="Любая"
                  value={draft.max || ""}
                  onChange={(e) => setDraft({ ...draft, max: e.target.value })}
                />
              </label>
            </div>
          </fieldset>
          <label className={s.checkbox}>
            <input
              type="checkbox"
              checked={draft.stock === "true"}
              onChange={(e) =>
                setDraft({ ...draft, stock: e.target.checked ? "true" : "" })
              }
            />
            Только в наличии
          </label>
          <label>
            Подборка
            <select
              value={draft.badge || ""}
              onChange={(e) => setDraft({ ...draft, badge: e.target.value })}
            >
              <option value="">Все товары</option>
              <option value="new">Новинки</option>
              <option value="popular">Популярное</option>
              <option value="sale">Акции</option>
              <option value="discount">Скидки</option>
            </select>
          </label>
          {filterError && (
            <p className={s.error} role="alert">
              {filterError}
            </p>
          )}
          <button className={s.primary} type="submit">
            Показать ароматы
          </button>
          <button
            type="button"
            className={s.textButton}
            onClick={() => {
              setFilterError("");
              setDraft({ q: filters.q, sort: filters.sort,gender:filters.gender });
            }}
          >
            Очистить фильтры
          </button>
        </form>
      </PalaceDialog>
    </>
  );
}
