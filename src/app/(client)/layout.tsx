import {ClientNavbar} from '@/components/ClientNavbar';
import {StoreContactProvider} from '@/components/StoreContactProvider';
import {getSite} from '@/lib/data';
export default async function ClientLayout({children}:{children:React.ReactNode}) {
 const {settings}=await getSite();
 return <StoreContactProvider whatsapp={settings.whatsapp}>{children}<ClientNavbar/></StoreContactProvider>;
}
