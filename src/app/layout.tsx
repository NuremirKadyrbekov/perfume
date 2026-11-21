import type {Metadata,Viewport} from 'next';
import {siteUrl} from '@/lib/config';
import './cyrillic-font.scss';
import './globals.scss';
export const metadata:Metadata={metadataBase:new URL(siteUrl),title:{default:'HAYYA — коллекция парфюмерии',template:'%s | HAYYA'},description:'Каталог ароматов: женская, мужская и нишевая парфюмерия. Характеристики, цены в сомах и консультация в WhatsApp.',robots:{index:true,follow:true}};
export const viewport:Viewport={width:'device-width',initialScale:1,themeColor:'#c7476d'};
export default function RootLayout({children}:{children:React.ReactNode}) {return <html lang="ru" data-scroll-behavior="smooth"><body><a href="#main" className="skip-link">Перейти к содержимому</a>{children}</body></html>;}
