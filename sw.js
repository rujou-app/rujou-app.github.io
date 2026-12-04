var V='rujou-v10';
var SHELL=['./','./index.html','./manifest.webmanifest','./icon-192.png','./icon-512.png','./og-image.png'];
self.addEventListener('install',function(e){e.waitUntil(caches.open(V).then(function(c){return c.addAll(SHELL)}).then(function(){return self.skipWaiting()}))});
self.addEventListener('activate',function(e){e.waitUntil(caches.keys().then(function(k){return Promise.all(k.filter(function(x){return x!==V&&x!=='rujou-data'}).map(function(x){return caches.delete(x)}))}).then(function(){return self.clients.claim()}))});
self.addEventListener('fetch',function(e){
 var r=e.request;if(r.method!=='GET')return;
 var u=new URL(r.url);
 if(/\.(mp3|mp4)$/.test(u.pathname)||u.hostname.indexOf('youtube')>=0||u.hostname.indexOf('ytimg')>=0||u.hostname.indexOf('mp3quran')>=0)return;
 if(u.origin===location.origin){
  e.respondWith(fetch(r).then(function(res){var cp=res.clone();caches.open(V).then(function(c){c.put(r,cp)});return res}).catch(function(){return caches.match(r).then(function(m){return m||caches.match('./index.html')})}));
  return}
 if(/alquran\.cloud|aladhan\.com|fonts\.g/.test(u.hostname)){
  e.respondWith(fetch(r).then(function(res){var cp=res.clone();caches.open('rujou-data').then(function(c){c.put(r,cp)});return res}).catch(function(){return caches.match(r)}));
 }
});
