// A portable local file only; no network, user accounts, or paid storage.
export function offlineDocument(text, savedAt=new Date()) {
 if(typeof text!=='string'||!text.trim())throw new Error('missing-content');
 const timestamp=new Date(savedAt).toISOString();
 return text+'\n\n---\nZekr AI | Saved at (UTC): '+timestamp+'\nOffline snapshot; verify the publisher for updates.\n';
}
export function offlineFilename(name) {
 if(typeof name!=='string'||!/^[a-zA-Z0-9_-]{1,160}$/.test(name))throw new Error('invalid-filename');
 return name+'.txt';
}
export function downloadOfflineText(text,name) {
 const filename=offlineFilename(name);
 const blob=new Blob([offlineDocument(text)],{type:'text/plain;charset=utf-8'});
 const url=URL.createObjectURL(blob);
 const a=document.createElement('a');
 a.href=url;a.download=filename;
 document.body.appendChild(a);a.click();a.remove();
 setTimeout(()=>URL.revokeObjectURL(url),2000);
}
