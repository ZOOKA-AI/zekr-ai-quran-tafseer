const VIDEO_PAGE_SIZE = 24;
export {VIDEO_PAGE_SIZE};

export function videoPage(raw,items,page){
 const count=raw.data.length;
 const total=Number(raw.links?.total_items);
 const pages=Number(raw.links?.pages_number);
 const validPages=Number.isSafeInteger(pages)&&pages>0&&pages<=10000;
 return {items,total:Number.isSafeInteger(total)&&total>=count&&total>0?total:null,nextPage:page<10000&&count>0&&(validPages?page<pages:count>=VIDEO_PAGE_SIZE)?page+1:undefined};
}
const formatTitle=(text='')=>text.toLowerCase().normalize('NFKC').replace(/[\u0610-\u061a\u0640\u064b-\u065f\u0670\u06d6-\u06ed]/gu,'').replace(/[أإآٱ]/gu,'ا').replace(/ى/gu,'ي').replace(/[\s\p{P}]+/gu,' ').trim();
const topics=[
 ['quran','قرآن وتفسير',/قران|تفسير|تلاو|تجويد|سور[هة]/u],
 ['prayer','الصلاة والعبادات',/صلا[هة]|وضوء|قيام الليل|صيام|رمضان|حج|عمر[هة]|عباد|اذان/u],
 ['seerah','السيرة وقصص الأنبياء',/سير[هة]|الانبياء|النبي|رسول الله|صحاب[هة]/u],
 ['lessons','دروس وتذكير',/(?:)/u],
];
export function mergeVideoPages(pages){
 const cards=new Map();
 for(const page of pages??[])for(const card of page.items)if(!cards.has(card.id))cards.set(card.id,card);
 return [...cards.values()];
}
export function findVideos(cards,query){
 const terms=formatTitle(query).split(' ').filter(Boolean);
 return cards.filter(card=>{const text=formatTitle([card.title,card.description,...(card.preparedBy??[])].filter(Boolean).join(' '));return terms.every(term=>text.includes(term));});
}
export function videoShelves(cards){
 const rows=new Map(topics.map(([key,title])=>[key,{key,title,items:[]}]));
 for(const card of cards){const topic=topics.find(([, ,match])=>match.test(formatTitle(card.title)));rows.get(topic[0]).items.push(card);}
 return [...rows.values()].filter(row=>row.items.length);
}
