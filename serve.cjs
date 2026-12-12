'use strict';
// Local, read-only server. The journal stays in the browser.
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const {execFile} = require('node:child_process');

const address = 'http://127.0.0.1:8765/';
const types = {html:'text/html',css:'text/css',js:'text/javascript',png:'image/png',svg:'image/svg+xml',
  jpg:'image/jpeg',jpeg:'image/jpeg',gif:'image/gif',webp:'image/webp'};
const folders = {covers:'卡片背景', backgrounds:'系统背景'};
const isPicture = name => /^[^\\/:\x00-\x1f]+\.(?:jpe?g|png|webp|gif)$/i.test(name) && !name.startsWith('.');

async function library(route, res) {
  const [, group, encoded, ...rest] = route.split('/');
  if (!Object.hasOwn(folders,group) || rest.length) return res.writeHead(404).end();
  const directory = path.join(__dirname,folders[group]);
  const dir = await fs.promises.lstat(directory);
  if (!dir.isDirectory() || dir.isSymbolicLink()) return res.writeHead(404).end();
  res.setHeader('Cache-Control','no-store');
  res.setHeader('Cross-Origin-Resource-Policy','same-origin');
  res.setHeader('X-Content-Type-Options','nosniff');
  if (!encoded) {
    const files = await fs.promises.readdir(directory,{withFileTypes:true});
    const names = files.filter(f=>f.isFile() && isPicture(f.name)).map(f=>f.name);
    names.sort((a,b)=>a.localeCompare(b,'zh-CN',{numeric:true}));
    return res.writeHead(200,{'Content-Type':'application/json; charset=utf-8'}).end(JSON.stringify(names));
  }
  const name = decodeURIComponent(encoded);
  if (!isPicture(name)) return res.writeHead(404).end();
  const file = path.join(directory,name);
  const stat = await fs.promises.lstat(file);
  if (!stat.isFile() || stat.isSymbolicLink()) return res.writeHead(404).end();
  res.setHeader('Content-Type',types[path.extname(name).slice(1).toLowerCase()]);
  const stream = fs.createReadStream(file);
  stream.on('error',()=>res.destroy());
  res.on('close',()=>stream.destroy());
  stream.pipe(res);
}
const files = new Set(['index.html','app.js','style.css','life.js','assets/card.svg','assets/sun.svg',
  'assets/line.svg','assets/coast.png','assets/ideas.png','assets/ideas-2.png']);
function openApp() {
  console.log('Shiri  '+address);
  if (process.argv.includes('--open') && process.platform==='win32') {
    execFile('rundll32.exe',['url.dll,FileProtocolHandler',address],{windowsHide:true},err=>{
      if(err) console.log('Open '+address+' in your browser.');
    });
  }
}
const server = http.createServer((req,res)=>{
  const file=req.url.split('?')[0].slice(1) || 'index.html';
  if(req.headers.host!=='127.0.0.1:8765' && req.headers.host!=='localhost:8765') return res.writeHead(403).end();
  if(!['GET','HEAD'].includes(req.method)) return res.writeHead(405).end();
  if(file.startsWith('library/')) {
    if (req.headers['sec-fetch-site']==='cross-site') return res.writeHead(403).end();
    return library(file,res).catch(()=>res.writeHead(404).end());
  }
  if(!files.has(file)) {
    res.writeHead(404);res.end();return;
  }
  fs.readFile(path.join(__dirname,file),(err,data)=>{
    if(err) {res.writeHead(500);res.end();return;}
    res.writeHead(200,{'Content-Type':types[path.extname(file).slice(1)],
      'Cache-Control':'no-cache','X-Shiri-App':'journal','X-Content-Type-Options':'nosniff',
      'Content-Security-Policy':"default-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' blob:; frame-ancestors 'none'; base-uri 'none'; form-action 'none'"});
    res.end(data);
  });
});
server.on('error',err=>{
  if(err.code!=='EADDRINUSE') throw err;
  const conflict=()=>{console.error('Port 8765 is occupied by another program.');process.exitCode=1;};
  http.get(address,{timeout:2500},res=>{
    res.resume();
    if(res.headers['x-shiri-app']==='journal') openApp();
    else conflict();
  }).on('error',conflict).on('timeout',function(){this.destroy();});
});
server.listen(8765,'127.0.0.1',()=>{
  openApp();
  console.log('Keep this window open. Press Ctrl+C to stop.');
});
