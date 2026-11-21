'use client';
import {useState} from 'react';
import Link from 'next/link';
import Image from 'next/image';
import {BrandWordmark} from './BrandWordmark';
import {palaceFont} from '@/lib/palace-font';
import {useRouter} from 'next/navigation';
import {ShieldCheck} from './Icons';
import s from './Admin.module.scss';
export function LoginForm({configured}:{configured:boolean}) {
 const router=useRouter();const [busy,setBusy]=useState(false),[error,setError]=useState('');
 async function login(e:React.FormEvent<HTMLFormElement>){e.preventDefault();setBusy(true);setError('');const form=new FormData(e.currentTarget);try{const res=await fetch('/api/auth/login',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({email:form.get('email'),password:form.get('password')})});const data=await res.json();if(!res.ok)throw new Error(data.error);router.replace('/admin');router.refresh();}catch(e){setError(e instanceof Error?e.message:'Не удалось войти');}finally{setBusy(false);}}
 return <main id="main" className={`${s.loginPage} ${palaceFont.variable}`}><Link href="/" className={s.loginBrand}><Image src="/images/brand/hayat-symbol.png" width={74} height={74} alt=""/><BrandWordmark name="Hayat Parfume" classic framed/></Link><div className={s.loginCard}><ShieldCheck size={30}/><h1>Рады видеть вас</h1><p>Войдите, чтобы управлять коллекцией.</p>{!configured&&<div className={s.notice}>Для входа требуется подключение Supabase. Настройки описаны в README.md. Демо-доступ не даёт прав на изменение данных.</div>}<form onSubmit={login}><label>Email<input type="email" name="email" autoComplete="username" required placeholder="admin@example.com"/></label><label>Пароль<input type="password" name="password" autoComplete="current-password" required/></label>{error&&<div role="alert" className={s.error}>{error}</div>}<button disabled={busy||!configured}>{busy?'Входим…':'Войти в панель'}</button></form><Link href="/catalog">Вернуться в каталог</Link></div></main>;
}
