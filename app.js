'use strict';

const $ = sel => document.querySelector(sel);
const main = $('#main'), modal = $('#modal');
const android = window.Capacitor?.getPlatform() === 'android';
const paths = {
  sun:'M16 12a4 4 0 1 1-8 0 4 4 0 1 1 8 0ZM12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5',
  cards:'M6 17l-2 .5L1.5 5l10-2 .6 2M10.5 6l10 1.7-2.2 14-11-2 2.2-13.3Q9.6 6 10.5 6ZM14.5 11l-.5 4m-1.7-2.2 4 .6',
  book:'M12 6Q7 3 2 5v15q5-2 10 1 5-3 10-1V5q-5-2-10 1v15',
  plus:'M5 12h14M12 5v14',
  settings:'M9.6 4l.6-2h3.6l.6 2 2.2 1.2 2.1-.5 2 3.2-1.5 1.7v2.9l1.9 1.7-1.7 3.5-2.3-.3-2.5 1.6-.5 2.4h-4.2L9.3 19l-2.4-1.6-2.3.3-1.8-3.5 1.9-1.7V9.6L3.3 8l2-3.3 2 .5L9.6 4ZM15.5 11.8a3.5 3.5 0 1 1-7 0 3.5 3.5 0 1 1 7 0Z',
  calendar:'M4 5h16q1 0 1 1v14q0 1-1 1H4q-1 0-1-1V6q0-1 1-1ZM7.5 3v4m9-4v4M3 10h18M8 14h1m3 0h1m3 0h1m-9 3h1m3 0h1',
  arrow:'M4 12h16m-6-6 6 6-6 6',
  sparkle:'M10 4Q10 12 2 13Q10 14 10 22Q11 14 18 13Q11 12 10 4ZM19 2v6m-3-3h6M5 2v3M3.5 3.5h3',
  heart:'M12 21C9 18 2 13.5 2 8a5.5 5.5 0 0 1 10-3 5.5 5.5 0 0 1 10 3c0 5.5-7 10-10 13Z',
  close:'M6 6l12 12M18 6 6 18',
  edit:'M14 5l5 5M4 15 16 3q1-1 2 0l3 3q1 1 0 2L9 20l-6 1Z',
  search:'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0Zm-2 5 6 6',
  check:'M4 12l5 5L20 6',
  photo:'M3 6h4l2-3h6l2 3h4v14H3ZM16 13a4 4 0 1 1-8 0 4 4 0 1 1 8 0Z',
  download:'M12 3v12m-5-5 5 5 5-5M3 16v5h18v-5',
  upload:'M12 16V4m-5 5 5-5 5 5M3 16v5h18v-5'
};
function icon(name,size=20) {
  return `<svg aria-hidden="true" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><path d="${paths[name]}"/></svg>`;
}
document.querySelectorAll('[data-icon]').forEach(el=>el.insertAdjacentHTML('afterbegin',icon(el.dataset.icon)));
const esc = value => String(value).replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
const dateText = date => date.replaceAll('-', '.');
const statuses = {ready:'在池中',paused:'暂时搁置',out:'已移出'};
const pages = {today:'今日',pool:'灵感卡池',book:'生活图鉴'};
const covers = Life.covers;
function art(n) {
  if (Life.isCustom(n)) return `<div class="art">${customImage(n)}</div>`;
  if (n < 0) return '<div class="art landscape"></div>';
  const sheet = Math.floor(n / 8);
  const cell = n % 8;
  return `<div class="art art${n} sheet${sheet}" style="--x:${cell%2*100}%;--y:${Math.floor(cell/2)*100/3}%" aria-hidden="true"></div>`;
}
const customImage = (key,cls='') => `<img data-photo="${key}" class="${cls}" alt="">`;
const defaultTheme = {wall:null,hero:null,back:null,strength:35};
const btn = (action,text,style='green',symbol='',key='') => `<button type="button" class="btn ${style}" data-do="${action}" data-id="${key}">${symbol ? icon(symbol):''}${text}</button>`;
const submit = label => `<button class="btn green" type="submit">${label}</button>`;
let state, page, filter = 'ready', query = '', busy = false, timer, refreshTimer, attachments = [], pending;
const cardBy = id => state.cards.find(c=>c.id===id);
const recordBy = id => state.records.find(r=>r.id===id);

