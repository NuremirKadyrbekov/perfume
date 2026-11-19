import type {MetadataRoute} from 'next';
import {siteUrl,demoMode} from '@/lib/config';
export default function robots():MetadataRoute.Robots {return {rules:demoMode?{userAgent:'*',disallow:'/'}:{userAgent:'*',allow:'/',disallow:['/admin','/login','/api/']},sitemap:`${siteUrl}/sitemap.xml`};}
