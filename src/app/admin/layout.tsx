import {redirect} from 'next/navigation';
import {getAdmin} from '@/lib/auth';
import {AdminShell} from '@/components/AdminShell';
export default async function AdminLayout({children}:{children:React.ReactNode}) {
 const admin=await getAdmin();if(!admin)redirect('/login');
 return <AdminShell key={admin.user.id} userId={admin.user.id} email={admin.user.email||''}>{children}</AdminShell>;
}
