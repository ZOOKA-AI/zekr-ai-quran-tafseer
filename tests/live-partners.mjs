// Run against the actual public APIs, not mocked records. No source texts are logged.
import {quranEnc} from '../src/lib/quranEnc.js';
import {hadeethEnc} from '../src/lib/hadeethEnc.js';
import {islamHouse} from '../src/lib/islamHouse.js';
const probes=[
 ['QuranEnc',async()=>{const list=await quranEnc.list();if(!list.length)throw Error('empty catalog');await quranEnc.verse('english_saheeh',1,1);}],
 ['HadeethEnc',async()=>{const list=await hadeethEnc.languages();if(!list.some(x=>x.code==='ar'))throw Error('missing language');await hadeethEnc.hadith('ar','2962');}],
 ['IslamHouse',async()=>{await islamHouse.item('2807064','ar');}]
];
let failed=0;
for(const [name,probe] of probes){
 try{await probe();console.log(name+': live schema passed');}
 catch(error){failed++;console.error(name+': '+error.message);}
}
if(failed)process.exitCode=1;
