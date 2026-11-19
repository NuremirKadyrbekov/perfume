import 'server-only';
import { sessionClient } from './supabase/server';
import { configured } from './config';
export async function getAdmin() {
 if (!configured) return null;
 const db = await sessionClient();
 const { data: { user }, error } = await db.auth.getUser();
 if (error || !user) return null;
 const { data } = await db.from('admin_users').select('user_id').eq('user_id', user.id).maybeSingle();
 return data ? { user, db } : null;
}
export async function requireAdmin() {
 const admin = await getAdmin();
 if (!admin) throw new Error('UNAUTHORIZED');
 return admin;
}
