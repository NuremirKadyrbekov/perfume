import { NextResponse } from 'next/server';
import { sessionClient } from '@/lib/supabase/server';
import { checkOrigin,apiError } from '@/lib/http';
export async function POST(request:Request) {
 try {checkOrigin(request);const db=await sessionClient();await db.auth.signOut();return NextResponse.json({ok:true});}
 catch(e){return apiError(e);}
}
