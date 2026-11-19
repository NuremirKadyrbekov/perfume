import { NextResponse } from 'next/server';
import { ZodError } from 'zod';
export function checkOrigin(request:Request) {
 const origin=request.headers.get('origin');
 const expected=new URL(process.env.NEXT_PUBLIC_SITE_URL || request.url).origin;
 if (!origin || origin!==expected) throw new Error('FORBIDDEN');
}
export function apiError(error:unknown) {
 if(error instanceof SyntaxError) return NextResponse.json({error:"Некорректные данные запроса"},{status:400});
 if(error instanceof ZodError) return NextResponse.json({error:error.issues.map(i=>`${i.path.join('.')}: ${i.message}`).join('; ')},{status:400});
 const message=error instanceof Error ? error.message : '';
 const status=message==='UNAUTHORIZED'?401:message==='FORBIDDEN'?403:500;
 return NextResponse.json({error:status===401?'Войдите как администратор':status===403?'Запрос запрещён':'Не удалось выполнить действие. Проверьте настройки и повторите.'},{status});
}
