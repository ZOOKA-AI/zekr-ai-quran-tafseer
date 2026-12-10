const hosts={'QuranEnc.com':['quranenc.com'],'HadeethEnc.com':['hadeethenc.com'],'IslamHouse.com':['islamhouse.com']};
export function partnerReportLink({source,url,reference=''}){
 if(!Object.hasOwn(hosts,source))throw Error('invalid-source');
 const u=new URL(url);if(u.protocol!=='https:'||!hosts[source].includes(u.hostname)||u.username||u.password)throw Error('invalid-source-url');
 const body=['Assalamu alaikum,','I noticed a possible content or attribution issue in Zekr AI.','Source: '+source,'Reference: '+String(reference),'Original link: '+u.href,'Issue: [please describe]',''].join('\n');
 return 'mailto:admin@islamhouse.com?subject='+encodeURIComponent('Zekr AI content report: '+source)+'&body='+encodeURIComponent(body);
}