function toast(message) {
  const node = $('#toast');
  (modal.open ? modal : document.body).append(node);
  node.textContent = message;
  node.classList.add('visible');
  clearTimeout(timer);
  timer = setTimeout(()=>node.classList.remove('visible'),3200);
}
function handleError(error) {
  console.error(error);
  toast(error.name === 'QuotaExceededError' ? '空间不足，未保存。请先备份并释放空间。' : error.message || '保存失败，请重试');
}
function closeDialog() {
  document.body.append($('#toast'));
  modal.close();
  modal.innerHTML = '';
  pending = null;
  attachments = [];
  scheduleRefresh();
}
function dialog(title, body, extra='') {
  document.body.append($('#toast'));
  modal.className = extra;
  modal.innerHTML = `<div class="dialogHead"><h2 id="dialogTitle">${title}</h2><button class="circle" data-do="close" aria-label="关闭">${icon('close')}</button></div>${body}`;
  if (!modal.open) modal.showModal();
  modal.scrollTop = 0;
  modal.querySelector('[autofocus]')?.focus();
  hydrate(modal);
}
async function update(change,message='',additions,removals) {
  const draft = structuredClone(state);
  change(draft);
  state = await Life.save(draft,additions,removals);
  closeDialog();
  render();
  if(message) toast(message);
}
function photoTag(key) {
  return `<img data-photo="${key}" alt="活动照片" loading="lazy">`;
}
function showBlob(img,blob) {
  if(!img?.isConnected || !blob) return;
  const url = URL.createObjectURL(blob);
  img.onload = img.onerror = () => URL.revokeObjectURL(url);
  img.src = url;
}
function hydrate(root) {
  root.querySelectorAll('img[data-photo]').forEach(img=>{
    Life.photo(img.dataset.photo).then(blob=>showBlob(img,blob)).catch(handleError);
  });
}

function hero() {
  const a = state.active, count = Life.ready(state).length, now = new Date();
  const theme = state.theme || defaultTheme;
  const back = theme.back ? customImage(theme.back,'customBack') : '<img src="assets/card.svg" alt="">';
  const stamp = `${now.getFullYear()}年${now.getMonth()+1}月${now.getDate()}日 <i></i> 星期${'日一二三四五六'[now.getDay()]}`;
  const action = a ? 'active' : count ? 'draw':'new';
  const title = a ? esc(a.title) : '今天，<span>做点什么<img src="assets/line.svg" alt=""></span>？';
  const sub = a ? (a.message ? esc(a.message) : '等你回来，记下今天的故事。') :
    count ? '让过去的自己，送你一份小惊喜。' : '把最近想做的事写下来，留给下一个休息日。';
  const deck = `<button class="deck" data-do="${action}" aria-label="${a?'查看当前活动':'打开灵感卡'}">
      <span class="back left"></span><span class="back right"></span>
      ${a ? `<span class="face">${art(a.art)}<strong>${esc(a.title)}</strong>${icon('sun')}</span>` : back}
      <span class="shine">✦</span><span class="shine two">✦</span><span class="shine three">✦</span>
    </button>`;
  return `<section class="hero ${a?'ongoing':''} ${theme.hero?'customHero':''}">
    ${theme.hero ? customImage(theme.hero,'heroPicture'):''}
    <div class="copy">
      <div class="date">${icon('calendar',18)}${stamp}</div>
      <h1>${title}</h1><p>${sub}</p>
      <div class="actions">${a ?
        btn(a.confirmed?'finish':'active',a.confirmed?'完成并记录':'查看抽到的卡','orange',a.confirmed?'check':'cards') +
        (a.source==='draw'? btn('swap','我有更想做的事','outline'):btn('active','活动详情','outline')) :
        btn(action,count?'随机抽一张':'写第一张卡','orange',count?'sparkle':'plus') +
        btn('free','我有想法了 '+icon('arrow',18),'outline')}
      </div>
    </div>${deck}
  </section>`;
}
function cardTile(c) {
  const active = c.id === state.active?.cardId;
  return `<article class="tile">
    <button class="tileBody" data-do="card" data-id="${c.id}">
      ${art(c.art)}
      <span class="info"><strong>${esc(c.title)}</strong><span class="excerpt">${esc(c.message || '给未来的自己留一个小期待。')}</span>
        <span class="meta">${icon('calendar',15)}${dateText(c.date)}${active?' · 进行中':c.status!=='ready'?' · '+statuses[c.status]:''}</span>
      </span>
    </button>
    <button class="love circle ${c.favorite?'liked':''}" data-do="favorite" data-id="${c.id}" aria-label="${c.favorite?'取消喜欢':'喜欢'}" aria-pressed="${c.favorite}">${icon('heart',18)}</button>
  </article>`;
}
function recordTile(r) {
  return `<article class="tile">
    <button class="tileBody" data-do="record" data-id="${r.id}">
      ${r.photos.length ? `<div class="art">${photoTag(r.photos[0])}</div>`:art(r.art)}
      <span class="info"><strong>${esc(r.title)}</strong><span class="excerpt">${esc(r.note || r.message)}</span>
      <span class="meta">${icon('calendar',15)}${dateText(r.done)}${r.photos.length ? '　'+icon('photo',15)+r.photos.length:''}</span></span>
    </button>
  </article>`;
}
function sectionHead(title,symbol,count,href) {
  return `<div class="sectionHead"><h2>${icon(symbol,25)}${title}<small>${count}</small></h2>
    <a class="more" href="#${href}">查看全部 ${icon('arrow',17)}</a></div>`;
}
function grid(content) { return `<div class="grid">${content}</div>`; }
function empty(text,action,label) {
  return `<div class="empty"><img src="assets/sun.svg" width="56" alt=""><p>${text}</p>${action ? btn(action,label,'outline'):''}</div>`;
}
const recent = () => [...state.records].sort((a,b)=>b.done.localeCompare(a.done));
function home() {
  const available = Life.ready(state);
  return hero() + sectionHead('灵感卡池','cards',available.length+' 张','pool') +
    (available.length ? grid(available.slice(0,4).map(cardTile).join('')):empty('卡池里还没有可抽的卡片','new','写张卡片')) +
    (state.records.length ? sectionHead('最近的回忆','book',state.records.length+' 篇','book') + grid(recent().slice(0,4).map(recordTile).join('')):'');
}
function collection() {
  const pool = page==='pool';
  const tabs = pool ? Object.entries({...statuses,favorite:'喜欢'}).map(([key,label])=>
    `<button class="tab ${filter===key?'selected':''}" data-do="filter" data-id="${key}">${label}</button>`).join(''):'';
  return `<div class="sectionHead catalog"><h1>${icon(pool?'cards':'book',30)}${pages[page]}</h1>
    ${pool?'':btn('log','补记一次','green','plus')}</div>
    <div class="toolbar">${pool?`<div class="tabs">${tabs}</div>`:`<span>共 ${state.records.length} 篇回忆</span>`}
    <label class="search">${icon('search',17)}<input type="search" placeholder="搜索${pool?'想法或寄语':'活动或感受'}" aria-label="搜索" id="search" value="${esc(query)}"></label></div>
    <div id="results"></div>`;
}
function results() {
  const pool = page==='pool';
  const items = pool ? state.cards.filter(c=>filter==='favorite' ? c.favorite : c.status===filter):recent();
  const hits = items.filter(item=>[item.title,item.message,item.note,item.done].join(' ').toLowerCase().includes(query.trim().toLowerCase()));
  $('#results').innerHTML = hits.length ? grid(hits.map(pool?cardTile:recordTile).join('')) :
    query ? empty('没有匹配的内容，换个关键词试试吧。') :
    pool ? empty(filter==='favorite'?'点亮卡片上的爱心，就能在这里找到它。':'这里还没有卡片。','new','写张卡片') :
    empty('完成活动后，照片和感受会留在这里。','log','补记一次');
  hydrate($('#results'));
}
function render() {
  scheduleRefresh();
  const theme=state.theme || defaultTheme;
  const wall=$('#wallpaper');
  document.body.classList.toggle('withWall',!!theme.wall);
  wall.style.opacity=theme.strength / 100;
  if (wall.dataset.key!==(theme.wall || '')) {
    wall.dataset.key=theme.wall || '';
    wall.innerHTML=theme.wall?customImage(theme.wall):'';
    hydrate(wall);
  }
  const hash = location.hash.slice(1);
  page = Object.hasOwn(pages,hash) ? hash:'today';
  document.title = '拾日 · '+pages[page];
  document.querySelectorAll('nav a').forEach(a=>a.hash==='#'+page ? a.setAttribute('aria-current','page'):a.removeAttribute('aria-current'));
  main.innerHTML = page==='today'?home():collection();
  if (page!=='today') results();
  else hydrate(main);
}

