import {useEffect,useState} from 'react';
import {Wifi,WifiOff} from 'lucide-react';
export default function SystemStatus(){
 const [online,setOnline]=useState(()=>navigator.onLine);
 useEffect(()=>{const update=()=>setOnline(navigator.onLine);window.addEventListener('online',update);window.addEventListener('offline',update);return()=>{window.removeEventListener('online',update);window.removeEventListener('offline',update);};},[]);
 const Icon=online?Wifi:WifiOff;
 return <span role="status" title={online?'الجهاز متصل بالشبكة':'الجهاز غير متصل بالشبكة'} aria-label={online?'الجهاز متصل بالشبكة':'الجهاز غير متصل بالشبكة'} className={'grid h-9 w-8 place-items-center '+(online?'text-emerald-700':'text-amber-700')}><Icon className="h-4 w-4"/></span>;
}
