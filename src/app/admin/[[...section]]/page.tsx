import type {Metadata} from 'next';
import {notFound} from 'next/navigation';
import {AdminPanel} from '@/components/AdminPanel';
export const metadata:Metadata={title:{absolute:'Управление каталогом | Hayat Parfume'},robots:{index:false,follow:false}};
export const dynamic='force-dynamic';
export default async function AdminPage({params}:{params:Promise<{section?:string[]}>}) {
 const segments=(await params).section||[];
 if(segments.length>1||!['products','categories','banners','settings'].includes(segments[0]||'products'))notFound();
 return <AdminPanel key={segments[0]||'products'} section={segments[0]||'products'}/>;
}