function details(item) {
  return `<div class="detail">${art(item.art)}<h3>${esc(item.title)}</h3>
    <div class="meta">${icon('calendar',15)}${dateText(item.date)} 写下</div>
    ${item.message ? `<p class="quote">${esc(item.message)}</p>`:''}</div>`;
}
function cardDialog(c) {
  if (state.active?.cardId === c.id) return activeDialog();
  const history = recent().filter(r=>r.cardId===c.id);
  dialog('灵感卡片', details(c)+`
    <div class="actions">${!state.active && c.status==='ready' ? btn('pick','就做这件事','green','check',c.id):''}
    ${btn('edit','编辑卡片','outline','edit',c.id)}</div>
    <div class="foot">${Object.keys(statuses).filter(k=>k!==c.status).map(k=>btn(k,k==='ready'?'放回卡池':k==='out'?'移出卡池':'暂时搁置','plain','',c.id)).join('')}
      ${btn('deleteCard','删除','plain danger','',c.id)}</div>
    ${history.length?`<h4>体验记录 · ${history.length} 次</h4>${history.map(r=>btn('record',dateText(r.done)+'　'+esc(r.note.slice(0,16)||r.title),'row','',r.id)).join('')}`:''}`);
}
function imageOption(name,value,label,content,checked=false) {
  return `<label title="${esc(label)}"><input type="radio" name="${name}" value="${esc(value)}" ${checked?'checked':''}>
    ${content}<span>${esc(label)}</span></label>`;
}
function picker(name,title,current) {
  const coversFolder=name==='art' || name==='back';
  const group=coversFolder?'covers':'backgrounds';
  const selected=Life.isCustom(current);
  const defaults={
    wall:'<div class="art defaultWall"></div>',
    hero:art(-1),
    back:'<div class="art defaultBack"></div>'
  };
  return `<fieldset class="picker ${name}Picker" data-group="${group}" data-field="${name}">
    <legend>${title}</legend>
    <div class="pickerTools">
      ${android?'':`<span>项目目录 / ${coversFolder?'卡片背景':'系统背景'}</span>
      <button data-do="refreshImages" type="button">刷新</button>`}
      <label class="fileLabel">选图片<input type="file" data-image-for="${name}" accept="image/jpeg,image/png,image/webp,image/gif"></label>
    </div>
    <div class="choices library">
      ${name==='art'?'':imageOption(name,'default','默认',defaults[name],!selected)}
      ${selected?imageOption(name,'saved','当前图片',art(current),true):''}
      <div data-local="${name}"></div><div class="fromFolder"></div>
    </div>
    <small class="folderStatus" role="status"></small>
  </fieldset>`;
}
function imageURL(group,filename) {
  return 'library/'+group+'/'+encodeURIComponent(filename);
}
async function refreshPickers(manual=false) {
  if (android) return;
  const groups=new Map();
  const pickers=[...modal.querySelectorAll('.picker')];
  for(const {dataset:{group}} of pickers) {
    if(groups.has(group)) continue;
    try {
      const response=await fetch('library/'+group,{cache:'no-store'});
      if(!response.ok) throw Error();
      const names=await response.json();
      if(!Array.isArray(names)) throw Error();
      groups.set(group,names);
    } catch { groups.set(group,null); }
  }
  for (const field of pickers) {
    if(!field.isConnected) continue;
    const {group,field:name}=field.dataset;
    const names=groups.get(group);
    const list=field.querySelector('.fromFolder');
    const status=field.querySelector('.folderStatus');
    if(!names) {
      status.textContent='无法读取文件夹，请用 start.cmd 启动，或直接点「选图片」。';
      continue;
    }
    const previous=list.querySelector('input:checked')?.value;
    list.innerHTML=names.map(filename=>{
      const src=imageURL(group,filename);
      const label=filename.replace(/\.[^.]+$/,'');
      return imageOption(name,src,label,`<div class="art"><img loading="lazy" src="${esc(src)}" alt=""></div>`,previous===src);
    }).join('');
    status.textContent=names.length?'':'放入 JPG、PNG、WebP 或 GIF 图片后，点击刷新。';
    if(previous && !list.querySelector('input:checked')) status.textContent='所选图片已移走，请重新选择。';
  }
  if(manual && [...groups.values()].every(Boolean)) toast('图片列表已刷新');
}
async function readChoice(form,name,original,additions) {
  const choice=form.querySelector(`input[name="${name}"]:checked`);
  if(!choice) throw Error('请选择图片或恢复默认');
  const value=choice.value;
  if(value==='saved') return original;
  if(value==='default') return null;
  if(name==='art' && /^-?\d+$/.test(value)) return Number(value);
  let blob=choice.picture;
  if(!blob) {
    const response=await fetch(value,{cache:'no-store'});
    if(!response.ok) throw Error('图片已移走，请刷新图片列表后重新选择');
    blob=await response.blob();
  }
  if(!/^image\/(jpeg|png|webp|gif)$/.test(blob.type)) throw Error('请选择 JPG、PNG、WebP 或 GIF 图片');
  await verifyImage(blob);
  const key=await Life.artworkKey(blob);
  additions.set(key,blob);
  return key;
}
function appearance() {
  const theme=state.theme || defaultTheme;
  dialog('外观设置',`<form data-form="appearance">
    <p class="hint">${android?'从手机选择图片。':'把图片放进对应文件夹，或直接从设备选择。'}保存后会保留副本，随备份一起导出。</p>
    ${picker('wall','系统背景 · 所有页面',theme.wall)}
    <label class="strength">背景浓度 <input name="strength" type="range" min="0" max="100" value="${theme.strength}"><output id="strengthText">${theme.strength}%</output></label>
    ${picker('hero','今日页横幅',theme.hero)}
    ${picker('back','抽卡卡背',theme.back)}
    <div class="actions">${btn('settings','返回','outline')}${submit('保存外观')}</div>
    </form>`,'customize');
  return refreshPickers();
}
function cardForm(c) {
  const choices = [-1,...covers.keys()].map(n=>`<label title="${covers[n]||'海边'}">
    <input type="radio" name="art" value="${n}" ${n===(c?.art??-1)?'checked':''}>${art(n)}<span>${covers[n]||'海边'}</span></label>`).join('');
  dialog(c?'编辑卡片':'写张卡片',`
    <form data-form="card" data-id="${c?.id||''}">
      <label>想法<input name="title" autofocus required maxlength="80" placeholder="想在休息日做点什么？" value="${esc(c?.title||'')}"></label>
      <label>寄语<textarea name="message" maxlength="1000" placeholder="把这一刻的心情，也留给未来的自己…" rows="4">${esc(c?.message||'')}</textarea></label>
      <label>创建日期<input type="date" name="date" required value="${c?.date||Life.localDay()}"></label>
      ${picker('art','我的封面',c?.art)}
      <fieldset><legend>内置封面</legend><div class="choices">${choices}</div></fieldset>
      ${submit(c?'保存修改':'放入卡池')}
    </form>`,'customize');
  return refreshPickers();
}
function activeDialog() {
  const a = state.active;
  let hint = '这张卡会为你保留。想到更想做的事时，也可以改做那件事。';
  if (!a.confirmed && a.refreshAt) {
    const next = new Date(a.refreshAt);
    const day = Life.localDay(next) === Life.localDay() ? '今天' : '明天';
    const time = next.toTimeString().slice(0,5);
    hint = `还没决定也没关系。这张卡会在${day} ${time} 自动放回卡池。选「就做这件事」可一直保留。`;
  }
  dialog(a.confirmed?'正在体验':'抽到了这张卡',details(a)+
    (a.original?`<p class="hint">由「${esc(a.original)}」触发的新想法</p>`:'')+
    `<div class="actions">${a.confirmed?btn('finish','完成并记录','green','check'):btn('confirm','就做这件事','green','check')}
    ${a.source==='draw'?btn('swap','我有更想做的事','outline'):a.source==='swap'?'':btn('cancelActivity','取消这次活动','outline')}</div>
    ${a.source==='draw'?`<p class="hint">${hint}</p>`:''}`,'reveal');
}
function choose(swap) {
  const list = Life.ready(state);
  dialog(swap?'我有更想做的事':'我有想法了',`<form data-form="${swap?'swap':'free'}">
    ${swap?'<p class="hint">换成真正想做的事，原卡会自动放回卡池。</p>':''}
    <label>想做的事<input name="title" autofocus maxlength="80" placeholder="写下此刻最想做的事"></label>
    ${list.length?`<label>或从卡池挑一张<select name="choice"><option value="">选择已有卡片</option>${list.map(c=>`<option value="${c.id}">${esc(c.title)}</option>`).join('')}</select></label>`:''}
    ${submit(swap?'改做这件事':'就做这件事')}</form>`);
}
function recordForm(mode, old) {
  const item = old || (mode==='finish' ? state.active : null);
  attachments = (old?.photos||[]).map(key=>({key}));
  dialog(old?'编辑记录':mode==='finish'?'完成并记录':'补记一次',`
    <form data-form="${mode}" data-id="${old?.id||''}">
      ${item ? `<h3>${esc(item.title)}</h3>`:'<label>活动名称<input required name="title" autofocus maxlength="80" placeholder="做了什么有意思的事？"></label>'}
      <div class="pair"><label>完成日期<input type="date" name="done" required max="${Life.localDay()}" value="${old?.done||Life.localDay()}"></label>
      <label>花费（元）<input name="cost" type="number" min="0" step="0.01" placeholder="选填" value="${old?.cost??''}"></label></div>
      <label>感受<textarea rows="4" name="note" maxlength="5000" placeholder="今天有哪些值得记住的瞬间？">${esc(old?.note||'')}</textarea></label>
      <div><div class="photos" id="photos"></div>
      <label class="fileLabel">${icon('photo')} 添加照片（最多 9 张）<input type="file" id="files" accept="image/jpeg,image/png,image/webp,image/gif" multiple></label></div>
      ${mode==='finish' && item.cardId ? '<label>完成后，这张卡…<select name="status"><option value="ready">放回卡池，下次还想做</option><option value="paused">暂时搁置</option><option value="out">移出卡池</option></select></label>':''}
      ${submit(old?'保存修改':'存入生活图鉴')}
    </form>`);
  renderAttachments();
}
function renderAttachments() {
  const photos = $('#photos');
  photos.innerHTML = attachments.map(({key})=>`<div>${photoTag(key)}<button type="button" data-do="removePhoto" data-id="${key}" aria-label="移除照片">${icon('close',16)}</button></div>`).join('');
  photos.querySelectorAll('img').forEach(async (img,i)=>{
    const {file,key} = attachments[i];
    showBlob(img,file || await Life.photo(key));
  });
}
function recordDialog(r) {
  dialog('体验记录',`<div class="detail">
    ${r.photos.length?`<div class="gallery">${r.photos.map(photoTag).join('')}</div>`:art(r.art)}
    <h3>${esc(r.title)}</h3><div class="meta">${icon('calendar',16)}${dateText(r.done)}${r.cost===null?'':'　·　花费 '+r.cost.toFixed(2)+' 元'}</div>
    <p class="note">${esc(r.note)}</p>
    ${r.message?`<h4>当时的寄语</h4><p class="quote">${esc(r.message)}</p>`:''}
    ${r.original?`<p class="hint">当初抽到了「${esc(r.original)}」</p>`:''}</div>
    <div class="foot">${btn('editRecord','编辑记录','plain','edit',r.id)}${btn('deleteRecord','删除记录','plain danger','',r.id)}</div>`);
}
function refreshSettings() {
  const time = Life.refreshTime(state);
  dialog('抽卡刷新',`<form data-form="refresh">
    <label class="refreshToggle"><input type="checkbox" name="enabled" ${time?'checked':''}>每天自动放回未确认的卡</label>
    <label>刷新时间<input type="time" name="refreshTime" required value="${time || '06:00'}" ${time?'':'disabled'}></label>
    <p class="hint">按设备当地时间刷新。已点「就做这件事」的卡和自己选的活动都会保留，直到你完成记录。</p>
    <div class="actions">${btn('settings','返回','outline')}${submit('保存设置')}</div>
  </form>`);
}
function settings() {
  const time = Life.refreshTime(state);
  dialog('设置',`<button class="appearanceLink" data-do="appearance">
    <img src="assets/coast.png" alt=""><span><b>外观设置</b><small>系统背景、今日页横幅和抽卡卡背</small></span>${icon('arrow')}</button>
    <button class="refreshLink" data-do="refreshSettings">抽卡刷新<span>${time?'每天 '+time:'已关闭'}</span>${icon('arrow',16)}</button>
    <h3>数据管理</h3>
    <p>${state.cards.length} 张卡片 · ${state.records.length} 篇回忆 · ${state.records.reduce((n,r)=>n+r.photos.length,0)} 张照片</p>
    <p class="hint">${android?'内容保存在这台手机上。卸载应用、清除数据或换手机前':'内容只保存在当前浏览器中。清理网站数据或更换设备前'}，请先导出包含照片的备份，妥善保管。</p>
    <div class="actions">${btn('export','导出备份','green','download')}
    <label class="btn outline fileLabel">${icon('upload')}恢复备份<input id="import" type="file" accept=".json,application/json"></label></div>
    <button class="aboutLink" data-do="about"><img src="assets/sun.svg" alt="" width="27">关于拾日 <span>v1.0.0</span>${icon('arrow',16)}</button>`);
}
function about() {
  dialog('关于拾日',`
    <div class="aboutBanner"><img src="assets/sun.svg" width="50" alt=""><h3>拾日 · Shiri</h3><small>v1.0.0</small></div>
    <p>让工作日的自己，给休息日的自己准备一些惊喜。</p>
    <p class="hint">创意、交互机制与需求由 tianji22 提出。首个软件版本完成于 2026 年 12 月 12 日。代码、命名、Logo、插画、视觉设计及动画均有生成式 AI 参与。</p>
    <p class="hint">软件代码适用 <a href="https://polyformproject.org/licenses/noncommercial/1.0.0" target="_blank" rel="noopener noreferrer">PolyForm Noncommercial License 1.0.0</a>。文档和视觉素材的非商业授权见随附的 COPYRIGHT.md。</p>
    <p class="hint">Required Notice: Copyright (c) 2026 tianji22</p>
    <p class="quote">当你知道自己想做什么的时候，就关掉拾日，去生活吧。</p>
    ${btn('settings','返回设置','outline')}`,'about');
}
function confirmDialog(title,body,action,key,label) {
  dialog(title,`<p>${body}</p><div class="actions">${btn('close','取消','outline')}${btn(action,label,'red','',key)}</div>`);
}
async function goToday() {
  if(page!=='today') location.hash='today';
  window.scrollTo(0,0);
}
async function act(action,id) {
  switch (action) {
    case 'close': return closeDialog();
    case 'settings': return settings();
    case 'refreshSettings': return refreshSettings();
    case 'about': return about();
    case 'appearance': return appearance();
    case 'refreshImages': return refreshPickers(true);
    case 'new': return cardForm();
    case 'edit': return cardForm(cardBy(id));
    case 'card': return cardDialog(cardBy(id));
    case 'filter': filter=id; render(); return;
    case 'favorite': return update(s=>{const c=s.cards.find(c=>c.id===id);c.favorite=!c.favorite;});
    case 'ready': case 'paused': case 'out':
      return update(s=>{s.cards.find(c=>c.id===id).status=action;},'卡片已更新');
    case 'deleteCard': return confirmDialog('删除卡片？','已完成的体验记录和照片会保留。这张卡片将永久删除。','eraseCard',id,'确认删除');
    case 'eraseCard': return update(s=>{s.cards=s.cards.filter(c=>c.id!==id);},'卡片已删除');
    case 'draw':
      await update(s=>Life.begin(s,'draw'));
      return activeDialog();
    case 'pick':
      await update(s=>Life.begin(s,'pick',id),'活动已选好，玩得开心！');
      return goToday();
    case 'active': return activeDialog();
    case 'swap': case 'free': return choose(action==='swap');
    case 'confirm': return update(s=>{
      s.active.confirmed=true;
      delete s.active.refreshAt;
    },'玩得开心，回来再记下今天吧！');
    case 'cancelActivity':
      if(state.active.source==='draw') return;
      if(state.active.source==='swap') return;
      return update(s=>{s.active=null;},'已取消');
    case 'log': case 'finish': return recordForm(action);
    case 'editRecord': return recordForm('revise',recordBy(id));
    case 'record': return recordDialog(recordBy(id));
    case 'deleteRecord': return confirmDialog('删除这篇记录？','这次体验的感受和照片也会一并删除，无法撤销。','eraseRecord',id,'确认删除');
    case 'eraseRecord': return update(s=>{s.records=s.records.filter(r=>r.id!==id);},'记录已删除',new Map(),recordBy(id).photos);
    case 'removePhoto': attachments = attachments.filter(p=>p.key!==id); return renderAttachments();
    case 'export': {
      const json = await Life.backup(state);
      const name = '拾日备份-'+Life.localDay()+'.json';
      if (android) {
        const backup = window.Capacitor.Plugins.ShiriBackup;
        const {selected} = await backup.create({name});
        if (!selected) return;
        // Keep large photo backups out of Android activity state and send bounded messages.
        for (let start=0; start<json.length;) {
          let end = Math.min(start + 256 * 1024, json.length);
          if (/[\uD800-\uDBFF]/.test(json[end-1])) end--;
          await backup.write({text:json.slice(start,end), last:end===json.length});
          start = end;
        }
        return toast('备份已保存');
      }
      const blob = new Blob([json],{type:'application/json'});
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob); a.download = name;
      a.click();
      setTimeout(()=>URL.revokeObjectURL(a.href),30000);
      return;
    }
    case 'recover': {
      const {journal,images} = pending;
      journal.revision = state.revision;
      state = await Life.save(journal,images,[],true);
      closeDialog(); render(); toast('备份已恢复');
    }
  }
}

