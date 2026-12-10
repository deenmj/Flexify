export const socialHosts={
  facebook:['facebook.com','www.facebook.com','m.facebook.com'],
  instagram:['instagram.com','www.instagram.com'],
  x:['x.com','www.x.com','twitter.com','www.twitter.com'],
  linkedin:['linkedin.com','www.linkedin.com'],
};
export const emptySocial=Object.fromEntries(Object.keys(socialHosts).map(key=>[key,'']));
export function normalizeSocialUrl(value,key) {
  if(typeof value!=='string') throw Error('Enter a URL or leave the field empty');
  const text=value.trim(); if(!text) return '';
  const url=new URL(text);
  if(text.length>2048||url.protocol!=='https:'||url.username||url.password||url.port||
     !socialHosts[key]?.includes(url.hostname)||!url.pathname.replace(/\//g,'')) throw Error('Enter the matching HTTPS social profile URL');
  return url.href;
}
export function publicSocial(value) {
  return Object.fromEntries(Object.keys(socialHosts).map(key=>{
    try{return [key,normalizeSocialUrl(value?.[key]??'',key)];}catch{return [key,''];}
  }));
}
