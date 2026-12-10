import type {ReactNode} from 'react';import './style.css';
export const metadata={title:'ذِكر | خدمة الأيتام',description:'مساعد إداري موثق لخدمة الأيتام'};
export default function Layout({children}:{children:ReactNode}){return <html lang="ar" dir="rtl"><body>{children}</body></html>}
