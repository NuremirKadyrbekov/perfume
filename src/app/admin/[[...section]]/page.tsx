import type {Metadata} from 'next';
import {redirect,notFound} from 'next/navigation';
import {getAdmin} from '@/lib/auth';
import {AdminPanel} from '@/components/AdminPanel';
export const metadata:Metadata={title:'Управление каталогом',robots:{index:false,follow:false}};
export const dynamic='force-dynamic';
export default async function AdminPage({params}:{params:Promise<{section?:string[]}>}) {
 const admin=await getAdmin();if(!admin)redirect('/login');
 const segments=(await params).section||[];
 if(segments.length>1||!['products','categories','banners','settings'].includes(segments[0]||'products'))notFound();
 return <AdminPanel section={segments[0]||'products'} email={admin.user.email||''}/>;
}
