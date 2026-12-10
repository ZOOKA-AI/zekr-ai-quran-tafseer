import {listSnapshots,removeSnapshot} from './offline-store.js';
const container=document.getElementById('library'),status=document.getElementById('status');
function node(tag,text){const e=document.createElement(tag);e.textContent=text;return e;}
function render(){
 container.replaceChildren();
 let items;try{items=listSnapshots();}catch{status.textContent='تعذر قراءة البيانات المحلية؛ لم يتم حذفها.';return;}
 status.textContent=items.length?'المواد المحفوظة: '+items.length:'لا توجد مواد محفوظة بعد.';
 for(const item of items){
 const card=node('article','');card.append(node('h2',item.title));
 const meta=node('p',item.source+(item.version?' · Version: '+item.version:'')+' · '+new Date(item.savedAt).toLocaleString('ar'));meta.className='muted';card.append(meta);
 const content=node('pre',item.text);content.dir='auto';card.append(content);
 const a=node('a','المصدر الأصلي (يتطلب اتصالًا)');a.href=item.url;a.target='_blank';a.rel='noopener noreferrer';card.append(a);
 const p=node('p','');const remove=node('button','حذف هذه النسخة من الجهاز');remove.onclick=()=>{if(confirm('حذف هذه النسخة المحفوظة فقط؟')){try{removeSnapshot(item.id);render();}catch{status.textContent='تعذر الحذف';}}};p.append(remove);card.append(p);container.append(card);
 }
}
render();
