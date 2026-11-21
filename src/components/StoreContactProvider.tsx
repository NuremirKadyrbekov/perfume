'use client';
import {createContext,useContext} from 'react';
const StoreContact=createContext('');
export function StoreContactProvider({whatsapp,children}:{whatsapp:string;children:React.ReactNode}) {
 return <StoreContact.Provider value={whatsapp}>{children}</StoreContact.Provider>;
}
export const useStoreWhatsApp=()=>useContext(StoreContact);
