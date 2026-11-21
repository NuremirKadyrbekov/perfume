import {NextResponse} from 'next/server';
import {z} from 'zod';
import {getCatalogResults} from '@/lib/data';
import {readCatalogParams,MAX_FAVORITES} from '@/lib/catalog-state';
export async function GET(request:Request) {
 try {
  const params=new URL(request.url).searchParams;
  const {filters,view}=readCatalogParams(params);
  const ids=view==='favorites'?z.array(z.uuid()).max(MAX_FAVORITES).parse((params.get('ids')||'').split(',').filter(Boolean)):undefined;
  const result=await getCatalogResults(filters,ids);
  return NextResponse.json(result,{headers:{'Cache-Control':'no-store'}});
 }catch(error){return NextResponse.json({error:error instanceof z.ZodError?'Некорректные параметры избранного.':'Не удалось загрузить каталог. Попробуйте ещё раз.'},{status:error instanceof z.ZodError?400:500});}
}
