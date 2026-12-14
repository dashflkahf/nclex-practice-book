'use strict';
const base=self.registration.scope;
const prefix='nclex-zh-'+new URL(base).pathname+'@';
const current=prefix+'296895924f6e18';
const files=["app.js", "apple-touch-icon.png", "cover.svg", "icon-192.png", "icon-512.png", "icon-mask.png", "index.html", "logo.svg", "manifest.webmanifest", "style.css"].map(file=>new URL(file,base).href);
const allow=new Set(files);
self.addEventListener('install',event=>{
 event.waitUntil((async()=>{
  const cache=await caches.open(current);
  await cache.addAll(files.map(href=>new Request(href,{cache:'reload'})));
  await self.skipWaiting();
 })());
});
self.addEventListener('activate',event=>{
 event.waitUntil((async()=>{
  const keys=await caches.keys();
  await Promise.all(keys.filter(k=>k.startsWith(prefix)&&k!==current).map(k=>caches.delete(k)));
  await self.clients.claim();
 })());
});
self.addEventListener('fetch',event=>{
 if(event.request.method!=='GET')return;
 const url=new URL(event.request.url);
 if(!url.href.startsWith(base))return;
 url.search='';url.hash='';
 if(url.href===base)url.pathname+='index.html';
 if(!allow.has(url.href))return;
 event.respondWith((async()=>{
  const cache=await caches.open(current);
  const local=await cache.match(url.href);
  if(local)return local;
  const res=await fetch(event.request);
  if(res.ok)await cache.put(url.href,res.clone());
  return res;
 })());
});
