import { NextResponse } from 'next/server';
import { z } from 'zod';
import { sessionClient } from '@/lib/supabase/server';
import { configured } from '@/lib/config';
import { apiError,checkOrigin } from '@/lib/http';
export async function POST(request:Request) {
 try {
  checkOrigin(request);
  if(!configured) return NextResponse.json({error:'Сначала подключите Supabase по инструкции README.'},{status:503});
  const {email,password}=z.object({email:z.email(),password:z.string().min(1).max(200)}).parse(await request.json());
  const db=await sessionClient();
  const {data,error}=await db.auth.signInWithPassword({email,password});
  if(error||!data.user) return NextResponse.json({error:'Не удалось войти. Проверьте данные или попробуйте позже.'},{status:401});
  const {data:admin}=await db.from('admin_users').select('user_id').eq('user_id',data.user.id).maybeSingle();
  if(!admin){await db.auth.signOut();return NextResponse.json({error:'Для этого аккаунта нет доступа администратора.'},{status:403});}
  return NextResponse.json({ok:true});
 }catch(e){return apiError(e);}
}
