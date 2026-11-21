import {whatsappLink} from '@/lib/catalog';
import {siteUrl} from '@/lib/config';
import s from './WhatsAppButton.module.scss';
export function WhatsAppButton({phone,name,slug}:{phone:string;name:string;slug:string}) {
 const href=whatsappLink(phone,name,new URL(`/product/${slug}`,siteUrl).href);
 const content=<><svg viewBox="0 0 24 24" aria-hidden="true" className={s.whatsappIcon} fill="currentColor"><path d="M20.5 3.5A11.9 11.9 0 0 0 1.8 17.8L.2 23.7l6.1-1.6A11.9 11.9 0 0 0 20.5 3.5ZM12 21.7a9.8 9.8 0 0 1-5-1.4l-.4-.2-3.6.9.9-3.5-.2-.4A9.9 9.9 0 1 1 12 21.7Zm5.4-7.4c-.3-.1-1.7-.8-2-.9-.2-.1-.4-.1-.6.2-.2.3-.7.9-.9 1.1-.1.2-.3.2-.6.1a8.1 8.1 0 0 1-3.9-3.4c-.3-.5.3-.5.9-1.6.1-.2 0-.4 0-.6l-.9-2.1c-.2-.6-.5-.5-.7-.5h-.6c-.2 0-.5.1-.7.3-.2.3-1 1-1 2.4s1 2.7 1.2 2.9c.1.2 2 3.1 4.9 4.4 1.8.8 2.5.9 3.4.7.6-.1 1.7-.7 1.9-1.4.2-.7.2-1.3.2-1.4-.1-.1-.3-.2-.6-.3Z"/></svg><span>Спросить в WhatsApp</span></>;
 return href?<a className={s.whatsappButton} href={href} target="_blank" rel="noopener noreferrer">{content}</a>:<button type="button" className={s.whatsappButton} disabled title="Номер WhatsApp ещё не указан в настройках магазина">{content}</button>;
}
