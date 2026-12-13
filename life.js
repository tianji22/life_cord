'use strict';

const Life = (() => {
  // IDs are stored in cards, activities and backups. Append new covers in sheet order.
  const covers = [
    '咖啡','薄荷','料理','摄影','模型','画框','购物','出行',
    '探店','运动','游戏','社交','技能','阅读','露营','音乐'
  ];
  const templates = [
    ['去一家陌生的咖啡馆', '今天下班路过一家很漂亮的咖啡馆，周末坐在窗边喝杯咖啡应该挺舒服的。'],
    ['种一盆薄荷', '想在窗台上添一点绿色，等它长大了，摘两片叶子泡柠檬水。'],
    ['尝试做一道新菜', '收藏夹里的菜谱攒了好多，挑一道没做过的，给自己做顿好吃的吧。'],
    ['出门来一次主题摄影', '带着相机去散步，试着只拍一种颜色，看看能发现多少平时忽略的小细节。'],
    ['拼装一个飞机模型', '把零件摊在桌上，放张喜欢的专辑，慢慢把小飞机拼起来。'],
    ['给芬里尔的镭射封绘装裱', '给这张喜欢的封绘找个合适的画框，挂在每天都能看到的地方。'],
    ['逛一家没去过的超市', '沿着陌生的货架慢慢走，挑一样没吃过的小零食带回家。'],
    ['随机选一站地铁下车探索', '坐上地铁，随意挑一站下车。出站后跟着直觉走一走。']
  ];
  const id = () => crypto.randomUUID();
  const localDay = (d = new Date()) => [d.getFullYear(), String(d.getMonth()+1).padStart(2,'0'), String(d.getDate()).padStart(2,'0')].join('-');
  function initial() {
    return {
      revision: 0, active: null, records: [],
      cards: templates.map(([title, message], art) => ({
        id: id(), title, message, art, date: localDay(), status:'ready', favorite:false
      }))
    };
  }
  const ready = s => s.cards.filter(c => c.status === 'ready' && c.id !== s.active?.cardId);
  const refreshTime = s => s.refreshTime ?? '06:00';
  function scheduleDraw(s, now = new Date()) {
    const a = s.active;
    if (a?.source !== 'draw' || a.confirmed) return;
    const time = refreshTime(s);
    if (!time) {
      delete a.refreshAt;
      return;
    }
    const [hour, minute] = time.split(':').map(Number);
    const next = new Date(now);
    next.setHours(hour, minute, 0, 0);
    if (next <= now) {
      next.setDate(next.getDate() + 1);
      next.setHours(hour, minute, 0, 0);
    }
    a.refreshAt = next.getTime();
  }
  function refreshDraw(s, now = new Date()) {
    const a = s.active;
    if (a?.source !== 'draw' || a.confirmed || !refreshTime(s)) return false;
    if (a.refreshAt === undefined) {
      // Older journals only stored the card's creation date, not when it was drawn.
      scheduleDraw(s, now);
    } else if (a.refreshAt <= now.getTime()) {
      s.active = null;
    } else {
      return false;
    }
    return true;
  }
  function begin(s, source, cardId, title) {
    const prior = s.active;
    if (source === 'swap' ? !prior || prior.source !== 'draw' : prior) throw Error('请先完成当前活动');
    const available = ready(s);
    if (source === 'draw') cardId = available[Math.floor(Math.random()*available.length)]?.id;
    const c = available.find(c => c.id === cardId);
    if (!c && (!title || cardId)) throw Error('请选择一张可用的卡片或填写活动');
    if (prior && prior.title === (c?.title || title)) throw Error('请写一件不同的事');
    s.active = {
      source, cardId: c?.id || null, title: c?.title || title, art: c?.art ?? -1,
      message: c?.message || '', date: c?.date || localDay(), original: prior?.title || '',
      confirmed: source !== 'draw'
    };
    scheduleDraw(s);
  }
  // A record keeps its own copy of the original idea, even if its card changes later.
  function complete(s, details, status) {
    if (!s.active) throw Error('请先选择活动');
    const c = s.cards.find(card => card.id === s.active.cardId);
    if (c) c.status = status;
    s.records.unshift({...s.active, ...details, id: id()});
    s.active = null;
  }

  function check(value) {
    if (!value) throw Error('数据格式不正确或备份不完整');
  }
  const isCustom = value => typeof value === 'string' && /^art-[a-f0-9]{64}$/.test(value);
  async function artworkKey(blob) {
    const hash = await crypto.subtle.digest('SHA-256',await blob.arrayBuffer());
    return 'art-'+Array.from(new Uint8Array(hash),v=>v.toString(16).padStart(2,'0')).join('');
  }
  function artworkKeys(s) {
    const {wall,hero,back} = s.theme || {};
    return new Set([wall,hero,back,s.active?.art,...s.cards.map(c=>c.art),...s.records.map(r=>r.art)].filter(isCustom));
  }
  function validate(s) {
    const string = (v, max=1000) => typeof v === 'string' && v.length <= max;
    const validId = v => typeof v === 'string' && /^[a-zA-Z0-9-]{1,64}$/.test(v);
    const date = v => string(v,10) && /^\d{4}-\d\d-\d\d$/.test(v) &&
      Number.isFinite(Date.parse(v)) && new Date(v).toISOString().slice(0,10) === v;
    check(s && Array.isArray(s.cards) && Array.isArray(s.records));
    if (s.refreshTime !== undefined) {
      check(s.refreshTime === '' || (string(s.refreshTime,5) && /^([01]\d|2[0-3]):[0-5]\d$/.test(s.refreshTime)));
    }
    if (s.theme !== undefined) {
      check(s.theme && ['wall','hero','back'].every(k=>s.theme[k]===null || isCustom(s.theme[k])));
      check(Number.isInteger(s.theme.strength) && s.theme.strength>=0 && s.theme.strength<=100);
    }
    const ids = new Set();
    function base(c) {
      check(c && string(c.title,80) && c.title.trim() && string(c.message) && date(c.date));
      check(isCustom(c.art) || (Number.isInteger(c.art) && c.art >= -1 && c.art < covers.length));
    }
    function unique(key) {
      check(validId(key) && !ids.has(key));
      ids.add(key);
    }
    function activity(a) {
      base(a);
      check((a.cardId === null || validId(a.cardId)) && string(a.original,80) &&
        ['draw','swap','pick','free'].includes(a.source) && typeof a.confirmed === 'boolean');
    }
    for (const c of s.cards) {
      base(c); unique(c.id);
      check(['ready','paused','out'].includes(c.status) && typeof c.favorite === 'boolean');
    }
    if (s.active !== null) {
      activity(s.active);
      const at = s.active.refreshAt;
      if (at !== undefined) check(Number.isSafeInteger(at) && at > 0 && at <= 8640000000000000);
      check(s.active.cardId === null || s.cards.some(c => c.id === s.active.cardId && c.status === 'ready'));
      check(s.active.source !== 'draw' || s.active.cardId);
    }
    const photos = [];
    for (const r of s.records) {
      activity(r); unique(r.id);
      check(date(r.done) && string(r.note,5000) && (r.cost === null || (Number.isFinite(r.cost) && r.cost >= 0)));
      check(Array.isArray(r.photos) && r.photos.length <= 9);
      for (const key of r.photos) { unique(key); photos.push(key); }
    }
    return [...photos,...artworkKeys(s)];
  }

  let db;
  async function open() {
    db = await new Promise((resolve,reject) => {
      const req = indexedDB.open('shiri-journal',1);
      req.onupgradeneeded = () => {
        req.result.createObjectStore('journal').put(initial(),'state');
        req.result.createObjectStore('photos');
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
    return load();
  }
  function get(store, key) {
    return new Promise((resolve,reject) => {
      const req = db.transaction(store).objectStore(store).get(key);
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
  }
  // Read and return an expired draw in one transaction, even if two windows resume together.
  function load() {
    return new Promise((resolve,reject) => {
      const tx = db.transaction('journal','readwrite');
      const journal = tx.objectStore('journal');
      const request = journal.get('state');
      tx.oncomplete = () => resolve(request.result);
      tx.onabort = () => reject(tx.error || Error('读取卡池失败'));
      request.onsuccess = () => {
        const s = request.result;
        if (refreshDraw(s)) {
          s.revision++;
          journal.put(s,'state');
        }
      };
    });
  }
  const photo = key => get('photos',key);
  // Compare revisions inside the same transaction that writes the photos and journal.
  async function save(next, additions=new Map(), removals=[], replace=false) {
    if (replace) refreshDraw(next);
    const expected = validate(next);
    await new Promise((resolve,reject) => {
      const tx = db.transaction(['journal','photos'],'readwrite');
      const journal = tx.objectStore('journal'), photos = tx.objectStore('photos');
      const req = journal.get('state');
      let failure;
      tx.oncomplete = () => resolve();
      tx.onabort = () => reject(failure || tx.error || Error('保存失败'));
      req.onsuccess = () => {
        try {
          if (req.result.revision !== next.revision) throw Error('其他页面已更新数据，请刷新后再试');
          const previous = artworkKeys(req.result);
          for (const key of artworkKeys(next)) check(additions.has(key) || (!replace && previous.has(key)));
          if (replace) photos.clear();
          else for (const key of previous) if (!expected.includes(key)) photos.delete(key);
          for (const key of removals) photos.delete(key);
          for (const [key, blob] of additions) {
            check(blob && expected.includes(key));
            photos.put(blob,key);
          }
          next.revision++;
          journal.put(next,'state');
        } catch (err) { failure = err; tx.abort(); }
      };
    });
    return next;
  }
  const asDataURL = file => new Promise((resolve,reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(Error('无法读取照片'));
    reader.readAsDataURL(file);
  });
  async function backup(s) {
    const images = {};
    for (const key of validate(s)) {
      const blob = await photo(key);
      check(blob);
      images[key] = await asDataURL(blob);
    }
    return JSON.stringify({format:'shiri-1',journal:s,images});
  }
  function unpack(json) {
    const data = JSON.parse(json);
    check(data?.format === 'shiri-1' && data.images);
    const images = new Map();
    for (const key of validate(data.journal)) {
      const encoded = data.images[key];
      check(typeof encoded === 'string' && /^data:image\/(png|jpeg|webp|gif);base64,/.test(encoded));
      const [head,body] = encoded.split(',');
      const bytes = Uint8Array.from(atob(body), v => v.charCodeAt(0));
      check(bytes.length > 0);
      images.set(key,new Blob([bytes],{type:head.slice(5,-7)}));
    }
    return {journal:data.journal, images};
  }
  return {id,localDay,templates,covers,isCustom,artworkKey,initial,ready,refreshTime,scheduleDraw,begin,complete,open,load,photo,save,backup,unpack,asDataURL};
})();
if (typeof module !== 'undefined') module.exports = Life;
