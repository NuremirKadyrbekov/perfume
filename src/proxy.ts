import { createServerClient } from '@supabase/ssr';
import { NextResponse, type NextRequest } from 'next/server';
import { supabaseUrl, supabaseKey } from './lib/config';
export async function proxy(request: NextRequest) {
 if(request.nextUrl.pathname==='/catalog'){
  if(request.nextUrl.searchParams.get('view')==='favorites'){
   const target=request.nextUrl.clone();target.pathname='/favorites';target.searchParams.delete('view');
   return NextResponse.redirect(target);
  }
  return NextResponse.next({request});
 }
 let response = NextResponse.next({ request });
 if (!supabaseUrl || !supabaseKey) return response;
 const db = createServerClient(supabaseUrl, supabaseKey, { cookies: {
  getAll: () => request.cookies.getAll(),
  setAll(values) {
   values.forEach(({name,value}) => request.cookies.set(name,value));
   response = NextResponse.next({ request });
   values.forEach(({name,value,options}) => response.cookies.set(name,value,options));
  }
 }});
 await db.auth.getUser();
 response.headers.set('Cache-Control', 'private, no-store');
 return response;
}
export const config = { matcher: ['/catalog', '/admin/:path*', '/api/admin/:path*', '/api/upload', '/api/auth/:path*'] };
