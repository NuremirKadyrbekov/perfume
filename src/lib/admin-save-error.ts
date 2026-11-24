type DatabaseFailure={code?:string;message?:string};
export function adminSaveFailure(error:DatabaseFailure,resource:string) {
 const code=error.code||'UNKNOWN';
 if(resource==='products'&&['PGRST204','42703'].includes(code)&&/composition/i.test(error.message||''))return {status:409,error:'Примените миграцию 202611240002_product_composition.sql в Supabase SQL Editor — она добавляет поле «Состав».',code:'SCHEMA_UPDATE_REQUIRED'};
 if(resource==='badges'&&['42P01','PGRST205'].includes(code))return {status:409,error:'Примените миграцию 202611240001_shared_badges.sql в Supabase SQL Editor.',code:'SCHEMA_UPDATE_REQUIRED'};
 if(resource==='badges'&&code==='23505')return {status:400,error:'Бейдж с таким названием уже существует.',code};
 if(resource==='products'&&code==='P0001'&&/Бейдж не существует/.test(error.message||''))return {status:400,error:'Один из бейджей больше не существует. Обновите список и повторите сохранение.',code};
 if(resource==='products'&&['PGRST204','42703'].includes(code)&&/gender/i.test(error.message||''))return {status:409,error:'Примените миграцию 202611200003_product_gender.sql в Supabase SQL Editor — она добавляет поле «Для кого».',code:'SCHEMA_UPDATE_REQUIRED'};
 if(['PGRST204','42703'].includes(code)||(resource==='products'&&code==='23502'&&/column\s+"price"/i.test(error.message||''))) {
  return {status:409,error:resource==='products'?'Структура базы товаров устарела. Примените обновление 202611200002_product_save_compatibility.sql в Supabase SQL Editor.':'Структура базы устарела. Примените обновления схемы проекта.',code:'SCHEMA_UPDATE_REQUIRED'};
 }
 if(code==='23505')return {status:400,error:'Такая ссылка уже используется',code};
 if(code==='23514')return {status:400,error:'Проверьте значения полей: цену, скидку и характеристики.',code};
 if(code==='42501')return {status:403,error:'Правила базы данных запрещают сохранение. Проверьте доступ администратора к каталогу.',code};
 if(code==='P0001'&&/Категория не существует/.test(error.message||''))return {status:400,error:'Выбранная категория больше не существует. Обновите список категорий и повторите сохранение.',code};
 if(code==='23503')return {status:400,error:'Одна из связанных записей больше не существует. Обновите данные и повторите сохранение.',code};
 if(code==='23502')return {status:400,error:'В базе требуется обязательное поле, которого нет в форме. Проверьте применённые обновления схемы.',code};
 return {status:500,error:`Не удалось сохранить данные. Код ошибки: ${code}.`,code};
}