async function submitForm(form) {
  const mode = form.dataset.form, id = form.dataset.id;
  const f = Object.fromEntries(new FormData(form));
  if (mode==='refresh') {
    const time = f.enabled ? f.refreshTime : '';
    return update(s=>{
      if (time === Life.refreshTime(s)) return;
      s.refreshTime = time;
      Life.scheduleDraw(s);
    }, time ? '未确认的卡将在每天 '+time+' 放回卡池' : '已关闭抽卡刷新');
  }
  const title = f.title?.trim();
  if (form.elements.namedItem('title') && !title && !f.choice) return toast('请写下想做的事');
  if (mode==='card') {
    const additions = new Map();
    const cover = await readChoice(form,'art',cardBy(id)?.art,additions);
    if(!id && page==='pool') {filter='ready';query='';}
    return update(s=>{
      const fields = {title,message:f.message.trim(),date:f.date,art:cover};
      if (id) Object.assign(s.cards.find(c=>c.id===id),fields);
      else s.cards.unshift({...fields,id:Life.id(),status:'ready',favorite:false});
    },id?'卡片已更新':'新卡已放入卡池',additions);
  }
  if (mode==='appearance') {
    const theme={strength:Number(f.strength)}, additions=new Map();
    for (const name of ['wall','hero','back']) {
      theme[name]=await readChoice(form,name,state.theme?.[name],additions);
    }
    return update(s=>{s.theme=theme;},'外观已保存',additions);
  }
  if(mode==='free'||mode==='swap') {
    await update(s=>Life.begin(s,mode==='swap'?'swap':f.choice?'pick':'free',f.choice,title),'活动已选好，玩得开心！');
    return goToday();
  }
  const info = {done:f.done,cost:f.cost===''?null:Number(f.cost),note:f.note.trim(),photos:attachments.map(p=>p.key)};
  const additions = new Map(attachments.filter(p=>p.file).map(p=>[p.key,p.file]));
  const removals = id ? recordBy(id).photos.filter(key=>!info.photos.includes(key)):[];
  await update(s=>{
    if (mode==='revise') Object.assign(s.records.find(r=>r.id===id),info);
    else if (mode==='log') s.records.unshift({id:Life.id(),cardId:null,source:'free',original:'',date:f.done,message:'',confirmed:true,title,art:-1,...info});
    else Life.complete(s,info,f.status);
  },mode==='revise'?'记录已更新':'已存入生活图鉴',additions,removals);
}
async function guard(task) {
  if (busy || !state) return;
  busy=true;
  try { await task(); }
  catch(e) { handleError(e); }
  finally { busy=false; scheduleRefresh(); }
}
document.addEventListener('click',e=>{
  const el=e.target.closest('[data-do]');
  if (el) guard(()=>act(el.dataset.do,el.dataset.id));
});
modal.addEventListener('cancel',e=>{e.preventDefault();if(!busy) closeDialog();});
modal.addEventListener('click',e=>{
  if (e.target!==modal || busy) return;
  const b=modal.getBoundingClientRect();
  if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom) closeDialog();
});
modal.addEventListener('submit',e=>{
  e.preventDefault();
  guard(()=>submitForm(e.target));
});
main.addEventListener('input',e=>{
  if (e.target.id==='search') {query=e.target.value; results();}
});
modal.addEventListener('input',e=>{
  if(e.target.name==='strength') $('#strengthText').textContent=e.target.value+'%';
  if(e.target.name==='title' && modal.querySelector('[name="choice"]')) modal.querySelector('[name="choice"]').value='';
  if(e.target.name==='choice' && e.target.value) modal.querySelector('[name="title"]').value='';
});
modal.addEventListener('change',e=>guard(async ()=>{
  const input=e.target;
  if (input.name==='enabled') input.form.elements.refreshTime.disabled = !input.checked;
  if(!input.files?.length) return;
  const files=[...input.files];
  input.value='';
  if(input.dataset.imageFor) {
    await verifyImage(files[0]);
    const name=input.dataset.imageFor;
    const spot=modal.querySelector(`[data-local="${name}"]`);
    spot.innerHTML=imageOption(name,'local',files[0].name,'<div class="art"><img alt=""></div>',true);
    spot.querySelector('input').picture=files[0];
    spot.querySelector('input').checked=true;
    showBlob(spot.querySelector('img'),files[0]);
  } else if(input.id==='files') {
    if(attachments.length+files.length>9) return toast('每篇记录最多添加 9 张照片');
    if(files.some(f=>!/^image\/(jpeg|png|gif|webp)$/.test(f.type))) return toast('请选择 JPG、PNG、GIF 或 WebP 照片');
    for (const file of files) await verifyImage(file);
    attachments.push(...files.map(file=>({key:Life.id(),file})));
    renderAttachments();
  } else if(input.id==='import') {
    try {
      const restore=Life.unpack(await files[0].text());
      for (const [key,blob] of restore.images) {
        await verifyImage(blob);
        if(Life.isCustom(key) && await Life.artworkKey(blob)!==key) throw Error('图片校验失败');
      }
      const s=restore.journal;
      pending=restore;
      confirmDialog('恢复备份？',`备份包含 ${s.cards.length} 张卡片、${s.records.length} 篇回忆和 ${restore.images.size} 张图片（含自定义背景）。恢复会覆盖当前所有数据，建议先导出当前备份。`,'recover','','覆盖并恢复');
    } catch { toast('无法读取该备份，请检查文件是否完整'); }
  }
}));
async function verifyImage(file) {
  const img=new Image();
  img.src=URL.createObjectURL(file);
  try {await img.decode();}
  catch {throw Error('照片无法打开，请换一张试试');}
  finally {URL.revokeObjectURL(img.src);}
}
window.addEventListener('hashchange',()=>{
  if (!state) return;
  closeDialog(); query=''; filter='ready';render();window.scrollTo(0,0);
});
function scheduleRefresh() {
  clearTimeout(refreshTimer);
  const at = state?.active?.refreshAt;
  if (!at || state.active.source!=='draw' || state.active.confirmed || !Life.refreshTime(state)) return;
  // Let the user finish editing a form. Closing it rechecks the deadline.
  if (modal.open && !modal.classList.contains('reveal')) return;
  refreshTimer = setTimeout(syncJournal, Math.min(86400000, Math.max(0,at-Date.now())));
}
async function syncJournal() {
  if (!state || busy || (modal.open && !modal.classList.contains('reveal'))) return;
  const previous = state;
  try {
    const latest = await Life.load();
    if (busy || state !== previous || (modal.open && !modal.classList.contains('reveal'))) return;
    const changed = latest.revision !== state.revision;
    if (changed && modal.open) closeDialog();
    state = latest;
    if (changed || page==='today') render();
    else scheduleRefresh();
  } catch (error) { handleError(error); }
}
window.addEventListener('focus',syncJournal);
document.addEventListener('visibilitychange',()=>{
  if (!document.hidden) syncJournal();
});
Life.open().then(data=>{state=data; render();}).catch(err=>{
  console.error(err);
  main.innerHTML='<p class="notice">无法打开本地数据库。请使用支持 IndexedDB 的浏览器，允许网站存储后刷新页面。</p>';
});
