'use strict';
const fs = require('node:fs');
const path = require('node:path');
const {execFileSync} = require('node:child_process');
const crypto = require('node:crypto');
const root = path.resolve(__dirname,'..');
process.chdir(root);
const csc = path.join(process.env.SystemRoot, 'Microsoft.NET', 'Framework', 'v4.0.30319', 'csc.exe');
const resources = ['index.html','style.css','life.js','app.js','assets/sun.svg','assets/card.svg',
  'assets/line.svg','assets/coast.png','assets/ideas.png','assets/ideas-2.png'];
const name = '拾日';
const out = path.join('dist','v1.0.0',name);
const zip = 'dist/Shiri-1.0.0-Windows.zip';
const tool = path.resolve('portable/.build/Package.exe');
const icon = 'portable/.build/Shiri.ico';
const common = ['/nologo','/utf8output','/codepage:65001','/optimize+','/platform:anycpu','/r:System.Drawing.dll'];
const run = (exe,args)=>execFileSync(exe,args,{stdio:'inherit',windowsHide:true});
fs.mkdirSync(path.dirname(tool),{recursive:true});
fs.mkdirSync(out,{recursive:true});
run(csc,[...common,'/r:System.IO.Compression.dll','/out:'+tool,path.resolve('portable/Package.cs')]);
run(tool,['icon',icon]);
run(csc,[...common,'/t:winexe','/win32icon:'+path.resolve(icon),'/out:'+path.resolve(out,'拾日.exe'),
  '/r:System.Windows.Forms.dll','/r:System.Web.Extensions.dll',
  ...resources.map(file=>'/resource:'+path.resolve(file)+',web/'+file),
  path.resolve('portable/LocalSite.cs'),path.resolve('portable/Launcher.cs')]);
const manifest = ['拾日.exe','使用说明.txt','卡片背景/说明.txt','系统背景/说明.txt'];
for(const item of manifest.slice(1)){
  const file=path.join(out,item);
  fs.mkdirSync(path.dirname(file),{recursive:true});
  const text=fs.readFileSync(item==='使用说明.txt'?'portable/'+item:item,'utf8');
  fs.writeFileSync(file,'\ufeff'+text.replace(/^\ufeff/,'').replace(/\r?\n/g,'\r\n'));
}
for (const item of ['LICENSE','COPYRIGHT.md','THIRD_PARTY_NOTICES.md']) {
  fs.copyFileSync(item,path.join(out,item));
  manifest.push(item);
}
// Only distribute known files, even if someone has used the unpacked copy already.
run(tool,['archive',zip,out,...manifest]);
const digest=crypto.createHash('sha256').update(fs.readFileSync(zip)).digest('hex');
fs.writeFileSync(zip+'.sha256',digest+'  '+path.basename(zip)+'\n');
console.log(zip,fs.statSync(zip).size,'bytes\nSHA256:',digest);
