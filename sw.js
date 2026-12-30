const T={js:'text/javascript;charset=utf-8',css:'text/css;charset=utf-8',html:'text/html;charset=utf-8',png:'image/png',webp:'image/webp',gif:'image/gif',jpg:'image/jpeg',mp3:'audio/mpeg',webm:'video/mp4',woff2:'font/woff2'};
self.addEventListener('install',()=>self.skipWaiting());self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
const root=new URL('./',self.location.href).pathname;
async function get(req,name){
  const k=root+'g/'+name;let r=null;const p=await caches.open('ptr').then(c=>c.match(root+'ptr')),v=p&&await p.text();
  if(v)r=await caches.open('u-'+v).then(c=>c.match(k,{ignoreSearch:true}));if(!r)r=await caches.open('base').then(c=>c.match(k,{ignoreSearch:true}));if(!r)return new Response('',{status:404});
  const ty=T[name.split('.').pop()]||'application/octet-stream',m=/bytes=(\d*)-(\d*)/.exec(req.headers.get('range')||'');if(!m)return new Response(r.body,{headers:{'content-type':ty,'accept-ranges':'bytes','cache-control':'no-store'}});
  const b=await r.blob(),a=m[1]?+m[1]:Math.max(0,b.size-+m[2]),z=m[1]&&m[2]?Math.min(+m[2],b.size-1):b.size-1;if(a>=b.size)return new Response('',{status:416,headers:{'content-range':'bytes */'+b.size}});
  return new Response(b.slice(a,z+1),{status:206,headers:{'content-type':ty,'accept-ranges':'bytes','content-range':`bytes ${a}-${z}/${b.size}`,'content-length':String(z-a+1)}});
}
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(u.origin!==location.origin)return;
  if(u.pathname.startsWith(root+'g/'))return e.respondWith(get(e.request,decodeURIComponent(u.pathname.slice(root.length+2))||'index.html'));
  if(e.request.mode==='navigate'||u.pathname===root)e.respondWith((async()=>{const c=await caches.open('shell');try{const t=new AbortController(),i=setTimeout(()=>t.abort(),3500),r=await fetch(root+'index.html',{cache:'no-store',signal:t.signal});clearTimeout(i);if(r.ok){await c.put(root+'index.html',r.clone());return r}}catch(x){}return await c.match(root+'index.html')||Response.error()})());
});
