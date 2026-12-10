import {useState} from 'react';
import {BookOpen,Film,Headphones} from 'lucide-react';

export default function MediaArtwork({title,cover,kind='video',tone=0,compact=false}){
 const [loaded,setLoaded]=useState(''),[failed,setFailed]=useState('');
 const show=!!cover&&failed!==cover,ready=show&&loaded===cover;
 const Symbol=kind==='quran'?BookOpen:kind==='audio'?Headphones:Film;
 return <div className={'zekr-artwork'+(compact?' zekr-artwork-compact':'')} data-cover-state={ready?'publisher':show?'loading':'designed'} data-tone={Math.abs(tone)%6} aria-hidden="true">
  <div className="zekr-art-design"><Symbol className="zekr-art-symbol"/><span className="zekr-art-brand">ذِكر · ZEKR</span><span className="zekr-art-title">{title}</span><span className="zekr-art-note">تصميم ذِكر</span></div>
  {show&&<img key={cover} src={cover} alt="" loading="lazy" decoding="async" referrerPolicy="no-referrer" onLoad={e=>{if(e.currentTarget.naturalWidth>0)setLoaded(cover);else setFailed(cover)}} onError={()=>setFailed(cover)} className={ready?'zekr-art-image is-ready':'zekr-art-image'}/>}
 </div>
}
