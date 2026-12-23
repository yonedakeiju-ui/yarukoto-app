// 目標達成アプリ：画面の部品だけを手元に置く（データは置かない）
// いつもネットの最新を先に取りに行き、つながらないときだけ手元の分を出す
// 2026-12-21 v18: ページを開くとき（navigate）に白い画面になることがあったので、取り方を直した
const C='mk-v11';
const FILES=['./','index.html','manifest.webmanifest','icon-192.png','icon-512.png','icon-180.png','icon.svg'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>Promise.all(FILES.map(f=>c.add(f).catch(()=>{})))).then(()=>self.skipWaiting()));});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim()));});
self.addEventListener('fetch',e=>{
  const u=new URL(e.request.url);
  if(e.request.method!=='GET'||u.origin!==location.origin)return; // つなぎ先とのやりとりは素通し
  if(u.pathname.endsWith('version.json')||u.pathname.endsWith('sw.js'))return;
  const nav=e.request.mode==='navigate';
  const req=nav?e.request:new Request(e.request,{cache:'no-store'});
  e.respondWith(fetch(req).then(r=>{if(r&&r.ok){const cp=r.clone();caches.open(C).then(c=>c.put(nav?'./':e.request,cp)).catch(()=>{});}return r;})
    .catch(()=>caches.match(nav?'./':e.request,{ignoreSearch:true}).then(m=>m||caches.match('index.html')).then(m=>m||fetch(e.request))));
});
