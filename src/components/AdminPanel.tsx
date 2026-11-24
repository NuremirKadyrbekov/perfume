'use client';
import {useCallback,useEffect,useRef,useState} from 'react';
import Link from 'next/link';
import {useRouter} from 'next/navigation';
import {genderLabels,type Product,type Category,type Banner,type Settings as SiteSettings} from '@/lib/types';
import {money} from '@/lib/catalog';
import {invalidateClientCatalog} from '@/lib/catalog-cache';
import {adminRequestKey,AdminRequestCancelled,type AdminSection,type AdminResult} from '@/lib/admin-cache';
import {useAdminCache,useAdminCacheRevision} from './AdminCacheProvider';
import {defaultSettings} from '@/lib/demo';
import {PRODUCT_IMAGE_PROMPT} from '@/lib/product-image-prompt';
import {BadgePicker} from './BadgePicker';
import {ImageUploader} from './ImageUploader';
import {adminSections} from './AdminChrome';
import {useAdminNavigation} from './AdminShell';
import {AdminDataSkeleton} from './AdminSkeleton';
import {AdminRecords} from './AdminRecords';
import {Gallery} from './Gallery';
import {ProductCard} from './ProductCard';
import {Package,Plus,Search,Trash2,Eye,X,Check} from './Icons';
import s from './Admin.module.scss';
const links=adminSections;
type Entity=Product|Category|Banner|SiteSettings;
const emptyProduct=():Product=>({id:'',slug:'',name:'',brand:'',gender:null,price:null,old_price:null,short_description:'',description:'',composition:'',volume:'',concentration:'',country:'',background_image:'',images:[],category_ids:[],badges:[],published:false,in_stock:true,sort_order:0,popularity:0,created_at:new Date().toISOString()});
function slugify(value:string){const map:Record<string,string>={а:'a',б:'b',в:'v',г:'g',д:'d',е:'e',ё:'e',ж:'zh',з:'z',и:'i',й:'y',к:'k',л:'l',м:'m',н:'n',о:'o',п:'p',р:'r',с:'s',т:'t',у:'u',ф:'f',х:'kh',ц:'ts',ч:'ch',ш:'sh',щ:'sch',ъ:'',ы:'y',ь:'',э:'e',ю:'yu',я:'ya'};return value.toLowerCase().split('').map(c=>map[c]??c).join('').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'').slice(0,160);}
export function AdminPanel({section}:{section:string}) {
 const setNavigationDirty=useAdminNavigation();
 const cache=useAdminCache(),revision=useAdminCacheRevision();
 const [initialView]=useState(()=>cache.getView(section));
 const [initialResult]=useState(()=>cache.peek(adminRequestKey(section,initialView))?.value);
 const request=useRef(0),shownKey=useRef(initialResult?adminRequestKey(section,initialView):'');
 const [categoriesLoading,setCategoriesLoading]=useState(false),[refreshing,setRefreshing]=useState(false);
 const router=useRouter();const [rows,setRows]=useState<Entity[]>((initialResult?.data||[]) as Entity[]),[categories,setCategories]=useState<Category[]>(()=>cache.peek('categories')?.value.data as Category[]||[]),[editing,setEditing]=useState<Entity|null>(()=>section==='settings'&&initialResult?structuredClone(initialResult.data[0] as Entity||defaultSettings):null),[preview,setPreview]=useState(false),[loading,setLoading]=useState(!initialResult),[saving,setSaving]=useState(false),[error,setError]=useState(''),[notice,setNotice]=useState(''),[q,setQ]=useState(initialView.search),[search,setSearch]=useState(initialView.search),[published,setPublished]=useState(initialView.published),[gender,setGender]=useState(initialView.gender||''),[category,setCategory]=useState(initialView.category||''),[page,setPage]=useState(initialView.page),[count,setCount]=useState(initialResult?.count||0),[pendingDelete,setPendingDelete]=useState<Entity|null>(null),[dirty,setDirty]=useState(false),[uploading,setUploading]=useState(false),[productTab,setProductTab]=useState<'main'|'parameters'>('main');
 const dirtyRef=useRef(dirty),savingRef=useRef(saving);dirtyRef.current=dirty;savingRef.current=saving;
 const key=adminRequestKey(section,{search,published,page,gender,category});
 useEffect(()=>{const t=setTimeout(()=>{setSearch(q);if(q!==search)setPage(1);},300);return()=>clearTimeout(t);},[q,search]);
 useEffect(()=>{cache.setView(section,{search,published,page,gender,category});},[cache,section,search,published,page,gender,category]);
 const load=useCallback(async(force=false)=>{
  const token=++request.current;setError('');
  const cached=cache.peek(key);
  const apply=(result:AdminResult)=>{
   shownKey.current=key;setRows(result.data as Entity[]);setCount(result.count||0);
   // A refresh must not replace an unsaved settings form or an active save.
   if(section==='settings'&&!dirtyRef.current&&!savingRef.current)setEditing(structuredClone(result.data[0] as Entity||defaultSettings));
  };
  if(cached){apply(cached.value);setLoading(false);}
  else if(shownKey.current!==key){setRows([]);setCount(0);setLoading(true);}
  setRefreshing(!cached?.fresh||force);
  try{
   const result=await cache.load(key,force);
   if(token===request.current)apply(result);
  }catch(e){if(token===request.current&&!(e instanceof AdminRequestCancelled)&&!(e instanceof Error&&e.name==='AbortError'))setError(e instanceof Error?e.message:'Ошибка загрузки');}
  finally{if(token===request.current){setLoading(false);setRefreshing(false);}}
 },[cache,key,section]);
 useEffect(()=>{void load();return()=>{request.current++;};},[load,revision]);
 useEffect(()=>{
  const refresh=()=>{if(document.visibilityState==='visible'&&!cache.peek(key)?.fresh)void load();};
  window.addEventListener('focus',refresh);document.addEventListener('visibilitychange',refresh);
  return()=>{window.removeEventListener('focus',refresh);document.removeEventListener('visibilitychange',refresh);};
 },[cache,key,load]);
 useEffect(()=>{setNavigationDirty(dirty);return()=>setNavigationDirty(false);},[dirty,setNavigationDirty]);
 useEffect(()=>{
  if(section!=='products'&&(section!=='settings'||!editing))return;
  let active=true;const cached=cache.peek('categories');
  if(cached)setCategories(cached.value.data as Category[]);
  setCategoriesLoading(!cached);
  cache.load('categories').then(result=>{if(active)setCategories(result.data as Category[]);})
   .catch(e=>{if(active&&!(e instanceof AdminRequestCancelled)&&!(e instanceof Error&&e.name==='AbortError'))setError(e instanceof Error?e.message:'Не удалось загрузить категории');})
   .finally(()=>{if(active)setCategoriesLoading(false);});
  return()=>{active=false;};
 },[Boolean(editing),section,cache,revision]);
 useEffect(()=>{const handler=(e:BeforeUnloadEvent)=>{if(dirty){e.preventDefault();}};window.addEventListener('beforeunload',handler);return()=>window.removeEventListener('beforeunload',handler);},[dirty]);
 useEffect(()=>{
  if(!editing&&!preview&&!pendingDelete)return;
  const dialogs=document.querySelectorAll<HTMLElement>('[role="dialog"],[role="alertdialog"]');
  const dialog=dialogs[dialogs.length-1];if(!dialog)return;
  const previous=document.activeElement as HTMLElement|null;
  const focusables=()=>Array.from(dialog.querySelectorAll<HTMLElement>('button:not(:disabled),a[href],input:not(:disabled):not([hidden]),textarea,select,[tabindex="0"]')).filter(el=>el.getClientRects().length>0);
  if(!dialog.contains(previous))focusables()[0]?.focus();
  const handler=(event:KeyboardEvent)=>{
   if(event.key==='Escape'){if(pendingDelete&&!saving)setPendingDelete(null);else if(preview)setPreview(false);else if(section!=='settings')close();}
   if(event.key==='Tab'){const all=focusables(),first=all[0],last=all[all.length-1];if(event.shiftKey&&document.activeElement===first){event.preventDefault();last?.focus();}else if(!event.shiftKey&&document.activeElement===last){event.preventDefault();first?.focus();}}
  };
  const overflow=document.body.style.overflow;document.body.style.overflow='hidden';document.addEventListener('keydown',handler);
  return()=>{document.body.style.overflow=overflow;document.removeEventListener('keydown',handler);previous?.focus();};
 },[Boolean(editing),preview,pendingDelete,dirty,uploading,saving,section]);
 function change(patch:Record<string,unknown>){dirtyRef.current=true;setEditing(prev=>prev?{...prev,...patch} as Entity:null);setDirty(true);}
 function open(row?:Entity,tab:'main'|'parameters'='main'){if(savingRef.current)return;setProductTab(tab);setError('');setNotice('');setPreview(false);setDirty(false);setEditing(row?structuredClone(row):section==='products'?emptyProduct():section==='categories'?{id:'',name:'',slug:'',image:'',sort_order:0}:{id:'',title:'',subtitle:'',image:'',button_text:'Смотреть коллекцию',href:'/catalog',published:false,sort_order:0});}
 function close(){if(uploading||savingRef.current)return;if(dirty&&!window.confirm('Закрыть без сохранения изменений?'))return;setEditing(null);setPreview(false);setDirty(false);}
 async function save(e:React.FormEvent){
  e.preventDefault();if(!editing||savingRef.current||uploading)return;
  savingRef.current=true;setSaving(true);setError('');
  try{
   const body={...editing} as Record<string,unknown>;if(!body.id)delete body.id;delete body.created_at;
   const saved=await cache.mutate(section as AdminSection,'POST',body);
   if('data' in saved&&!Array.isArray(saved.data)){
    const record=saved.data as Entity;
    // Publish the committed server record before the editor can be reopened.
    setRows(current=>current.map(row=>row.id===record.id?structuredClone(record):row));
    if(section==='settings')setEditing(structuredClone(record));
   }
   dirtyRef.current=false;setDirty(false);invalidateClientCatalog();setNotice('Изменения сохранены');
   if(section!=='settings')setEditing(null);
   // The committed row is already visible; refresh counts/order without blocking reopening.
   void load();router.refresh();
  }catch(e){setError(e instanceof Error?e.message:'Не удалось сохранить');}
  finally{savingRef.current=false;setSaving(false);}
 }
 async function toggle(p:Product,key:'published'|'in_stock'){setSaving(true);setError('');try{await cache.mutate('products','PATCH',{id:p.id,[key]:!p[key]});invalidateClientCatalog();await load();setNotice('Статус обновлён');router.refresh();}catch(e){setError(e instanceof Error?e.message:'Ошибка');}finally{setSaving(false);}}
 async function remove(){if(!pendingDelete)return;setSaving(true);setError('');try{await cache.mutate(section as AdminSection,'DELETE',{id:pendingDelete.id});invalidateClientCatalog();setPendingDelete(null);setNotice('Запись удалена');await load();router.refresh();}catch(e){setError(e instanceof Error?e.message:'Ошибка удаления');}finally{setSaving(false);}}

 const hasProductFilters=Boolean(q||search||published||gender||category);
 function resetProductFilters(){setQ('');setSearch('');setPublished('');setGender('');setCategory('');setPage(1);}
 const title=links.find(l=>l.href===section)?.label||'Коллекция';
 const input=(label:string,key:string,type='text',required=false)=><label key={key}>{label}<input type={type} required={required} value={(editing as unknown as Record<string,string|number|null>)?.[key]??''} min={type==='number'?0:undefined} max={type==='number'?10000000:undefined} step={type==='number'?'0.01':undefined} onChange={e=>change({[key]:type==='number'?(e.target.value===''&&(key==='old_price'||key==='price')?null:Number(e.target.value)):e.target.value})}/></label>;
 const textarea=(label:string,key:string)=><label>{label}<textarea rows={key==='description'?5:3} value={String((editing as unknown as Record<string,unknown>)?.[key]??'')} onChange={e=>change({[key]:e.target.value})}/></label>;
 return <div className={s.pageContent}><div className={s.pageHeading}><div><h1>{title}</h1><p>{section==='products'?'Ваша коллекция, её наличие и публикация.':section==='categories'?'Помогите посетителям найти свой аромат.':section==='banners'?'Расскажите о главном на первой странице.':'Название магазина, контакты и главная страница.'}</p></div>{section!=='settings'&&<button className={s.primary} onClick={()=>open()}><Plus size={18}/>{section==='products'?'Добавить аромат':section==='categories'?'Добавить категорию':'Добавить баннер'}</button>}</div>
 {notice&&<div role="status" className={s.success}><Check size={17}/>{notice}</div>}{error&&<div role="alert" className={s.error}>{error}<button type="button" onClick={()=>setError('')} aria-label="Закрыть ошибку"><X size={15}/></button></div>}
 {section==='products'&&<div className={s.toolbar}><label className={s.search}><Search size={18}/><input aria-label="Найти аромат" placeholder="Поиск по названию и бренду" value={q} onChange={e=>setQ(e.target.value)}/></label><select aria-label="Фильтр публикации" value={published} onChange={e=>{setPublished(e.target.value);setPage(1);}}><option value="">Все статусы</option><option value="true">Опубликованы</option><option value="false">Скрыты</option></select><select aria-label="Фильтр по полу" value={gender} onChange={e=>{setGender(e.target.value);setPage(1);}}><option value="">Любой пол</option>{Object.entries(genderLabels).map(([value,label])=><option key={value} value={value}>{label}</option>)}</select><select aria-label="Фильтр по категории" value={category} disabled={categoriesLoading} onChange={e=>{setCategory(e.target.value);setPage(1);}}><option value="">{categoriesLoading?'Загрузка категорий…':'Все категории'}</option>{category&&!categories.some(c=>c.id===category)&&<option value={category}>Выбранная категория недоступна</option>}{categories.map(c=><option key={c.id} value={c.id}>{c.name}</option>)}</select>{hasProductFilters&&<button type="button" className={s.secondary} onClick={resetProductFilters}><X size={15}/>Сбросить</button>}<span>Всего: {count}</span></div>}
 {refreshing&&!loading&&<p className={s.hint} role="status">Обновляем данные…</p>}
 {loading?<AdminDataSkeleton section={section}/>:section==='settings'?null:rows.length===0?<div className={s.empty}><Package size={38}/><h2>{hasProductFilters?'Ничего не найдено':'Пока здесь пусто'}</h2><p>{hasProductFilters?'Измените фильтры или поисковый запрос.':'Добавьте первую запись, чтобы наполнить сайт.'}</p>{hasProductFilters?<button className={s.secondary} onClick={resetProductFilters}>Сбросить фильтры</button>:<button className={s.primary} onClick={()=>open()}>Добавить</button>}</div>:<AdminRecords rows={rows} section={section} saving={saving} onEdit={open} onToggle={toggle} onDelete={setPendingDelete}/>}
 {section==='products'&&count>30&&<div className={s.pagination}><button disabled={page===1||loading} onClick={()=>setPage(p=>p-1)}>Назад</button><span>{page} / {Math.ceil(count/30)}</span><button disabled={page*30>=count||loading} onClick={()=>setPage(p=>p+1)}>Далее</button></div>}
 {editing&&<div className={section==='settings'?s.settingsWrap:s.overlay}><section className={section==='settings'?s.settingsForm:s.editor} role={section==='settings'?undefined:'dialog'} aria-modal={section==='settings'?undefined:true} aria-label="Редактирование"><form onSubmit={save}><header className={s.editorHeading}><div><h2>{section==='settings'?'Настройки магазина':section==='products'&&productTab==='parameters'?'Параметры товара':editing.id?'Редактирование':'Новая запись'}</h2><span>{dirty?'Есть несохранённые изменения':'Все изменения сохраняются кнопкой ниже'}</span></div>{section!=='settings'&&<button type="button" onClick={close} disabled={saving||uploading} className={s.iconButton} aria-label="Закрыть"><X size={22}/></button>}</header><div className={s.editorBody}>
 {section==='products'&&productTab==='main'&&<><div className={s.formSection}><h3>Основное</h3><div className={s.twoColumns}>{input('Название','name','text',true)}{input('Бренд','brand','text',true)}</div><label>Для кого<select required value={(editing as Product).gender||''} onChange={e=>change({gender:e.target.value||null})}><option value="" disabled>Выберите, для кого аромат</option>{Object.entries(genderLabels).map(([value,label])=><option key={value} value={value}>{label}</option>)}</select></label><p className={s.hint}>Отдельная характеристика, не зависит от категорий.</p><label>Ссылка товара<div className={s.slugInput}><input required pattern="[a-z0-9]+(-[a-z0-9]+)*" value={(editing as Product).slug} onChange={e=>change({slug:e.target.value})}/><button type="button" className={s.secondary} onClick={()=>change({slug:slugify(`${(editing as Product).brand} ${(editing as Product).name}`)})}>Из названия</button></div></label><p className={s.hint}>Уникальная ссылка латиницей. После публикации лучше не менять.</p><ImageUploader disabled={uploading} onBusyChange={setUploading} prompt={PRODUCT_IMAGE_PROMPT} images={(editing as Product).images} onChange={images=>change({images})}/><div role="group" aria-label="Задний фон карточки"><h4>Задний фон карточки (необязательно)</h4><p className={s.hint}>Изображение будет фоном за основным фото товара в каталоге.</p><ImageUploader disabled={uploading} onBusyChange={setUploading} multiple={false} buttonText="Загрузить фон" images={(editing as Product).background_image?[(editing as Product).background_image]:[]} onChange={images=>change({background_image:images[0]||''})}/></div>{textarea('Краткое описание','short_description')}<label>Состав (через запятую)<textarea rows={3} maxLength={2000} placeholder="Бергамот, ваниль, сандал" value={(editing as Product).composition||''} onChange={e=>change({composition:e.target.value})}/></label><p className={s.hint}>Каждый компонент через запятую. На странице товара они появятся отдельными плашками.</p></div>

 <div className={s.formSection}><h3>Категории и подборки</h3><div className={s.checkGrid}>{categories.map(c=><label className={s.checkbox} key={c.id}><input type="checkbox" checked={(editing as Product).category_ids.includes(c.id)} onChange={e=>change({category_ids:e.target.checked?[...(editing as Product).category_ids,c.id]:(editing as Product).category_ids.filter(id=>id!==c.id)})}/>{c.name}</label>)}</div>{categoriesLoading&&<div className={s.categoryLoading} role="status" aria-label="Загрузка категорий"><span/><span/><span/></div>}{!categoriesLoading&&!categories.length&&<p className={s.hint}>Сначала добавьте категории в соответствующем разделе.</p>}<BadgePicker disabled={saving||uploading} value={(editing as Product).badges} onChange={badges=>change({badges})}/><p className={s.hint}>Бейджи «Популярное», «Акция» и «Новинка» включают товар в подборки главной страницы. «Скидка» отмечает снижение цены.</p></div><div className={s.formSection}><h3>Статусы</h3><label className={s.checkbox}><input type="checkbox" checked={(editing as Product).published} onChange={e=>change({published:e.target.checked})}/>Опубликован — виден на сайте</label><label className={s.checkbox}><input type="checkbox" checked={(editing as Product).in_stock} onChange={e=>change({in_stock:e.target.checked})}/>В наличии</label><p className={s.hint}>Статусы независимы. Отсутствие в наличии не скрывает товар.</p></div></>}
 {section==='products'&&productTab==='parameters'&&editing.id&&<div className={s.formSection}><h3>Параметры товара</h3><p className={s.hint}>Заполняются отдельно после создания. Цены можно оставить пустыми — блок цены на сайте будет скрыт.</p>{textarea('Подробное описание','description')}<div className={s.twoColumns}>{input('Цена, сом (необязательно)','price','number')}{input('Старая цена, сом (необязательно)','old_price','number')}{input('Объём, например 100 мл','volume')}{input('Концентрация','concentration')}{input('Страна','country')}{input('Порядок (меньше — выше)','sort_order','number')}{input('Популярность (больше — выше)','popularity','number')}</div></div>}
 {section==='categories'&&<><ImageUploader onBusyChange={setUploading} images={(editing as Category).image?[(editing as Category).image]:[]} onChange={images=>change({image:images[0]||''})} multiple={false}/>{input('Название категории','name','text',true)}<label>Ссылка<input required pattern="[a-z0-9]+(-[a-z0-9]+)*" value={(editing as Category).slug} onChange={e=>change({slug:e.target.value})}/></label><button type="button" className={s.secondary} onClick={()=>change({slug:slugify((editing as Category).name)})}>Ссылка из названия</button>{input('Порядок (меньше — выше)','sort_order','number')}</>}
 {section==='banners'&&<><ImageUploader onBusyChange={setUploading} images={(editing as Banner).image?[(editing as Banner).image]:[]} onChange={images=>change({image:images[0]||''})} multiple={false}/>{input('Заголовок','title','text',true)}{textarea('Описание','subtitle')}{input('Текст кнопки','button_text','text',true)}{input('Куда ведёт кнопка, например /catalog?badge=sale','href','text',true)}{input('Порядок','sort_order','number')}<label className={s.checkbox}><input type="checkbox" checked={(editing as Banner).published} onChange={e=>change({published:e.target.checked})}/>Показать на главной странице</label></>}
 {section==='settings'&&<><div className={s.formSection}><h3>Магазин</h3>{input('Название','name','text',true)}{input('Слоган','tagline')}<label>Логотип</label><ImageUploader onBusyChange={setUploading} multiple={false} images={(editing as SiteSettings).logo?[(editing as SiteSettings).logo]:[]} onChange={images=>change({logo:images[0]||''})}/></div><div className={s.formSection}><h3>Контакты</h3>{input('WhatsApp в международном формате, например +996555123456','whatsapp')}{input('Телефон для звонков','phone')}{input('Адрес','address')}{input('Ссылка Instagram','instagram')}{input('Часы работы','hours')}</div><div className={s.formSection}><h3>Главная страница</h3>{input('Название на главной странице','home_name','text',true)}{input('Фраза под логотипом','hero_note')}{input('Заголовок популярных товаров','featured_title','text',true)}{input('Заголовок новинок','home_popular_title','text',true)}<p className={s.hint}>Верхняя лента показывает товары с бейджем «Популярное», нижний блок — товары с бейджем «Новинка».</p></div><div className={s.formSection}><h3>Категории по полу</h3><p className={s.hint}>Выберите категории для каждого раздела каталога. При выборе «Все» посетитель увидит все категории. Товары и их категории не изменяются.</p>{categoriesLoading&&<p role="status" className={s.hint}>Загружаем категории…</p>}{Object.entries(genderLabels).map(([gender,label])=>{const key=gender as keyof SiteSettings['gender_categories'];const selection=(editing as SiteSettings).gender_categories?.[key]??null;const update=(ids:string[]|null)=>change({gender_categories:{...((editing as SiteSettings).gender_categories??defaultSettings.gender_categories),[key]:ids}});return <fieldset className={s.genderCategoryGroup} key={key}><legend>{label}</legend><label className={s.checkbox}><input type="checkbox" checked={selection===null} disabled={categoriesLoading} onChange={e=>update(e.target.checked?null:[])}/>Все категории</label>{selection!==null&&<div className={s.checkGrid}>{categories.map(c=><label key={c.id} className={s.checkbox}><input type="checkbox" checked={selection.includes(c.id)} onChange={e=>update(e.target.checked?[...selection,c.id]:selection.filter(id=>id!==c.id))}/>{c.name}</label>)}</div>}{selection!==null&&!selection.length&&<p className={s.hint}>Категории скрыты. Выберите нужные или включите «Все категории».</p>}</fieldset>;})}</div><div className={s.formSection}><h3>Подвал каталога</h3>{input('Описание в подвале','footer_description')}</div></>}
 </div><footer className={s.editorFooter}>{error&&<div className={s.error} role="alert">{error}</div>}<div>{section==='products'&&<button type="button" className={s.secondary} onClick={()=>setPreview(true)}><Eye size={17}/>Предпросмотр</button>}<button type="submit" className={s.primary} disabled={saving||uploading}>{uploading?'Загружаем фотографии…':saving?'Сохраняем…':'Сохранить изменения'}</button></div></footer></form></section></div>}
 {preview&&editing&&<div className={s.previewOverlay}><section className={s.preview} role="dialog" aria-modal="true" aria-label="Предпросмотр товара"><header><h2>Предпросмотр · ещё не опубликован</h2><button type="button" className={s.iconButton} onClick={()=>setPreview(false)} aria-label="Закрыть предпросмотр"><X/></button></header><div className={s.previewContent}><div><Gallery images={(editing as Product).images} name={(editing as Product).name}/><h3>Карточка в каталоге</h3><div className={s.cardPreview} inert><ProductCard product={editing as Product}/></div></div><div><span>{(editing as Product).brand}</span><h1>{(editing as Product).name||'Название аромата'}</h1><p>{(editing as Product).short_description}</p><strong>{money((editing as Product).price)}</strong>{(editing as Product).price!==null&&(editing as Product).old_price!==null&&<del>{money((editing as Product).old_price!)}</del>}<p>{[(editing as Product).volume,(editing as Product).concentration].filter(Boolean).join(' · ')}</p><p>{(editing as Product).in_stock?'В наличии':'Нет в наличии'}</p><p>{(editing as Product).description}</p></div></div></section></div>}
 {pendingDelete&&<div className={s.confirmOverlay}><section className={s.confirm} role="alertdialog" aria-modal="true" aria-labelledby="delete-title"><Trash2 size={28}/><h2 id="delete-title">Удалить запись?</h2><p>Удаление нельзя отменить.{section==='categories'?' Категория будет убрана из товаров, сами товары сохранятся.':''}</p><div><button className={s.secondary} onClick={()=>setPendingDelete(null)} disabled={saving}>Отмена</button><button className={s.danger} onClick={remove} disabled={saving}>{saving?'Удаляем…':'Удалить'}</button></div></section></div>}
 </div>;
}
