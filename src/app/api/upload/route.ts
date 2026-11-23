import { NextResponse } from 'next/server';
import {ImageOptimizationError,optimizeImage} from '@/lib/optimize-image';
import { requireAdmin } from '@/lib/auth';
import { checkOrigin,apiError } from '@/lib/http';
export const runtime='nodejs';
export async function POST(request:Request) {
 try {
  checkOrigin(request);await requireAdmin();
  const zone=process.env.BUNNY_STORAGE_ZONE,key=process.env.BUNNY_STORAGE_ACCESS_KEY,cdn=process.env.BUNNY_CDN_URL,host=process.env.BUNNY_STORAGE_HOST||'storage.bunnycdn.com';
  if(!zone||!key||!cdn) return NextResponse.json({error:'Загрузка недоступна: настройте Bunny на сервере.'},{status:503});
  if(!/^(?:[a-z0-9-]+\.)?storage\.bunnycdn\.com$/.test(host)||!/^https:\/\//.test(cdn)) throw new Error('Invalid Bunny config');
  if(Number(request.headers.get('content-length'))>9*1024*1024) return NextResponse.json({error:'Максимум 8 МБ на фотографию'},{status:413});
  const form=await request.formData();const file=form.get('file');
  if(!(file instanceof File)||file.size>8*1024*1024||!['image/jpeg','image/png','image/webp','image/avif'].includes(file.type)) return NextResponse.json({error:'Выберите JPG, PNG, WebP или AVIF до 8 МБ.'},{status:400});
  let optimized:Awaited<ReturnType<typeof optimizeImage>>;
  try { optimized=await optimizeImage(Buffer.from(await file.arrayBuffer())); }
  catch(error) {
   if(error instanceof ImageOptimizationError)return NextResponse.json({error:error.message},{status:error.code==='IMAGE_TOO_LARGE'?422:400});
   throw error;
  }
  const path=`catalog/${crypto.randomUUID()}.webp`;
  const response=await fetch(`https://${host}/${encodeURIComponent(zone)}/${path}`,{method:'PUT',headers:{AccessKey:key,'Content-Type':'image/webp'},body:new Uint8Array(optimized.buffer),signal:AbortSignal.timeout(30000)});
  if(!response.ok) throw new Error('Upload failed');
  return NextResponse.json({url:`${cdn.replace(/\/$/,'')}/${path}`,bytes:optimized.buffer.byteLength,width:optimized.width,height:optimized.height,format:'webp'},{headers:{'Cache-Control':'private, no-store'}});
 }catch(e){return apiError(e);}
}
