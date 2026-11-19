import type {Metadata} from 'next';
import {redirect} from 'next/navigation';
import {getAdmin} from '@/lib/auth';
import {configured} from '@/lib/config';
import {LoginForm} from '@/components/LoginForm';
export const metadata:Metadata={title:'Вход администратора',robots:{index:false,follow:false}};
export default async function Login(){if(await getAdmin())redirect('/admin');return <LoginForm configured={configured}/>;}
