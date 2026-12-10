const privateRoots=new Set(['auth','login','register','signup','forgot-password','reset-password','google-success','profile','dashboard','dashboard-verified','admin','staff','subadmin','ceo-master-portal','notifications','list-vehicle','unauthorized','api']);
export function isPrivatePath(pathname){
  const path=pathname.toLowerCase();
  return path==='/'||privateRoots.has(path.split('/')[1])||/^\/vehicles\/edit(?:\/|$)/.test(path);
}
export function serializeJsonLd(value){
  return JSON.stringify(value).replace(/</g,'\\u003c').replace(/>/g,'\\u003e').replace(/&/g,'\\u0026').replace(/\u2028/g,'\\u2028').replace(/\u2029/g,'\\u2029');
}
