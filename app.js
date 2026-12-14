(() => {
'use strict';
const data = JSON.parse(document.getElementById('study-data').textContent);
const {qs,classes,ask,refs,vocab}=data;
const index = list => Object.fromEntries(list.map(x=>[x.id,x]));
const latest=index(qs), C=index(classes), W=index(vocab);
const archived=index(qs.map(q=>{
 const patch=data.old?.[q.id];
 return patch?{...q,...patch,ops:q.ops.map((op,i)=>patch.ops[i]||op)}:q;
}));
const edition=data.edition||1;
let Q=latest;
const byChapter=Object.fromEntries(classes.map(c=>[c.id,qs.filter(q=>q.section===c.id)]));
const $=(s,e=document)=>e.querySelector(s);
const shell=$('#shell'), sheet=$('#sheet'), file=$('#import-file');
const enc=t=>String(t??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const norm=s=>String(s||'').toLowerCase().trim().replace(/\s+/g,' ');
const has=(obj,k)=>Object.prototype.hasOwnProperty.call(obj,k);
const correctOf=q=>q.ops.map((o,i)=>o[3]?i:-1).filter(i=>i>=0);
const isMulti=q=>correctOf(q).length>1;
const makeID=()=>Math.random().toString(36).slice(2,10)+Date.now().toString(36);
const fmtDate=(t,full=false)=>new Date(t).toLocaleString('zh-CN',{...(full?{year:'numeric'}:{}),month:'numeric',day:'numeric',hour:'2-digit',minute:'2-digit',hour12:false});
const pct=(a,b)=>b?Math.round(a*100/b):0;
const letters='ABCDE';
const tags=['词不认识','句子没读懂','临床判断错误','计算错误'];
const types={A:'考纲专项',S:'系统情境',C:'连续病例',D:'护理计算'};
const partName=(q,i)=>+i<q.sentences.length?(q.sentences.length===1?'题干':'题干第 '+(Number(i)+1)+' 句'):+i===q.sentences.length?'设问':'选项 '+letters[+i-q.sentences.length-1];
const m = {
 home:'M3 10 12 3l9 7v10a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1z',
 bank:'M12 6C9 3 5 3 2 4v15c3-1 7-1 10 2 3-3 7-3 10-2V4c-3-1-7-1-10 2v15M5 8h3M5 12h3m8-4h3m-3 4h3',
 en:'M7 5h12a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2M16 2H5a3 3 0 0 0-3 3v11m7 1 3.5-9h1l3.5 9m-7-3h6',
 errors:'M19 6a9 9 0 1 1-10-2.5M5 3v5h5m-5 0 3.1-3.1M12 8v5m0 3v.2',
 create:'M13 5H5a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8M17 3l4 4m-13 9 1-4L18 3q1-1 2 0l1 1q1 1 0 2l-9 9-4 1Z',
 settings:'M3 6h3m4 0h11M3 12h11m4 0h3M3 18h5m4 0h9M6 6a2 2 0 1 0 4 0 2 2 0 1 0-4 0m8 6a2 2 0 1 0 4 0 2 2 0 1 0-4 0m-6 6a2 2 0 1 0 4 0 2 2 0 1 0-4 0',
 info:'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0ZM12 11v5m0-9v.3',
 go:'m9 6 6 6-6 6', arrow:'M4 12h16m-6-6 6 6-6 6', back:'m14 5-7 7 7 7', down:'m6 9 6 6 6-6',
 close:'m6 6 12 12M6 18 18 6', check:'m4 12 5 5 11-11',plus:'M12 5v14M5 12h14',
 star:'M12 3l2.8 5.9 6.5.9-4.7 4.6 1.2 6.4-5.8-3.1-5.8 3.1 1.2-6.4-4.7-4.6 6.5-.9z',
 bookmark:'M6 3h12v18l-6-4-6 4z', clock:'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0ZM12 7v5l3 2',
 help:'M12 17v.2m-3-8a3 3 0 1 1 5 2c-1.5 1-2 1.4-2 2.8m-8 7 1.2-4a9 9 0 1 1 3 3z',
 search:'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0Zm-2 5 6 6',
 lock:'M6 10h12q2 0 2 2v7q0 2-2 2H6q-2 0-2-2v-7q0-2 2-2ZM8 10V7a4 4 0 1 1 8 0v3m-4 4v3',
 up:'M5 16v4h14v-4M12 15V3M7 8l5-5 5 5',save:'M5 16v4h14v-4M12 3v12m-5-5 5 5 5-5',
 eye:'M2 12Q12-4 22 12 12 28 2 12Zm13 0a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
 link:'M14 4h6v6m0-6-9 9m-1-8H6q-2 0-2 2v11q0 2 2 2h11q2 0 2-2v-4',
 grid:'M4 4h6v6H4zm10 0h6v6h-6zM4 14h6v6H4zm10 0h6v6h-6z',
 heart:'M12 20 4 12C-2 5 7 0 12 7c5-7 14-2 8 5zM4 12h4l2-3 3 6 2-3h5',
 shuffle:'M3 6h3c5 0 6 12 12 12h3m-3-3 3 3-3 3M3 18h3c2 0 3-2 4-4m4-5c1-2 2-3 4-3h3m-3-3 3 3-3 3',
 mark:'M4 10V5a1 1 0 0 1 1-1h14a1 1 0 0 1 1 1v5m-4 6-4 4-4-4m4-7v11',
 chat:'M4 5q0-2 2-2h12q2 0 2 2v10q0 2-2 2h-7l-6 4v-4H4Zm4 3h8m-8 4h4',
 history:'M3 4v5h5M4 8a9 9 0 1 1-1 6m9-7v5l3 2',
 calc:'M6 2h12q2 0 2 2v16q0 2-2 2H6q-2 0-2-2V4q0-2 2-2Zm2 4h8v3H8zm0 7h1m3 0h1m3 0v5m-8-1h1m3 0h1',
 sound:'M3 9h4l5-4v14l-5-4H3zM16 9q3 3 0 6m3-9q6 6 0 12',
 tag:'M4 4h8l9 9-8 8-9-9zM8 8h.2',
 list:'M4 6h1m3 0h12M4 12h1m3 0h12M4 18h1m3 0h12',
 trash:'M3 6h18M9 6V3h6v3M5 6l1 15h12l1-15M10 10v7m4-7v7',
 spark:'M11 3q0 8-8 9 8 1 8 9 1-8 9-9-8-1-9-9Zm8-1v5m-2.5-2.5h5'
};
const ic=(k,n=20,f=false)=>`<svg width="${n}" height="${n}" viewBox="0 0 24 24" fill="${f?'currentColor':'none'}" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="${m[k]||m.info}"/></svg>`;
const btn=(label,act,cls='',val='',attrs='')=>`<button type="button" class="${cls}" data-do="${act}" data-v="${enc(val)}" ${attrs}>${label}</button>`;
const ib=(k,label,act,val='',extra='')=>btn(ic(k,21),act,'icon '+extra,val,`aria-label="${enc(label)}" title="${enc(label)}"`);
const link=(name,url)=>`<a class="ref" rel="noopener noreferrer" href="${enc(url)}" target="_blank"><span>${enc(name)}</span>${ic('link',17)}</a>`;
const exlink=(name,url)=>`<a class="textlink" target="_blank" rel="noopener noreferrer" href="${url}">${name} ${ic('link',13)}</a>`;
const sourceHome='https://www.nclex.com/test-plans.page';
const libUrl='https://med.libretexts.org/Bookshelves/Medicine/Medical_Terminology_2e_(OpenRN)';
const pressUrl='https://wtcs.pressbooks.pub/medterm/';
const ccUrl='https://creativecommons.org/licenses/by/4.0/';
const isFile=location.protocol==='file:';
const key='nclex.practice.zh.v1';
const init=()=>({version:1,history:[],cards:[],stars:{},ratings:{},marks:{},run:null,paused:[],lastPage:'home',bankTab:'A',resultTab:'todo',textScale:1,draft:null,cardRun:null,fieldMode:true,wordMode:'all',cat:'',itemRev:0});
let s=init(), stored=true, cached=false, noteTimer, importCandidate=null;
let search='', errorFilter='', help=null, sheetState='', editCard=null,unmasked=new Set(),reviewAttempt=null,limitWords=24,cardSource=null;
function restored(raw){
 const v=JSON.parse(raw);
 if(!v||v.version!==1||!Array.isArray(v.history)||!Array.isArray(v.cards))throw new Error('无效的练习簿备份');
 return {...init(),...v};
}
try{const v=localStorage.getItem(key);if(v)s=restored(v)}catch(e){stored=false}
let view='home',dataChanged=false,previousList='errors',listScroll=0;
const attemptsFor=(id)=>s.history.filter(a=>a.q===id);
let last={},first={},done=0,due=[],accuracy=0;
function measure(){
 last={};first={}; for(const a of s.history){if(!Q[a.q])continue;last[a.q]=a;first[a.q]??=a}
 done=Object.keys(last).length;
 due=Object.values(last).filter(a=>!a.ok).sort((a,b)=>a.date-b.date).map(a=>a.q);
 accuracy=pct(Object.values(first).filter(a=>a.ok).length,done);
}
measure();
function toast(t){
 const box=sheet.open?$('.modalnotice',sheet):$('#notice');document.querySelectorAll('#notice,.modalnotice').forEach(n=>n.classList.remove('shown'));box.textContent=t;box.classList.add('shown');clearTimeout(noteTimer);
 noteTimer=setTimeout(()=>box.classList.remove('shown'),2600);
}
function save(){
 if(dataChanged){toast('其他窗口已有更新，请先刷新此页。');return false}
 try{if(!stored)throw 0;s.itemRev++;localStorage.setItem(key,JSON.stringify(s));return true}
 catch(e){stored=false;const bar=$('#storage-note');if(bar)bar.hidden=false;return false}
}
window.addEventListener('storage',ev=>{if(ev.key===key && ev.newValue){
 try{const v=restored(ev.newValue);if(v.itemRev!==s.itemRev){dataChanged=true;const b=$('#updated-note');if(b)b.hidden=false;}}catch{}
}});
function openSheet(title,content,kind='generic',keep=false){
 const prev=keep?sheet.querySelector('.sheetbody')?.scrollTop||0:0;
 sheetState=kind;
 sheet.innerHTML=`<div class="sheetbar"><h2 id="sheet-title">${title}</h2>${ib('close','关闭窗口','close')}</div><div class="sheetbody">${content}</div><div class="modalnotice" role="status" aria-live="polite"></div>`;
 if(!sheet.open){sheet.showModal();$('#sheet-title').setAttribute('tabindex','-1');$('#sheet-title').focus({preventScroll:true})}
 document.body.classList.add('modal');
 $('.sheetbody',sheet).scrollTop=prev;
}
function closeSheet(){peek=null;stagedCatalog=null;if(sheet.open)sheet.close();sheet.replaceChildren();document.body.classList.remove('modal');sheetState='';help=null;cardSource=null;editCard=null;}
sheet.addEventListener('cancel',e=>{e.preventDefault();closeSheet()});
sheet.addEventListener('click',e=>{if(e.target===sheet){const r=sheet.getBoundingClientRect();if(e.clientY<r.top||e.clientX<r.left||e.clientX>r.right||e.clientY>r.bottom)closeSheet()}});
const navs=[['home','首页'],['bank','题库'],['en','英语'],['errors','错题'],['create','制卡']];
function nav(mobile=false){
 const active=view==='words'?'en':view==='history'?'errors':view==='study'?'home':view;
 return `<nav aria-label="${mobile?'底部导航':'主导航'}" class="${mobile?'mobile-nav':'topnav'}">${navs.map(([k,l])=>btn(`${mobile?ic(k,21):''}<span>${l}</span>${k==='errors'&&due.length?'<i class="dot"></i>':''}`,'go',active===k?'active':'',k,active===k?'aria-current="page"':'')).join('')}</nav>`;
}
const head=()=>`<header class="top"><div class="wrap headrow">${btn('<img src="'+logo+'" alt=""/><span>NCLEX <b>练习簿</b></span>','go','brand','home','aria-label="NCLEX 练习簿首页"')}${nav()}<div class="headtools">${ib('info','考纲与来源','sources')}${ib('settings','设置与备份','settings')}</div></div></header>`;
const logo='./logo.svg',art='./cover.svg';
const bar=(n,d,cl='')=>`<div class="track ${cl}" role="progressbar" aria-label="进度" aria-valuemin="0" aria-valuemax="${d}" aria-valuenow="${n}"><i style="width:${d?n/d*100:0}%"></i></div>`;
const prog=sec=>byChapter[sec].filter(q=>!!last[q.id]).length;
const sub=(title,tail='')=>`<div class="split section-line"><h2>${title}</h2>${tail}</div>`;
const title=(t,p='',action='')=>`<div class="split page-title"><div><h1>${t}</h1>${p?`<p>${p}</p>`:''}</div>${action}</div>`;
const empty=(k,name,note,act='')=>`<div class="panel empty"><span class="badge-icon">${ic(k,28)}</span><h3>${name}</h3><p>${note}</p>${act}</div>`;
const chosen=(b)=>b?' aria-pressed="true"':' aria-pressed="false"';
function statusText(){
 return dataChanged?'其他窗口有新记录，请刷新':stored?'仅存当前浏览器 · 未跨设备同步':'当前浏览器保存失败，请导出备份';
}
const footer=()=>`<footer>${btn(ic('lock',14)+enc(statusText()),'settings','quiet')}<span>${btn('原创题库 · 考纲与来源','sources','quiet')}</span></footer>`;
const tabs=(arr,key,act,cls='tabs')=>`<div class="${cls}">${arr.map(([id,name])=>btn(enc(name),act,key===id?'on':'',id,chosen(key===id))).join('')}</div>`;
const homeBtn=(icon,txt,desc,k)=>btn(`<span class="badge-icon">${ic(icon,24)}</span><span class="moduletext"><b>${txt}</b><small>${desc}</small></span>${ic('go',17)}`,'go','module color-'+k,k);
function resumeInfo(r){return `${enc(r.name)} · 第 ${r.pos+1} / ${r.ids.length} 题`}
function overview(){
 return `<div class="metrics"><div><b>${done}<small> / 284</small></b><span>独立题进度</span></div>${btn(`<b>${due.length}</b><span>待复习 ${ic('go',13)}</span>`,'go','metric-btn','errors')}<div><b>${done?accuracy+'<small>%</small>':'—'}</b><span>首答正确率</span></div></div>`;
}
// Each lesson reuses the permanent question IDs. The schedule has no calendar locks.
const lessons=data.lessons||[];
const unitNames=['读题与护理安全','循环、呼吸与用药','系统评估与变化','母婴、沟通与综合'];
const lessonOfID=new Map(lessons.flatMap((lesson,i)=>lesson.ids.map(id=>[id,i])));
const lessonOfRun=r=>r?.kind==='lesson'?lessonOfID.get(r.ids[0]):-1;
let chosenLesson=-1;
function courseState(){
 const attempts=lessons.map(()=>new Map());
 for(const a of s.history){
  if(a.mode!=='lesson')continue;
  const i=lessonOfID.get(a.q);
  if(i!==undefined&&!attempts[i].has(a.q))attempts[i].set(a.q,a);
 }
 const pending=lessons.map(()=>-1);
 [s.run,...s.paused].forEach((r,k)=>{
  const i=lessonOfRun(r);
  if(i>=0&&r.results.length<r.ids.length&&pending[i]<0)pending[i]=k;
 });
 return lessons.map((l,i)=>{
  const answered=l.ids.map(id=>attempts[i].get(id)).filter(Boolean);
  const todo=l.ids.filter(id=>!attempts[i].has(id));
  const misses=answered.filter(a=>!a.ok&&due.includes(a.q)).map(a=>a.q);
  return {i,l,answered,todo,misses,resume:pending[i],complete:!todo.length};
 });
}
function nextLesson(rows=courseState()){
 const active=lessonOfRun(s.run);
 if(active>=0&&!rows[active].complete)return active;
 return rows.find(r=>r.resume>=0)?.i??rows.find(r=>!r.complete)?.i??(rows.length-1);
}
function lessonCard(){
 if(!lessons.length)return '';
 const rows=courseState(),i=nextLesson(rows),n=rows.filter(r=>r.complete).length;
 const label=n===rows.length?'回顾各课记录':'第 '+(i+1)+' 课　'+lessons[i].title;
 return btn(`<span class="study-icon">${ic('clock',21)}</span><span class="study-title"><b>60 分钟学习计划</b><small>${enc(label)}</small></span><span class="study-n">${n} / ${lessons.length}</span>${ic('go',18)}`,'study','study-link panel');
}
function chooseLesson(v){
 const i=v===''?-1:Number(v);
 chosenLesson=lessons[i]?i:nextLesson();s.lessonView=chosenLesson;
 if(view!=='study')go('study');
 else{save();render()}
}
function openLessons(){
 const rows=courseState();
 openSheet('选择课程',unitNames.map((title,g)=>{
  const list=rows.slice(7*g,7*g+7);
  const n=list.filter(o=>o.complete).length;
  return `<div class="lesson-chapter"><div class="split"><h3>${g+1}　${title}</h3><small>${n} / 7</small></div>
  ${list.map(({i,l,answered,complete})=>btn(
    `<span>${String(i+1).padStart(2,'0')}</span><b>${enc(l.title)}</b><small>${complete?ic('check',16)+' 完成':answered.length?answered.length+' / 6':'未做'}</small>${ic('go',16)}`,
    'lessonPick','lesson-row'+(i===chosenLesson?' selected':''),i)).join('')}</div>`
 }).join(''),'lessons');
 const sel=$('.lesson-row.selected',sheet);
 if(sel)sel.scrollIntoView({block:'center'});
}
function lessonReport(row){
 const {i,l,answered:aa,misses}=row;
 const independent=aa.filter(a=>!a.reads.length);
 const displayed=aa.filter(a=>a.reads.length);
 const prior=aa.filter(a=>a.trial);
 const changed=prior.filter(a=>!trialRight(a.trial,Q[a.q])&&a.ok);
 const repeated=aa.filter(a=>first[a.q]?.id!==a.id);
 const counts=tags.map((t,i)=>aa.filter(a=>a.tags.includes(i)).length);
 const score=list=>list.filter(a=>a.ok).length+'/'+list.length;
 const flagged=collectLines(aa).filter(line=>line.kind!=='看过设问').map(line=>line.label);
 const parts=[
 'NCLEX 第 '+(i+1)+' 课　'+l.title,
 '本课首次提交答对 '+score(aa)+'，其中以前做过 '+repeated.length+' 题。',
 (independent.length?'独立答对 '+score(independent):'每题均求助')+'，'+(displayed.length?'用过读题辅助后答对 '+score(displayed):'未使用读题辅助')+'。',
 '先试选再求助 '+prior.length+' 题，求助后改对 '+changed.length+' 题。',
 '自标原因　'+tags.map((t,j)=>t+' '+counts[j]).join('，')+'。',
 '本课首轮错题　'+(aa.filter(a=>!a.ok).map(a=>a.q).join('、')||'无')+'。目前仍需复习　'+(misses.join('、')||'无')+'。'
 ];
 if(flagged.length)parts.push('查词、标记或制卡的位置　'+flagged.join('，')+'。');
 return parts.join('\n');
}
function reportWindow(i){
 const row=courseState()[i];if(!row?.answered.length)return;
 openSheet('学习小结',`<label class="field">本课统计、题号与读题位置<textarea id="report-text" readonly rows="9">${enc(lessonReport(row))}</textarea></label>
 <p class="fine">复制后可发给学习伙伴或老师。不会自动发送，不包含你写的词卡和笔记。</p>
 <div class="rowactions">${btn('关闭','close','soft')}${btn('复制小结','copyStudy','primary')}</div>`,'report');
}
async function copyText(selector,message){
 const t=$(selector,sheet);if(!t)return;
 try{await navigator.clipboard.writeText(t.value);toast(message)}
 catch{t.focus();t.select();t.setSelectionRange(0,t.value.length);toast('已全选，请使用系统的复制功能')}
}
function studyReading(i,pos=0,revealed=false){
 const lesson=lessons[i],id=lesson?.cards[pos],w=W[id];if(!w)return;
 openSheet('读题热身',`<div class="split"><span class="pill">第 ${i+1} 课</span><small>${pos+1} / ${lesson.cards.length}</small></div>
 <div class="study-term"><div class="split"><h3 lang="en">${enc(w.en)}</h3><div class="tools">${soundBtn(w)}</div></div>
 <p class="eng" lang="en">${highlight(w.ex,w.en)}</p>
 ${revealed?`<p class="peek-meaning">${enc(w.zh)}</p>`:'<p class="fine">先试着用中文说出这个词在句中的意思。</p>'}</div>
 <div class="rowactions">${btn('返回课程','close','soft')}${revealed?pos===lesson.cards.length-1?btn('完成热身','close','primary'):btn('下一张 '+ic('arrow',16),'lessonTerm','primary',i+':'+(pos+1)):btn(ic('eye',18)+' 看词义','lessonTerm','primary',i+':'+pos+':1')}</div>`,'lessonTerm');
}
function lessonSession(i){
 const row=courseState()[i];if(!row)return;
 chosenLesson=i;
 if(row.resume>=0)return resume(row.resume);
 if(!row.todo.length)return chooseLesson(i);
 const ids=row.todo;
 startRun(ids,'第 '+(i+1)+' 课 · '+row.l.title,'lesson',Q[ids[0]].time?Q[ids[0]].section:'');
}
function lessonFeedback(row,short=false){
 const {i,answered,misses,complete,l}=row;
 if(!answered.length)return '';
 const grade=answered.filter(a=>a.ok).length;
 const independent=answered.filter(a=>a.reads.length===0), changed=answered.filter(a=>a.trial&&!trialRight(a.trial,Q[a.q])&&a.ok);
 const marked=answered.filter(a=>a.tags.length>0);
 const lines=collectLines(answered);
 const changes=answered.filter(a=>a.trial);
 const plain=independent.length?independent.filter(a=>a.ok).length+'/'+independent.length:'—';
 const tagged=tags.map((t,k)=>[t,answered.filter(a=>a.tags.includes(k)).length]).filter(t=>t[1]);
 return `<section class="panel study-review">
 <div class="split"><h2>${complete?'本课复盘':'已做部分'}</h2>${btn(ic('chat',16)+' 复制小结','lessonReport','textlink',i)}</div>
 <div class="lesson-stats"><div><b>${grade}/${answered.length}</b>课内首答正确</div><div><b>${plain}</b>未求助答对</div><div><b>${changes.length?changed.length+'/'+changes.length:'—'}</b>求助后改对</div></div>
 <p class="fine">“求助后改对”只比较先试选再求助的题。查词前没选答案的不计入这项。重复练习不改写课内首答。</p>
 <p class="fine">${marked.length?'自标原因<span class="reason-counts">'+tagged.map(([tag,n])=>'<span>'+tag+' '+n+'</span>').join('')+'</span>':'答完可在解析里标记自己卡在词、句子、判断还是计算。'}</p>
 ${complete?`<div class="lesson-check"><b>用自己的话说一遍</b><p>${enc(l.reflect)}</p></div>`:''}
 ${lines.length?btn(ic('bookmark',17)+' 复习本课原句 · '+lines.length+' 句','lessonLines','soft full',i):''}
 ${complete?catalogCard(i):''}
 ${misses.length?btn('重做本课错题 · '+misses.length+' 题','lessonRetry','soft full',i):''}
 ${short?'':`<details class="study-history"><summary>回看作答和解析 ${ic('down',16)}</summary>${answered.map(a=>historyRow(a,true)).join('')}</details>`}
 </section>`;
}
// Answers are counted once per permanent question ID within the plan.
// A replay never changes the first attempt. Self-reported reasons can overlap.
function phaseProgress(rows){
 if(!rows.some(row=>row.answered.length))return '';
 const stats=unitNames.map((name,n)=>{
  const entries=rows.slice(n*7,n*7+7).flatMap(row=>row.answered);
  const fresh=entries.filter(a=>first[a.q]?.id===a.id);
  const unassisted=fresh.filter(a=>!a.reads.length);
  const initial=fresh.filter(a=>a.trial);
  const recovered=initial.filter(a=>!trialRight(a.trial,latest[a.q])&&a.ok);
  const ratio=(score,total)=>total?score+'/'+total:'—';
  return {name,entries,fresh,plain:ratio(unassisted.filter(a=>a.ok).length,unassisted.length),changed:ratio(recovered.length,initial.length)};
 });
 const all=stats.flatMap(x=>x.entries);
 const fresh=stats.flatMap(x=>x.fresh);
 const tagged=tags.map((text,i)=>({text,i,n:all.filter(a=>a.tags.includes(i)).length}));
 const topics=tagged.filter(x=>x.n).sort((a,b)=>b.n-a.n);
 const max=topics[0]?.n;
 const focus=topics.filter(x=>x.n===max);
 const lines=collectLines(all);
 const review=all.filter(a=>due.includes(a.q)).map(a=>a.q);
 const doNext=['从查过的词里选两个，遮住释义，在原句中说出意思。','先只读英文设问，圈出动词、否定词和时间，再对照拆句。','挑一道错题，说出支持目标选项的线索，再逐个排除其他选项。','写出所求单位、已知量和频次。算完代回原式，按题设取舍。'];
 const tip=focus.length===1?doNext[focus[0].i]:focus.length?'几类标记次数相近。选一道犹豫过的题，先说清设问，再解释排除其他选项的线索。':lines.length?'先用英语原句复盘。下次提交后可标注最影响判断的原因。':'在解析中标记卡住的地方，也可以标记猜对的题。';
 return `<details class="phase-review panel">
 <summary><span>${ic('history',18)} 四阶段复盘</span><small>${all.length} / 168 题 ${ic('down',15)}</small></summary>
 <p class="fine">计划里已做 ${all.length} 道题，其中 ${fresh.length} 道为首次作答。下表只统计这些新题，重复练习不改变结果。</p>
 <table><thead><tr><th scope="col">课次</th><th scope="col">新题</th><th scope="col">未求助答对</th><th scope="col">求助后改对</th></tr></thead>
 <tbody>${stats.map((r,n)=>`<tr><th scope="row" title="${r.name}">${7*n+1}–${7*n+7}</th><td>${r.fresh.length}</td><td>${r.plain}</td><td>${r.changed}</td></tr>`).join('')}</tbody></table>
 <p class="fine">分母分别为未用读题辅助的新题数、先试选再求助的新题数。横线表示暂无记录。题目难度不同，不能据此预测通过率。</p>
 <div class="lesson-check"><b>下次复盘可以这样做</b><p>${tip}</p></div>
 <p class="fine">各课首次作答的自选标记，可多选<span class="reason-counts">${tagged.map(x=>'<span>'+x.text+' '+x.n+'</span>').join('')}</span></p>
 ${lines.length?btn(ic('bookmark',17)+' 复习各课原句 · '+lines.length+' 句','allLines','soft full'):''}
 ${review.length?btn('重做计划待复习题 · '+review.length+' 题','retryList','soft full',review.join(',')):''}
 </details>`;
}

function studyPage(){
 const rows=courseState(), index=lessons[chosenLesson]?chosenLesson:nextLesson(rows);
 chosenLesson=index;
 const row=rows[index],{i,l,answered,todo,misses,complete}=row;
 const total=rows.filter(r=>r.complete).length;
 const group=Math.floor(i/7);
 const hasUnseen=qs.some(q=>!q.time&&!last[q.id]);
 const dueBefore=rows.slice(0,i).flatMap(r=>r.misses).slice(0,3);
 const nextRow=rows.slice(i+1).find(r=>!r.complete)||rows.find(r=>!r.complete);
 const intro=complete?'已完成 6 题':answered.length?'已完成 '+answered.length+' / 6 题':Q[l.ids[0]].time?'连续病例 · 按时序作答':'6 道题 · 可随时暂停';
 const planBtn=complete?(nextRow?btn('查看第 '+(nextRow.i+1)+' 课 '+ic('arrow',17),'lessonPick','primary full',nextRow.i):btn((hasUnseen?'练习剩余未做题':due.length?'回顾待复习题':'再练一组综合题')+' '+ic('arrow',17),'unseenMix','primary full')):btn((row.resume>=0||answered.length?'继续本课 · 还剩 '+todo.length+' 题':'开始本课 · 6 题')+ic('arrow',17),'lessonStart','primary full',i);
 return `<main class="wrap narrow study-page">
 <div class="split study-top">${btn(ic('back',16)+' 首页','go','textlink','home')}${btn(ic('list',17)+' 全部 28 课','lessonList','textlink')}</div>
 <div class="split study-head"><h1>60 分钟学习计划</h1><small>${total} / 28 课</small></div>${bar(total,28)}
 <section class="panel study-box">
 <div class="split"><span class="pill">第 ${i+1} 课</span><small>${unitNames[group]}</small></div>
 <h2>${enc(l.title)}</h2><p class="study-hint">${enc(l.read)}</p>
 <div class="lesson-path">
 <div><b>5 分钟</b><span>回想 3 个词或短语</span>${btn('热身 '+ic('go',14),'lessonTerm','textlink',i+':0')}</div>
 <div><b>25 分钟</b><span>${intro}</span></div>
 <div><b>20 分钟</b><span>读解析，给错题和猜对的题标原因</span></div>
 <div><b>10 分钟</b><span>口述判断依据，复习旧错题或词卡</span></div>
 </div>
 ${planBtn}
 ${!complete?'<p class="fine">先选好答案，再按需查词。只按最终提交计分。</p>':''}
 ${dueBefore.length?btn('复习以前的 '+dueBefore.length+' 道错题','retryList','textlink full',dueBefore.join(',')):''}
 </section>
 ${lessonFeedback(row)}
 ${phaseProgress(rows)}
 <div class="study-catalog">${!complete||!catalog?catalogEntry():''}${btn(ic('list',16)+' 澳洲 OBA 清单','oba','textlink','list')}</div>
 <details class="plan-rules"><summary>这套计划怎么用？ ${ic('down',16)}</summary>
 <p>澳洲 OBA 的 RN 笔试采用 NCLEX-RN。申请进度与学习进度分开，查看「澳洲 OBA 清单」可核对材料。</p>
 <p>作答前点查的英文会留在「复习本课原句」里。只有手动制卡才会加入收藏。每个阶段用 7 课，随时可以点「四阶段复盘」查看新题记录。</p>
 <p>按课次推进，一天一课或拆成两段。时间是建议，页面不会到点交卷。第 1、7、21、28 课包含跨主题练习，第 14、23 课各有一组连续病例。</p>
 <p>从原题库选取 156 道临床题和 12 道计算题，共 168 个不同编号。计划与题库共用历史和错题进度。课程只统计通过「开始本课」提交的题目，课内首答和首页首次作答可能不同。课程练习不会预测考试结果。</p>
 <p>先完整试选，再点词或打开读题辅助，提交后可以对比前后选择。改对可能也来自再思考，请结合自己的标记判断原因。复制小结后可自行粘贴到聊天里。</p>
 </details>
 ${footer()}</main>`;
}
function logReading(target,tab,lookup=null){
 if(!target||target.q)return;
 let changed=false;
 if(lookup){
  const [f,en]=lookup;
  target.lookups??=[];
  if(!target.lookups.some(([line,word])=>line===f&&word===en)){
   target.lookups.push([f,en]);changed=true;
  }
 }
 if(target.reads.includes(tab)){if(changed)save();return}
 const q=currentQ();
 if(!target.reads.length&&target.kind==='lesson'&&q&&ready(q,target)){
  target.trial={picks:calcField(target,q)?[]:[...target.picks].sort(),field:calcField(target,q)?normalizeAnswer(target.field):null};
 }
 target.reads.push(tab);save();
}
function trialRight(x,q){
 const keys=correctOf(q);
 return x.field===null?x.picks.length===keys.length&&keys.every(i=>x.picks.includes(i)):Number(x.field)===Number(q.calc.good);
}
function trialText(a,q){
 if(!a.trial)return '';
 const text=a.trial.field===null?a.trial.picks.map(n=>letters[n]).join('、'):a.trial.field+' '+q.calc.unit;
 const status=trialRight(a.trial,q)?a.ok?'初选与提交都正确':'初选正确，提交时改错了':a.ok?'求助后改对':'复盘时再看判断依据';
 return `<div class="trial"><b>${status}</b><p>首次求助前　${enc(text)}　→　提交　${answerText(a)}</p><small>只按提交答案计分。初选可能还没选完。</small></div>`;
}

function home(){
 const r=s.run;
 const current=lessons.length?nextLesson():-1;
 const schedule=lessons[current];
 const readyPlan=!r&&schedule;
 const completed=readyPlan&&courseState().every(row=>row.complete);
 let cs=classes.filter(c=>c.type==='A').slice(0,3);
 if(done){
  const recent=[...new Set(s.history.slice().reverse().map(a=>Q[a.q]?.section))].filter(x=>C[x]);
  cs=[...new Set(recent.concat(cs.map(c=>c.id)))].slice(0,3).map(k=>C[k]);
 }
 
 return `<main class="wrap home">
 <section class="hero panel"><div class="hero-band">
 <div class="herotext">
 <div class="eyebrow"><i></i> NCLEX-RN <span>·</span> 2026 考纲</div>
 <h1>${r?'接着上次练习':readyPlan?completed?'回顾学习计划':'今天学 1 小时':'今天先练 5 题'}</h1>
 <p>${r?resumeInfo(r):readyPlan?completed?'已完成全部 28 课':'第 '+(current+1)+' 课 · '+enc(schedule.title):'英文读题，中文逐项解析'}</p>
 ${btn(`${r?'继续练习':readyPlan?'打开学习计划':'开始练习'} ${ic('arrow',19)}`,r?'resume':readyPlan?'study':'quick','primary start')}
 </div><img class="heroart" src="${art}" alt="带听诊器和铅笔的护理练习簿"></div>
 ${overview()}${bar(done,284,'homebar')}</section>
 ${readyPlan?btn(`<span class="study-icon">${ic('shuffle',21)}</span><span class="study-title"><b>快速练 5 题</b><small>零散时间练习 · 优先未做题</small></span>${ic('go',18)}`,'quick','study-link panel'):lessonCard()}
 ${sub('学习工具',btn('考纲与样题 '+ic('go',15),'sources','textlink'))}
 <section class="modules">${homeBtn('bank','临床题库','188 临床<span class="room"> · 96 计算</span><span class="tight"> · 96 计算</span>','bank')}${homeBtn('en','护理英语','200 词卡<span class="room"> · 双语自测</span><span class="tight"> · 自测</span>','en')}${homeBtn('errors','错题本',due.length?due.length+' 题待复习':'错因与复习记录','errors')}${homeBtn('create','制卡',s.cards.length?s.cards.length+' 张自制词卡':'记录生词与原句','create')}</section>
 <div class="homecols"><section>${sub('章节进度',btn('全部章节 '+ic('go',15),'go','textlink','bank'))}
 <div class="panel rows">${cs.map(c=>courseRow(c,true)).join('')}</div></section>
 <section>${sub('读题小练习',btn('查词本 '+ic('go',15),'go','textlink','en'))}
 <div class="panel wordhome"><div class="caps">NCLEX 读题短语</div>
 <h3 lang="en">splints the incision</h3><p lang="en">The client <mark>splints the incision</mark> with a pillow when coughing.</p>
 <div class="split">${btn('查看词义','daily','soft','W187')}${btn('练这道题 '+ic('go',15),'one','textlink','A5-01')}</div></div></section></div>
 ${footer()}</main>`;
}
function courseRow(c,simple=false){
 const n=prog(c.id);
 const code={A:'专',S:'系',C:'例',D:'算'}[c.type];
 return btn(`<span class="courseid tone-${c.type}">${simple?code:''}${String(+c.id.slice(1)).padStart(2,'0')}</span><span class="courseinfo"><span class="split"><strong>${enc(c.name)}</strong><span class="num">${n}<small> / ${c.n}</small></span></span>${!simple&&c.en?`<span class="enlabel" lang="en">${enc(c.en)} · <span class="percent">${c.percent}</span></span>`:''}${bar(n,c.n)}</span>${ic('go',17)}`,'course','course',c.id)
}
function pendingRuns(runs){
 if(!runs.length)return '';
 const rows=runs.map((r,i)=>btn(`<span>${ic('history',18)} ${resumeInfo(r)}</span><b>续做 ${ic('go',15)}</b>`,'resume','resume',i));
 return `<div class="stack gap8">${rows[0]}${rows.length>1?`<details class="other-runs"><summary>其他暂停的练习 · ${rows.length-1} ${ic('down',16)}</summary><div class="stack gap8">${rows.slice(1).join('')}</div></details>`:''}</div>`;
}
function bank(){
 const t=s.bankTab,chapter=classes.filter(k=>k.type===t);
 const n=chapter.reduce((a,b)=>a+prog(b.id),0),d=chapter.reduce((a,b)=>a+b.n,0);
 const historyRuns=[s.run,...s.paused].filter(Boolean);
 return `<main class="wrap narrow">
 ${title('临床题库','188 道临床题 · 12 类计算 · 96 道换数练习',ib('info','题库说明与来源','sources'))}
 ${pendingRuns(historyRuns)}
 <div class="mixrow">${btn(ic('shuffle',24)+'<span><b>综合练习</b><small>优先未做 · 可选题量</small></span>'+ic('go',18),'mix','mixbtn')}${btn(ic('grid',24)+'<span><b>按题号选题</b><small>查看每道题的进度</small></span>'+ic('go',18),'lookup','mixbtn alt')}</div>
 ${tabs([['A','考纲专项'],['S','系统情境'],['C','连续病例'],['D','护理计算']],t,'bankTab','tabs tab4')}
 <div class="split compact"><span>${({A:'八类 · 按 2026 考纲占比分配',S:'12 章 · 每章 8 道情境题',C:'2 例 · 每例 6 问，按时间展开',D:'12 类计算 · 每种 8 组数据'})[t]}</span><b>${n} / ${d}</b></div>
 <div class="panel rows">${chapter.map(c=>courseRow(c)).join('')}</div>
 <p class="fine">${({A:'百分比为官方考纲范围。各模式共用题目进度。',S:'按身体系统和护理情境练习。每个情境都有独立的题目编号。',C:'做完当前一问才能解锁后续病情。复盘时可查看当时已经出现的资料。',D:'虚构医嘱，仅供计算练习。可直接填数或改用选项。请以题目单位和取舍规则作答。'})[t]}</p>
 ${footer()}</main>`;
}
function lookUp(sec=s.bankTab+'1'){
 const c=C[sec]||classes[0];
 const ids=byChapter[c.id], isCase=c.type==='C';
 const options=Object.entries(types).map(([t,l])=>`<optgroup label="${l}">${classes.filter(h=>h.type===t).map(h=>`<option value="${h.id}" ${h===c?'selected':''}>${h.id} · ${h.name}</option>`).join('')}</optgroup>`).join('');
 openSheet('按题号选题',`<label class="field">章节<select id="q-section">${options}</select></label>
 <p class="fine">空白为未做，绿色为已答对，橙色为待复习。${isCase?'病例须按时序解锁。':''}</p>
 <div class="lookup">${ids.map((q,i)=>btn(q.id,'one','lookupitem '+(!last[q.id]?'':last[q.id].ok?'fineok':'missed'),q.id,isCase&&ids.slice(0,i).some(x=>!last[x.id])?'disabled':'')).join('')}</div>`,'lookup');
}
function mixOptions(){
 openSheet('综合练习',`<form id="mixform"><p class="muted">先抽未做题，不够时优先加入错题。连续病例单独按时间练习。</p>
 <label class="field">练习范围<select name="scope"><option value="AS">考纲专项与系统情境 · 176 题</option><option value="ASD">临床与计算 · 272 题</option><option value="A">考纲专项 · 80 题</option><option value="S">系统情境 · 96 题</option><option value="D">护理计算 · 96 题</option><option value="M">临床多选题 · 不含连续病例</option></select></label>
 <fieldset class="field"><legend>本轮题量</legend><div class="radio-grid">${[5,10,20,30].map((n,i)=>`<label><input type="radio" name="count" value="${n}" ${i===0?'checked':''}><span>${n} 题</span></label>`).join('')}</div></fieldset>
 <button class="primary full">开始综合练习 ${ic('arrow')}</button></form>`,'mix');
}
function shuffled(array){
 let a=[...array];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a;
}
function startMix(scope='AS',n=5,quick=false){
 const list=qs.filter(q=>scope==='M'?isMulti(q)&&!q.time:scope.includes(q.section[0])).map(q=>q.id);
 const pool=[shuffled(list.filter(id=>!last[id])),shuffled(list.filter(id=>last[id]&&!last[id].ok)),shuffled(list.filter(id=>last[id]?.ok))];
 if(quick&&done===0)pool[0]=['A5-01','A1-02','S1-01','A3-03','S3-05',...pool[0].filter(id=>!['A5-01','A1-02','S1-01','A3-03','S3-05'].includes(id))];
 startRun(pool.flat().slice(0,n),quick?'每日 5 题':'综合练习','mix')
}
function startChapter(sec,all=false){
 const c=C[sec], arr=byChapter[sec];
 if(!c)return;
 if(!all){
  const found=[s.run,...s.paused].filter(Boolean).findIndex(r=>['case','chapter'].includes(r.kind)&&r.section===sec);
  if(found>=0)return resume(found);
 }
 const fresh=arr.filter(q=>!last[q.id]);
 if(!all&&fresh.length!==arr.length){
  return openSheet(c.name,`<p class="muted">独立完成 ${arr.length-fresh.length} / ${arr.length} 题。已答历史会一直保留。</p>
  <div class="stack">${fresh.length?btn(`继续未做的 ${fresh.length} 题 ${ic('arrow',18)}`,'unseen','primary full',sec):''}
  ${btn(c.type==='C'?'从第一问重练':'从第一题重练','allChapter',fresh.length?'soft':'primary full',sec)}
  ${btn('按题号查看','lookup','mutebtn',sec)}</div>`);
 }
 startRun(arr.map(q=>q.id),c.name,c.type==='C'?'case':'chapter',sec);
}
function startRun(ids,name,kind,section=''){
 if(!ids?.length)return toast('当前没有可练的题目');
 if(s.run){
  s.paused=[s.run,...s.paused].filter((r,i,all)=>r.results.length<r.ids.length&&all.findIndex(t=>t.id===r.id)===i&&!(r.kind===kind&&r.ids.join()===ids.join()&&!r.results.length&&!r.field&&!r.picks.length&&!r.reads.length&&!r.flags.length));
 }
 s.run={edition,ids,name,kind,section,id:makeID(),pos:0,results:[],picks:[],field:'',mode:s.fieldMode,reads:[],flags:[],glosses:[],wordNotes:[],at:Date.now()};
 go('quiz');
}
function resume(i=0){
 if(i>0){
  const r=s.paused.splice(i-1,1)[0];if(r){if(s.run)s.paused.unshift(s.run);s.run=r}
 }
 if(s.run){s.run.at=Date.now();go('quiz')}
}
function clearRun(id){
 if(s.run?.id===id)s.run=s.paused.shift()||null;
 else s.paused=s.paused.filter(r=>r.id!==id);
}
function normalizeAnswer(v){
 const x=String(v??'').trim().replace(/[０-９]/g,d=>String(d.charCodeAt(0)-65248)).replace(/[。．]/g,'.');
 return /^(?:\d+(?:\.\d*)?|\.\d+)$/.test(x)&&Number.isFinite(+x)?x:'';
}
const attemptById=id=>s.history.find(a=>a.id===id);
const currentQ=()=>s.run&&(s.run.edition===edition?latest:archived)[s.run.ids[s.run.pos]];
const currentAttempt=()=>s.run&&attemptById(s.run.results[s.run.pos]);
const calcField=(r,q)=>!!q.calc&&r.mode;
const ready=(q,r)=>calcField(r,q)?!!normalizeAnswer(r.field):r.picks.length>0;
function grade(){
 const r=s.run, q=currentQ();
 if(!q||currentAttempt()||!ready(q,r)||dataChanged)return;
 const answer=correctOf(q), typed=calcField(r,q);
 const v=typed?normalizeAnswer(r.field):null;
 const picks=typed?q.ops.map((o,i)=>Number(o[0].split(' ')[0])===Number(v)?i:-1).filter(i=>i>=0):[...r.picks].sort();
 const ok=typed?Number(v)===Number(q.calc.good):picks.length===answer.length&&picks.every(p=>answer.includes(p));
 const a={...(r.trial?{trial:r.trial}:{}),edition:r.edition||1,id:makeID(),q:q.id,date:Date.now(),run:r.id,mode:r.kind,picks,field:v,ok,reads:[...r.reads],flags:[...r.flags],glosses:[...r.glosses],wordNotes:[...(r.wordNotes||[])],...(r.lookups?.length?{lookups:r.lookups.slice()}:{}),tags:[]};
 r.at=a.date;r.results.push(a.id);s.history.push(a);measure();save();
 render(true);
 const target=$('#verdict');
 if(target){target.scrollIntoView({block:'start'});target.focus({preventScroll:true})}
}
function next(){
 const r=s.run;if(!r||!currentAttempt())return;
 if(r.pos+1>=r.ids.length){s.summary=r;clearRun(r.id);go('summary');return}
 r.pos++;r.at=Date.now();r.picks=[];r.field='';r.mode=s.fieldMode;r.reads=[];r.flags=[];r.glosses=[];r.wordNotes=[];delete r.lookups;delete r.trial;save();render();
}
function reviewHistory(aid){
 const a=attemptById(aid);if(!a)return;
 previousList=view==='summary'?'summary':view==='study'?'study':'errors';listScroll=window.scrollY;reviewAttempt=aid;go('history');
}
function caseHistory(q){
 if(!q.time)return '';
 const prev=byChapter[q.section].filter(p=>p.id<q.id).map(p=>Q[p.id]);
 return `<div class="caseinfo"><b>${ic('clock',16)} ${q.time}</b><span>${q.phase} · ${+q.id.slice(-2)} / 6</span></div>${prev.length?`<details class="earlier"><summary>查看前情 · ${prev.length} 条资料 ${ic('down',15)}</summary>${prev.map(p=>`<div><b>${p.time}</b><p class="eng" lang="en">${stemWithLookup(p)}</p>${btn('这句读不懂','earlierHelp','textlink',p.id)}</div>`).join('')}</details>`:''}`;
}
function optRows(q,r,a){
 const choices=a?a.picks:r.picks;
 const multi=isMulti(q);
 return `<div class="choices" role="group" aria-label="${multi?'多选题选项':'单选题选项'}">${q.ops.map((o,i)=>{
 const p=choices.includes(i),right=o[3];
 const state=a?right?'right':p?'wrong':'':p?'picked':'';
 return `<div class="option ${state}${a?' locked':''}">${btn(`<span class="letter">${letters[i]}</span>`,'pick','pick-letter',i,`aria-label="${letters[i]}. ${enc(o[0])}" aria-pressed="${p}" ${a?'disabled':''}`)}<span class="eng" lang="en">${q.calc?enc(o[0]):textWithLookup(q,q.sentences.length+1+i)}</span><span aria-hidden="true" class="choicebox ${multi?'square':''}">${a?(right?ic('check',15):p?ic('close',15):''):p?ic('check',15):''}</span></div>`;
 }).join('')}</div>`;
}
function numberField(q,r,a){
 return `<div class="numbercard"><label for="answer-field">输入计算结果</label><div class="answerbox ${a?a.ok?'right':'wrong':''}"><input name="n" id="answer-field" type="text" inputmode="decimal" placeholder="输入数值" autocomplete="off" enterkeyhint="done" maxlength="20" value="${enc(a?a.field:r.field)}" ${a?'readonly':''}><span>${enc(q.calc.unit)}</span></div><small id="numhint">${!a&&r?.field&&!normalizeAnswer(r.field)?'请输入有效数字，小数用点分隔。':'只填数值，按题目要求取舍。'}</small></div>`;
}
function addNote(target,en,flag){
 if(!target)return;
 if(!target.glosses.some(w=>norm(w)===norm(en)))target.glosses.push(en);
 target.wordNotes??=[];
 if(!target.wordNotes.some(x=>x[0]===flag&&norm(x[1])===norm(en)))target.wordNotes.push([flag,en]);
}
const notedLines=attempt=>[...new Set((attempt?.wordNotes||[]).map(x=>x[0]))];
const lookupLines=a=>[...new Set((a?.lookups||[]).map(x=>x[0]))];
function lineLabel(qid,i,mainId){
 const q=Q[qid];return (qid!==mainId&&q?.time?q.time+' ':'')+partName(q,i);
}
function recordedLines(q,a){
 const lines=[...new Set([...a.flags,...notedLines(a),...lookupLines(a)])];
 if(!lines.length)return '';
 return `<div class="notelines">${lines.map(flag=>{
  const [id,i]=flag.split(':'),item=parts(Q[id])[+i];
  if(!item)return '';
  const saved=(a.wordNotes||[]).filter(n=>n[0]===flag).map(n=>n[1]);
  const marked=a.flags.includes(flag);
  const checked=(a.lookups||[]).filter(x=>x[0]===flag).map(x=>x[1]);
  const label=marked?(a.wordNotes?'标记没读懂':'已标记'):saved.length?'生词所在句':'答前查过词';
  return `<div class="${marked?'sentence-mark':'word-mark'}"><b>${ic(marked?'bookmark':'star',13,true)} ${enc(lineLabel(id,i,q.id))} · ${label}</b><p lang="en">${highlight(item[0],saved[0]||checked[0]||'')}</p><p>${enc(item[1])}</p>${checked.length?`<small>查过　${checked.map(enc).join(' · ')}</small>`:''}${saved.length>1?`<small>收藏了 ${saved.map(enc).join(' · ')}</small>`:''}</div>`
 }).join('')}</div>`;
}
function renderFlags(q,attempt){
 let info=attempt||s.run;
 const all=info?.flags||[];
 const noteButtons=notedLines(info).map(f=>{
  const [qid,i]=f.split(':');if(!Q[qid])return '';
  return btn(ic('star',14,true)+' '+enc(lineLabel(qid,i,q.id))+' · 生词','wordMark','flag wordflag',f)
 }).join('');
 return `<div class="flaglist">${noteButtons}${all.map(f=>{
 const [qid,i]=f.split(':');if(!Q[qid])return '';
 return btn(ic('bookmark',14,true)+' '+(qid!==q.id?Q[qid].time+' ':'')+partName(Q[qid],i)+ic('close',13),'flag','flag',f)
 }).join('')}</div>`;
}
function answerText(a){
 const q=Q[a.q];return a.field!==null?enc(a.field)+' '+q.calc.unit:a.picks.map(i=>letters[i]).join('、')
}
function detailsAfter(q,a,review=false){
 const ch=correctOf(q),good=a.field!==null?q.calc.good+' '+q.calc.unit:ch.map(i=>letters[i]).join('、');
 const reads=a.reads.map(k=>['看设问','查词组','看整句'][k]).filter(Boolean);
 const wrong=a.picks.filter(i=>!ch.includes(i)), lost=ch.filter(i=>!a.picks.includes(i));
 const typed=a.field!==null;
 return `<section class="after">
 <div id="verdict" tabindex="-1" class="verdict ${a.ok?'ok':'bad'}"><span class="badge-icon">${ic(a.ok?'check':'errors',23)}</span><div><h2>${a.ok?'回答正确':isMulti(q)&&!wrong.length?'还有漏选':'本题未答对'}</h2>
 <p>${a.ok?'答案 '+good:`你的答案 ${answerText(a)}　正确答案 <b>${good}</b>`}</p>
 ${!a.ok&&isMulti(q)?`<p>${lost.length?'漏选 '+lost.map(i=>letters[i]).join('、')+'　':''}${wrong.length?'误选 '+wrong.map(i=>letters[i]).join('、'):''}</p>`:''}
 </div></div>
 <div class="post-meta"><span>${enc(q.title)}</span>${review?fmtDate(a.date,true):a.ok?(attemptsFor(a.q).some(t=>!t.ok)?'已从待复习移出':'已记录'):'已加入错题本'}</div>
 ${trialText(a,q)}
 ${q.calc?`<div class="formula"><b>计算过程</b><p>${enc(q.calc.method)}。</p>${typed&&!a.ok&&a.picks.length===0?'<p>请核对所求单位、换算方向及题目要求的取舍位数。</p>':''}<small>数值为模拟条件，仅用于数学练习。</small></div>`:''}
 <section class="post-block"><div class="split"><h3>这题卡在哪里？</h3><span class="muted tiny">可多选 · 自动保存</span></div>
 <div class="chipset">${tags.map((x,i)=>btn((a.tags.includes(i)?ic('check',14):'')+x,'tag','chip '+(a.tags.includes(i)?'on':''),i,chosen(a.tags.includes(i)))).join('')}</div>
 ${reads.length?`<p class="fine">答前用过　${reads.join(' · ')}</p>`:''}
 ${a.glosses.length?`<p class="fine">收藏过　${a.glosses.map(enc).join(' · ')}</p>`:''}
 ${recordedLines(q,a)}
 </section>
 <section class="post-block reasons"><h3>${q.calc&&typed?'选项与常见算法':'逐项解析'}</h3>
 ${q.ops.map((o,i)=>`<article class="reason ${o[3]?'correct':a.picks.includes(i)?'incorrect':''}"><div class="reasonline"><span class="reasonid">${letters[i]}</span><div>
 <div class="reasonlabel">${o[3]?'正确项':a.picks.includes(i)?'误选项':'排除项'}${a.picks.includes(i)&&o[3]?' · 已选':!typed&&o[3]?' · 漏选':''}</div><p class="eng" lang="en">${q.calc?enc(o[0]):textWithLookup(q,q.sentences.length+1+i)}</p>
 <p class="zh">${enc(o[1])}</p><p>${enc(o[2])}</p>
 </div></div></article>`).join('')}</section>
 <div class="post-block sourcepart"><h3>核对依据</h3><p class="fine">本站原创练习 · 非官方真题。以下资料供核对知识点，情境和数值为教学设计。</p>${q.src.map(k=>link(...refs[k])).join('')}${btn('全部来源与计分方式','sources','textlink')}</div>
 </section>`;
}
function quiz(review=false){
 const r=s.run,a=review?attemptById(reviewAttempt):currentAttempt(), q=review?Q[a?.q]:currentQ();
 if(!q)return '';
 const c=C[q.section],multi=isMulti(q),num=q.calc&&(a?a.field!==null:r.mode),k=review?'答题回顾':r.name,flow=review?'listBack':'exit',goBack='';
 const sectionTitle=review?'答题回顾':r.kind==='lesson'?'计划练习':r.kind==='mix'?'综合练习':types[c.type];
 const count=review?'':`<span class="qcount">${r.pos+1}<small> / ${r.ids.length}</small></span>`;
 return `<div class="practice${tapOn()?' lookup-on':''}"><header class="qhead"><div class="qwrap qtop">${ib('back',review?'返回列表':'暂停并返回',flow,goBack)}<div class="qtop-title"><b>${enc(k)}</b>${count}</div>
 ${ib('settings','阅读设置与备份','settings')}</div>${review?'':bar(r.pos+Number(!!a),r.ids.length)}</header>
 <main class="qwrap qmain">
 <div class="qmeta"><span class="pill">${q.calc?num?'计算填空':'计算单选':multi?'多选题':'单选题'}</span>
 <span>${q.id}</span><span class="qorigin">${enc(sectionTitle)}</span>
 ${btn(ic('help',17)+'这句读不懂','help','helpbtn','0')}</div>
 ${readingTools(q,a,num)}
 ${review&&Q===archived&&data.old?.[q.id]?'<p class="fine archive-line">保留本次作答时的题面。重新练习时会使用修订版。</p>':''}${caseHistory(q)}
 <article class="stem"><p class="eng" lang="en">${stemWithLookup(q)}</p>
 <h1 class="eng ask-en" lang="en">${textWithLookup(q,q.sentences.length)}</h1></article>
 ${renderFlags(q,a)}
 ${q.calc&&!a?`<div class="split calc-mode"><span>模拟医嘱 · 数学练习</span>${btn(num?'改用选项':'改为填数','calcmode','textlink')}</div>`:''}
 ${num?numberField(q,r,a):optRows(q,r,a)}
 <div class="assistline">${btn(ic('en',17)+' 查词组','help','textlink',1)}${btn(ic('chat',17)+' 英中对照','help','textlink',2)}${btn(ic('plus',15)+' 选词制卡','manualFrom','textlink',q.id)}</div>
 ${a?detailsAfter(q,a,review):''}
 </main>
 <div class="qbottom"><div class="qwrap controlrow">
 ${review?btn(ic('back',16)+(previousList==='summary'?'本轮结果':previousList==='study'?'返回课程':'错题本'),'listBack','soft')+btn('重练此题 '+ic('arrow',18),'one','primary flex1',q.id):
 a?btn(ic('help',18)+' 拆句','help','soft','0')+btn((r.pos+1>=r.ids.length?'本轮结果':'下一题')+ic('arrow',18),'next','primary flex1'):
 btn(ic('back',17)+' 暂停','exit','mutebtn')+btn('提交答案','grade','primary flex1','',ready(q,r)?'':'disabled')} 
 </div></div></div>`;
}
function resultPage(){
 const r=s.summary;
 if(!r)return '';
 const list=r.results.map(attemptById).filter(Boolean),score=list.filter(a=>a.ok).length;
 const miss=list.filter(a=>!a.ok&&due.includes(a.q)).map(a=>a.q);
 const j=lessonOfRun(r),row=j>=0?courseState()[j]:null;
 const tcounts=tags.map((tag,i)=>list.filter(a=>a.tags.includes(i)).length);
 return `<main class="wrap narrow result">${title('本轮完成',enc(r.name)+' · '+list.length+' 题')}
 <section class="panel resulttop"><big>${score}<small> / ${list.length}</small></big><p>本轮答对 · 正确率 ${pct(score,list.length)}%</p>
 <p>${list.filter(a=>a.reads.length).length} 题用过读题辅助　·　${miss.length} 题待复习</p>
 <div class="chipset">${tags.map((v,i)=>tcounts[i]?`<span class="chip">${v}　${tcounts[i]}</span>`:'').join('')}</div>
 ${row?`<div class="rowactions">${btn('返回首页','finish','soft','home')}${btn('回到学习计划','lessonPick','primary',j)}</div>`:`<div class="rowactions">${btn('返回首页','finish','soft','home')}${miss.length?btn('复习本轮错题','finish','primary','retry'):btn('再练 5 题','finish','primary','new')}</div>`}</section>
 ${row?lessonFeedback(row,true):''}
 ${sub('逐题回顾')}<div class="panel rows">${list.map(a=>historyRow(a,true)).join('')}</div>${footer()}</main>`;
}
function parts(q,prior=false){
 if(!q)return [];
 const pairs=[];let x=0,y=0;
 for(let i=0;i<q.sentences.length;i++){
  const n=q.sentences[i],z=q.translations[i];
  pairs.push([q.stem[0].slice(x,x+n),q.stem[1].slice(y,y+z)]);
  x+=n+1;y+=z;
 }
 pairs.push([ask[q.ask].en,ask[q.ask].zh]);
 if(!prior&&!q.calc)pairs.push(...q.ops.map(x=>x.slice(0,2)));
 return pairs;
}
function highlight(ex,word){
 const text=ex.toLowerCase(),key=word.toLowerCase();
 let i=text.indexOf(key);
 if(i>=0&&key)for(let j=i;j>=0;j=text.indexOf(key,j+1)){
  if(!/[a-zé0-9]/.test(text[j-1]||'')&&!/[a-zé0-9]/.test(text[j+key.length]||'')){i=j;break}
 }
 return i<0||!word?enc(ex):enc(ex.slice(0,i))+'<mark>'+enc(ex.slice(i,i+word.length))+'</mark>'+enc(ex.slice(i+word.length));
}
function showTag(text){return `<span class="pill">${enc(text)}</span>`}
function helpFocus(){return view==='history'?attemptById(reviewAttempt):currentAttempt()||s.run}
function IDofPage(){return view==='history'?attemptById(reviewAttempt)?.q:currentQ()?.id}
function openHelp(tab=0,qid=IDofPage(),line=null,termScope='all'){
 const q=Q[qid],a=ask[q.ask],prior=qid!==IDofPage(), target=helpFocus();
 if(!target)return;
 logReading(target,tab);
 help={qid,tab,line,termScope};const options=parts(q,prior);
 let inner='';
 if(tab===0){
 inner=`<div class="split"><div class="type-title">${ic('mark',17)} 设问意图</div>${showTag(a.type)}</div>
 <p class="eng callout" lang="en">${a.seg.map(([e])=>enc(e)).join(' <i>/</i> ')}</p>
 <div class="phrases">${a.seg.map(([e,z],i)=>`<div class="seg"><i>${String(i+1).padStart(2,'0')}</i><div><b lang="en">${enc(e)}</b><p>${enc(z)}</p></div></div>`).join('')}</div>
 <div class="readtip"><b>怎么读</b>${enc(a.tip)}</div>${flagBtn(qid,q.sentences.length)}`;
 }else if(tab===1){
 const ts=termList(q,prior);
 const areas=[['all','全部'],['stem','题干'],['ask','设问'],['ops','选项']].filter(([a])=>a!=='ops'||!q.calc&&!prior);
 const group=i=>i<q.sentences.length?'stem':i===q.sentences.length?'ask':'ops';
 const shown=ts.map(([e,z,ex,line],i)=>{
 if(termScope!=='all'&&group(line)!==termScope)return '';
 const yes=!!s.stars[markedTerm(qid,e,ex)?.id];
 return `<div class="term"><div class="split"><div><b lang="en">${enc(e)}</b><p>${enc(z)}</p></div>${btn(ic('star',21,yes),'saveTerm','icon fav '+(yes?'saved':''),i,`aria-label="${yes?'已收藏':'收藏'} ${enc(e)}" aria-pressed="${yes}"`)}</div>
 <details><summary>${partName(q,line)} · 看原句 ${ic('down',14)}</summary><p class="eng" lang="en">${highlight(ex,e)}</p>${flagBtn(qid,line)}</details></div>`
 }).join('');
 const startPart=termScope==='ops'?q.sentences.length+1:termScope==='ask'?q.sentences.length:0;
 inner=`<div class="term-nav">${tabs(areas,termScope,'termScope','term-options')}</div>
 <p class="muted">点星号收藏词义和原句。${target.q?'':'这里仅解释语言。'}</p>
 <div class="terms">${shown||'<p class="fine">此处没有预置词义。可从原句选词，补充释义。</p>'}</div>
 ${btn(ic('create',17)+' 在原句里选其他词','manualFrom','soft full',qid+':'+startPart)}`;
 }else{
 inner=`<p class="muted">分别展开题干、设问或选项，标下卡住的原句。</p>
 <div class="lines">${options.map(([en,zh],i)=>`<details class="linebox" ${line===i||line===null&&i<=q.sentences.length?'open':''}><summary>${partName(q,i)} ${ic('down',16)}</summary><p lang="en" class="eng">${enc(en)}</p><p class="zhline">${enc(zh)}</p><div class="split">${flagBtn(qid,i)}${btn('选词制卡','manualFrom','textlink',qid+':'+i)}</div></details>`).join('')}</div>`;
 }
 openSheet('这句读不懂',`<div class="help-tabs">${tabs([['0','看设问'],['1','查词组'],['2','看整句']],String(tab),'helpTab')}</div>${inner}${btn('返回题目','close','soft full backq')}`,'help');
}
function flagBtn(qid,i){
 const flag=qid+':'+i, yes=helpFocus()?.flags.includes(flag);
 return btn(ic('bookmark',15,yes)+(yes?'已标记这句':'标记这句没读懂'),'flag','flagbtn '+(yes?'on':''),flag,chosen(yes));
}
 const languageWords=[['finding','评估发现'],['findings','评估发现（复数）'],['further teaching','进一步宣教'],['anticipate','预期、预计'],['question','提出疑问，需要再核实'],['interpret','解读'],['outcome','结果'],['initial','最初的'],['first','首先'],['immediately','立即'],['best','最能、最合适'],['intervention','干预措施'],['prioritize','排出优先顺序'],['is most concerning','最令人担忧'],['include','包括、纳入'],['at this time','此时此刻'],['additional','其他的、额外的'],['improvement','好转'],['most at risk for','发生……风险最高'],['requires','需要'],['follow-up','跟进、进一步评估'],['address','处理、应对'],['statement','陈述、说法'],['should','应当'],['action','行动、措施'],['instructions','指导意见'],['by the nurse','由护士作出'],['assess','评估'],['the client','患者'],['the nurse','护士'],['plan of care','护理计划'],['nearest tenth','四舍五入至十分位'],['dose','一次剂量'],['whole','整的、整数的'],['per minute','每分钟']];
const miniDictionary=new Map();
for(const [en,zh] of [...(data.glossary||[]),...languageWords,...vocab.map(w=>[w.en,w.zh])])miniDictionary.set(norm(en),zh);
const lookupDictionary=new Map(miniDictionary);
for(const q of qs)for(const [e,z] of q.terms)if(!lookupDictionary.has(norm(e)))lookupDictionary.set(norm(e),z);
const byFirst=new Map();
for(const [w,z] of miniDictionary) {
 const k=w.split(/[^a-z0-9]/)[0];if(!byFirst.has(k))byFirst.set(k,[]);
 byFirst.get(k).push([w,z]);
}
const inContext=(word,z,ex,q)=>{
 const e=norm(ex);
 switch(norm(word)){
 case 'question':return q.ask==='order'?'对……提出疑问并核实':'问题、提问';
 case 'reports':return /\b(aide|relative|parent|caregiver) reports\b/i.test(e)?'报告、告知':'自述、主诉';
 case 'alert':return e.includes('alert system')?'警报':e.startsWith('alert the')?'提醒、通知':z;
 case 'hold':return e.includes('secure hold')?'握持、抓握':e.includes('hold my breath')?'屏住':e.includes('hold the cane')?'握住':e.includes('hold the dressing')?'固定':'暂缓给予';
 case 'intervention':return '干预措施';
 case 'dressing':return e.includes('client dressing')?'穿衣':'敷料';
 case 'report':return e.includes('receives a report')?'交班信息':/event report|review the report/.test(e)?'报告、记录':'报告、上报';
 case 'prescription':return e.includes('corrective')?'眼镜的验光处方':'处方、医嘱';
 case 'contraction':return /^(S9|C2)-/.test(q.id)?'宫缩':'肌肉收缩';
 case 'first':return /\b(the|my|a) first\b/.test(e)?'第一、首次':'首先、最先';
 case 'whole':return e.includes('whole-body')?'整个的':z;
 case 'follow-up':return /follow-up visit|a follow-up/.test(e)?'复诊、随访':'跟进、进一步评估';
 case 'rest':return e.includes('the rest of')?'其余部分、剩余的时间':'休息、静息';
 case 'address':return e.includes('address the client')?'向……讲话':'处理、应对';
 case 'condition':return e.includes('condition best explains')?'情况、病症':z;
 case 'blood pressure':return '血压';
 case 'scheduled':return '预定的、按计划的';
 case 'support':return e.includes('family')?'支持、帮助':z;
 case 'increase':return '增加、提高';
case 'c':return e.includes('c. difficile')?'艰难梭菌学名的属名缩写':'摄氏度（°C）';
 case 'scale':return /pain|observational|nonverbal/.test(e)?'评估量表、评分尺度':'体重秤';
 case 'formula':return e.includes('infant formula')?'婴儿配方奶':'管饲营养液';
 case 'site':return /puncture|insertion/.test(e)?'穿刺或置管部位':e.includes('exit site')?'导管出口处':/verifies|agrees/.test(e)?'手术部位':/infusion| iv |flush/.test(e)?'输液部位':'相关部位、局部';
 case 'cervical':return '子宫颈的';
 case 'take':return /action/.test(e)?'采取':e.includes('take the call')?'接听':/breath/.test(e)?'吸入（气体）':'服用';
 case 'entry':return /air entry/.test(e)?'进入、吸入':/for entry/.test(e)?'进入病室':'记录条目、录入内容';
 case 'pressure':return /blood pressure|arterial pressure|repeat pressure/.test(e)?'血压读数':/chest pressure|bladder pressure/.test(e)?'压迫感、胀感':'压力、按压';
 case 'discharge':return /vaginal|purulent/.test(e)?'分泌物':'出院';
 case 'orders':return /giving (me|those) orders/.test(e)?'命令、指令':e.includes('clinician orders')?'开具医嘱、下医嘱':'医嘱（复数）';
 case 'rising':return e.includes('on rising')?'起床、起身':'正在上升的、增高的';
 case 'standing':return /protocol|orders/.test(e)?'预先制定并持续有效的':'站立、站立位的';
 case 'buckle':return e.includes('knees')?'突然屈膝、腿发软':z;
 case 'cord':return e.includes('spinal cord')?'脊髓':'脐带';
 case 'volume':return /speaking|voice/.test(e)?'音量':/breath|respiratory/.test(e)?'容积、气量':z;
 case 'faint':return e.includes('feels faint')?'快要晕倒的':'微弱的、听不清的';
 case 'light':return e.includes('call light')?'呼叫灯、呼叫器':/light (touch|pressure)/.test(e)?'轻的、轻柔的':'光、光线';
 case 'clear':return /clear (blisters|pouch)|clear, pale/.test(e)?'透明的、清亮的':/clear the mouth|clear your throat/.test(e)?'清理、清除':e.includes('path')?'没有障碍物的':'清晰的';
 case 'level':return e.includes('level ground')?'平坦的':z;
 case 'positive':return e.includes('stay positive')?'积极乐观的':'阳性的';
 case 'contractions':return /^(S9|C2)-/.test(q.id)?'多次宫缩':'肌肉收缩';
 case 'compromise':return '功能受损、障碍';
 case 'digital':return e.includes('examination')?'用手指进行的（指检）':'数字式的';
 case 'gum':return e.includes('gum bleeding')?'牙龈':'口香糖';
 case 'line':return e.includes('in line with')?'一致、相符（与in和with连用）':'输液管路';
 case 'apply':return e.includes('that apply')?'符合条件、适用':/pressure/.test(e)?'施加（压力）':'使用、施用';
 case 'second':return '第二、另一位';
 case 'gait':return '步态、行走方式';
 case 'left':return /left in|there are|remaining|left over/.test(e)?'剩余的':'左侧的';
 case 'right':return /you.re right/.test(e)?'对的、正确的':/right away/.test(e)?'立即（与away连用）':'右侧的';
 case 'hard':return /objects/.test(e)?'坚硬的':e.includes('hard to')?'困难的':'用力地';
 case 'short':return e.includes('short of breath')?'不足、短促':'简短的、短的';
 case 'weight':return /bear weight|weight on/.test(e)?'承受的重量、负荷':'体重、重量';
 case 'pump':return e.includes('pump failure')?'心脏泵血功能':e.includes('formula')?'营养泵':'输液泵';
 case 'time':return /time the seizure/.test(e)?'计时、记录持续时间':z;
 case 'unit':return /dose|insulin/.test(e)&&!e.includes('the unit')?'计量单位':/drainage/.test(e)?'引流装置':'病区、护理单元';
 case 'labor':return '产程、分娩过程';
 case 'field':return e.includes('field')?'操作区域、无菌区':z;
 case 'saturation':return '饱和度（此处指血氧饱和度）';
 case 'cold':return /a cold/.test(e)?'感冒':'冷的、冰凉的';
 case 'formula volume':return '营养液体积';
 case 'gtt/min':return '滴/分钟';
 default:return z;
 }
};
const termCache=new WeakMap();
function termList(q,prior=false){
 if(termCache.get(q)?.[+prior])return termCache.get(q)[+prior];
 const arr=[],pp=parts(q,prior),n=q.sentences.length,seen=new Set();
 const group=i=>i<n?'s':i===n?'a':'o';
 function add(e,z,i){
  const en=pp[i][0],tag=group(i)+':'+norm(e);
  if(seen.has(tag))return;
  const ex=en.replace(/([.!?])\s+(?=[A-Z“])/g,'$1\n').split('\n').find(l=>norm(l).includes(norm(e)))||en;
  if(norm(ex).includes(norm(e))){arr.push([e,z,ex,i]);seen.add(tag)}
 }
 for(const [e,z] of q.terms){
  const line=pp.findIndex(p=>norm(p[0]).includes(norm(e)));
  if(line>=0)add(e,z,line);
 }
 const rows=pp.map(([sentence],i)=>{
  let en=norm(sentence);
  const hits=[],keys=new Set(en.match(/[a-z0-9]+/g)||[]);
  for(const key of keys){
   for(const [word,z] of byFirst.get(key)||[]){
    if(['client','the nurse','the client','should'].includes(word))continue;
    const pos=en.indexOf(word);
    if(pos<0||/[a-z0-9]/.test(en[pos-1]||'')||/[a-z0-9]/.test(en[pos+word.length]||''))continue;
    if(word==='question'&&i===n&&q.ask!=='order'&&q.ask!=='clarify')continue;
    if(word==='address'&&i!==n&&!en.includes('address the client'))continue;
    hits.push([word,inContext(word,z,en,q),pos]);
   }
  }
  return hits.filter(([w,z,pos])=>!hits.some(([v,zz,j])=>v.length>w.length&&pos>=j&&pos+w.length<=j+v.length)&&!arr.some(([v,zz,ex,l])=>i===l&&norm(v).includes(w)&&v.length>w.length))
   .sort((a,b)=>a[2]-b[2]);
 });
 // Keep the high-value phrases in the stem and the final task easy to reach.
 const order=[n,...Array.from({length:n},(_,i)=>i),...Array.from({length:pp.length-n-1},(_,i)=>i+n+1)];
 for(const i of order)for(const [e,z] of rows[i])add(e,z,i);
 const mem=termCache.get(q)||[];mem[+prior]=arr;termCache.set(q,mem);
 return arr;
}
// Store pre-submit lookups as locations and terms. Full sentences remain in the bank.
const tapDict=new Map(lookupDictionary);
for(const [e,z] of data.tap||[])tapDict.set(norm(e),z);
const wordPattern=/\d+-(?:(?:year|month|week)-old|kg|lead)|[a-z][a-zé0-9₂₃⁻³]*(?:[-'’/][a-zé0-9₂₃⁻³]+)*/gi;
const phraseIndex=new Map();
for(const [e,z] of [...miniDictionary,...(data.tap||[])]){
 if(!e.includes(' ')||['the client','the nurse','by the nurse','should the nurse take','a dose'].includes(e))continue;
 const first=norm(e).split(/[^a-z0-9]/)[0];
 if(!phraseIndex.has(first))phraseIndex.set(first,[]);
 phraseIndex.get(first).push([norm(e),z]);
}
const readCache=new WeakMap();
let peek=null;
const tapOn=()=>s.tapWords!==false;
function readingTools(q,a,num){
 const on=tapOn();
 const hint=!on?'开启后轻点英文看中文':a||num?'点英文看词义，随手制卡':'点英文查词，点字母选答案';
 return `<div class="read-tools">${btn(ic('search',16)+'点词查义<span aria-hidden="true" class="track-switch"></span>','toggleWords','read-switch','',chosen(on))}<span>${hint}</span></div>`;
}
function meaning(q,word,ex,line){
 const entry=line<q.sentences.length&&q.terms.find(([en])=>norm(en)===norm(word));
 if(entry)return entry[1];
 const base=tapDict.get(norm(word));
 return base?inContext(word,base,ex,q):'';
}
function readUnits(q,line){
 let cache=readCache.get(q);
 if(!cache){cache=[];readCache.set(q,cache)}
 if(cache[line])return cache[line];
 const ex=parts(q)[line]?.[0]||'';
 const plain=ex.toLowerCase(), terms=[], chunks=[];
 const tokens=[...ex.matchAll(wordPattern)].map(m=>({start:m.index,end:m.index+m[0].length,en:m[0],zh:meaning(q,m[0],ex,line)}));
 function match(e,z,priority){
  e=e.toLowerCase();
  for(let at=plain.indexOf(e);at>=0;at=plain.indexOf(e,at+e.length)){
   const end=at+e.length;
   if(/[a-z0-9]/i.test(ex[at-1]||'')||/[a-z0-9]/i.test(ex[end]||''))continue;
   if(tokens.some(t=>t.start<at&&t.end>at||t.start<end&&t.end>end))continue;
   terms.push({start:at,end,en:ex.slice(at,end),zh:z,priority});
  }
 }
 if(line<q.sentences.length)for(const [e,z] of q.terms)match(e,z,2);
 for(const first of new Set(plain.match(/[a-z0-9]+/g)||[])){
  for(const [e,z] of phraseIndex.get(first)||[])match(e,inContext(e,z,ex,q),1);
 }
 // Preserve the author's own phrases even when a more general expression overlaps.
 terms.sort((a,b)=>b.priority-a.priority||b.en.length-a.en.length||a.start-b.start);
 for(const candidate of terms){
  if(chunks.some(h=>candidate.start<h.end&&candidate.end>h.start))continue;
  candidate.words=tokens.filter(t=>t.start>=candidate.start&&t.end<=candidate.end);
  if(candidate.words.length)chunks.push(candidate);
 }
 for(const t of tokens){
  if(chunks.some(h=>t.start>=h.start&&t.end<=h.end))continue;
  chunks.push({...t,words:[t],priority:0});
 }
 chunks.sort((a,b)=>a.start-b.start);
 return cache[line]={ex,chunks};
}
function textWithLookup(q,line){
 if(!tapOn())return enc(parts(q)[line]?.[0]||'');
 const {ex,chunks}=readUnits(q,line);
 let html='',pos=0;
 for(const [i,h] of chunks.entries()){
  let inside='',from=h.start;
  for(const [n,t] of h.words.entries()){
   inside+=enc(ex.slice(from,t.start))+`<span data-part="${n}">${enc(t.en)}</span>`;
   from=t.end;
  }
  inside+=enc(ex.slice(from,h.end));
  const key=h.priority===2||line===q.sentences.length&&/^(finding|findings|intervention|anticipate|question|outcome|best indicates|requires immediate follow-up|take first|take next|further teaching|most appropriate|most at risk for|prompt follow-up|is most concerning)$/i.test(h.en);
  html+=enc(ex.slice(pos,h.start))+`<span role="button" aria-haspopup="dialog" tabindex="${i===0?0:-1}" class="lookup-hit${key?' key-term':''}" data-do="define" data-v="${q.id}:${line}:${i}" aria-label="查词 ${enc(h.en)}">${inside}</span>`;
  pos=h.end;
 }
 return `<span class="read-line">${html+enc(ex.slice(pos))}</span>`;
}
function stemWithLookup(q){
 return tapOn()?q.sentences.map((_,i)=>textWithLookup(q,i)).join(' '):enc(q.stem[0]);
}
function exactHighlight(ex,t){
 return enc(ex.slice(0,t.start))+'<mark>'+enc(ex.slice(t.start,t.end))+'</mark>'+enc(ex.slice(t.end));
}
function defineAt(v,b,wordIndex){
 const [id,n,k]=v.split(':'),q=Q[id],line=Number(n);
 if(!q||!tapOn()||!helpFocus())return;
 const {ex,chunks}=readUnits(q,line),phrase=chunks[+k];
 if(!phrase)return;
 const word=phrase.words[wordIndex??0];
 const unit=word&&word.zh&&word.en!==phrase.en?word:null;
 // A prompt or option can contain two sentences. Capture only the one that was tapped.
 const boundaries=[0,...[...ex.matchAll(/([.!?])\s+(?=[A-Z“])/g)].map(m=>m.index+m[0].length),ex.length];
 const cut=boundaries.findIndex(x=>x>phrase.start);
 const from=boundaries[cut-1],to=boundaries[cut];
 const crop=t=>t&&({...t,start:t.start-from,end:t.end-from});
 const active=crop(phrase);
 peek={source:id,line,ex:ex.slice(from,to).trimEnd(),phrase:active,word:crop(unit),active,anchor:b};
 const t=helpFocus();
 logReading(t,1,[id+':'+line,phrase.en]);
 showDefinition();
}
function showDefinition(){
 if(!peek)return;
 const {source,line,ex,active,phrase,word}=peek,{en,zh}=active;
 const existing=markedTerm(source,en,ex);
 const here=!!helpFocus()?.wordNotes?.some(([flag,w])=>flag===source+':'+line&&norm(w)===norm(en));
 const saved=existing&&s.stars[existing.id]&&here;
 const alt=active===phrase?word:phrase;
 const context=`<div class="peek-context"><p class="eng" lang="en">${exactHighlight(ex,active)}</p></div>`;
 const other=alt?btn(`<span>${alt===phrase?'词组':'单词'}</span><span><b lang="en">${enc(alt.en)}</b>　${enc(alt.zh)}</span>${ic('go',15)}`,'swapWord','other-word'):'';
 const shortcut='<kbd aria-hidden="true">C</kbd>';
 const quick=saved?btn(ic('check',18)+'已制卡','quickCard','soft has-card','','disabled'):
  btn(ic('plus',18)+(existing?'记到本题':'一键制卡')+shortcut,'quickCard','primary','','aria-keyshortcuts="C"');
 const more=existing?'':btn(ic('create',16)+' 编辑后制卡','editLookup','textlink');
 openSheet('点词查义',`<div class="peek">
  <div class="split peek-meta"><small>${enc(source)} · ${partName(Q[source],line)}</small>${more}</div>
  <h3 lang="en">${enc(en)}</h3>
  <p class="peek-meaning">${enc(zh||'暂无预置释义，可自行填写')}</p>
  ${other}${context}
  <div class="peek-actions">${btn('返回题目','close','soft')}${zh?quick:btn(ic('create',18)+' 填写释义','editLookup','primary')}</div>
 </div>`,'define');
}
function editLookup(){
 if(!peek)return;
 const {source,line,ex,active:{en,zh}}=peek;
 pickedWord=-1;editCard=null;
 cardSource={source,line,ex,en,zh};
 openSheet('从原句制卡',formCard(cardSource,true),'form');
}
function keepTerm(qid,line,en,zh,ex){
 const found=markedTerm(qid,en,ex);
 const card=found||{id:'U'+makeID(),en,zh,ex,cat:'题中收藏',source:qid,line,created:Date.now()};
 if(!found)s.cards.unshift(card);
 s.stars[card.id]=true;
 addNote(helpFocus(),en,qid+':'+line);
 const storedNow=save();
 return {found,storedNow};
}
function quickCard(){
 if(!peek||sheetState!=='define'||!peek.active.zh||dataChanged)return;
 const {source,line,ex,active:{en,zh},anchor}=peek;
 const {found,storedNow}=keepTerm(source,line,en,zh,ex);
 closeSheet();
 // Update the annotation and leave selections, expanded clinical history and focus in place.
 const before=anchor.getBoundingClientRect().top;
 const q=Q[IDofPage()],a=helpFocus();
 const tags=$('.flaglist',shell);
 tags.outerHTML=renderFlags(q,a);
 if(a.q){
  const el=$('.after .post-block',shell), tmp=document.createElement('template');
  tmp.innerHTML=detailsAfter(q,a,view==='history');
  if(el)el.replaceWith($('.post-block',tmp.content));
 }
 const shift=anchor.getBoundingClientRect().top-before;
 if(shift)window.scrollBy(0,shift);
 toast(!storedNow?'仅暂存本次词卡，请导出备份':found?'已有这张词卡，已记下原句':'已制卡「'+en+'」· 护理英语 → 收藏');
}

function markedTerm(qid,en,ex){return s.cards.find(c=>c.source===qid&&norm(c.en)===norm(en)&&c.ex===ex)}
function saveTerm(i,b){
 const {qid}=help;
 const [en,zh,ex,line]=termList(Q[qid],qid!==IDofPage())[i];
 const {found,storedNow}=keepTerm(qid,line,en,zh,ex);
 b.innerHTML=ic('star',21,true);b.classList.add('saved');b.setAttribute('aria-pressed','true');b.setAttribute('aria-label','已收藏 '+en);
 const d=b.closest('.term')?.querySelector('.flagbtn');if(d)d.outerHTML=flagBtn(qid,line);
 toast(!storedNow?'仅暂存本次词卡，请导出备份':found?'词卡已在收藏中，已记下这句':'已收藏「'+en+'」和原句');render(true);
}
const allCards=()=>[...s.cards,...vocab];
const cardById=id=>W[id]||s.cards.find(x=>x.id===id);
function orderedCards(){
 let arr=allCards();
 const lo=norm(search);
 if(s.wordMode==='saved')arr=arr.filter(x=>s.stars[x.id]);
 if(s.wordMode==='hard')arr=arr.filter(x=>s.ratings[x.id]?.needs);
 if(s.wordMode==='mine')arr=arr.filter(x=>!W[x.id]);
 if(s.cat)arr=arr.filter(x=>x.cat===s.cat);
 if(lo)arr=arr.filter(x=>[x.en,x.zh,x.ex,x.source].some(v=>norm(v).includes(lo)));
 const rank=w=>{
  const r=s.ratings[w.id]||{};
  return (r.needs?0:s.stars[w.id]?1:!r.time?2:3);
 };
 return arr.sort((a,b)=>rank(a)-rank(b)||(s.ratings[a.id]?.time||0)-(s.ratings[b.id]?.time||0));
}
function soundBtn(w){return 'speechSynthesis' in window?ib('sound','朗读 '+w.en,'speak',w.id):''}
function starBtn(w){
 return btn(ic('star',21,!!s.stars[w.id]),'star','icon fav '+(s.stars[w.id]?'saved':''),w.id,`aria-label="${s.stars[w.id]?'取消收藏':'收藏'} ${enc(w.en)}" aria-pressed="${!!s.stars[w.id]}"`)
}
function wordRow(w,forceShow=false){
 const show=forceShow===true||!s.hideZh||unmasked.has(w.id);
 return `<article class="worditem"><div class="split wordline"><h3 lang="en">${enc(w.en)}</h3><div class="tools">${soundBtn(w)}${starBtn(w)}</div></div>
 <div>${show?`<p class="meaning">${enc(w.zh)}</p>`:btn(ic('eye',15)+' 显示中文','reveal','reveal',w.id)}</div>
 <p class="example" lang="en">${highlight(w.ex,w.en)}</p>
 <div class="split smallrow"><span>${enc(w.cat)}${w.source?' · '+enc(w.source):''}${s.ratings[w.id]?.needs?' · 待记忆':''}</span>
 <div class="tools">${w.source?btn('看原题','one','minilink',w.source):''}${W[w.id]?'':btn('编辑','edit','minilink',w.id)}${btn('自测','testOne','minilink',w.id)}</div></div>
 </article>`;
}
function daily(){
 const w=W.W187;openSheet('读题短语',wordRow(w,true)+btn('练这道题 '+ic('arrow',17),'one','primary full','A5-01'),'daily');
}
function wordList(){
 const arr=orderedCards();
 return `<div class="split compact wordcount"><span>共 ${arr.length} 张 · 不熟和收藏优先</span>${btn((s.hideZh?'显示全部中文':'遮住中文'),'hideZh','textlink')}</div>
 ${arr.length?`<div class="panel wordrows">${arr.slice(0,limitWords).map(wordRow).join('')}</div>${arr.length>limitWords?btn('再看 '+Math.min(24,arr.length-limitWords)+' 张','moreWords','soft full morewords'):''}`:empty('search','这里还没有词卡','试试切换分类，或从题目的「这句读不懂」里收藏词组。',btn('清除筛选','clearWords','soft'))}`;
}
function enPage(){
 const groups=[...new Set(vocab.map(v=>v.cat))],ns=allCards().filter(v=>s.stars[v.id]).length,nw=allCards().filter(v=>s.ratings[v.id]?.needs).length;
 const arr=orderedCards();
 return `<main class="wrap narrow">
 ${title('护理英语','200 张预置词卡 · 例句为本站原创',ib('plus','制作词卡','go','create'))}
 <section class="wordsTop"><div><b>${s.cardRun?'接着自测':'遮住中文，自测一轮'}</b><p>${s.cardRun?'上次到第 '+(s.cardRun.i+1)+' 张':'优先练不熟和收藏的词'}</p></div>
 ${s.cardRun?btn('继续自测 '+ic('arrow',16),'go','primary','words'):btn('开始自测 '+ic('arrow',16),'test','primary','',arr.length?'':'disabled')}</section>
 ${tabs([['all','全部'],['saved','收藏 '+ns],['hard','不熟 '+nw],['mine','自制 '+s.cards.length]],s.wordMode,'wordMode','tabs tab4')}
 <div class="filters"><label class="search">${ic('search',18)}<input type="search" aria-label="搜索词卡" placeholder="英文、中文、题号" id="findword" value="${enc(search)}"></label>
 <select id="category" aria-label="词卡分类"><option value="">所有分类</option>${[groups.at(-1),...groups.slice(0,-1),'题中收藏','自制词卡'].map(k=>`<option value="${k}" ${s.cat===k?'selected':''}>${k}</option>`).join('')}</select></div>
 <div class="wfilters">${btn('NCLEX 读题短语','nclexTerms','chip '+(s.cat===groups.at(-1)?'on':''))}${s.cat||search?btn('清除筛选 '+ic('close',13),'clearWords','chip'):''}${btn('教材与许可','sources','textlink')}</div>
 <div id="word-list">${wordList()}</div>${footer()}</main>`;
}
function startTest(id=null){
 const list=id?[id]:orderedCards().slice(0,Math.min(10,orderedCards().length)).map(x=>x.id);
 if(!list.length)return toast('当前没有可自测的卡片');
 s.cardRun={list,i:0,known:0,revealed:false,again:[]};go('words')
}
function testPage(){
 const r=s.cardRun,w=cardById(r?.list[r.i]);
 if(!r)return enPage();
 if(!w)return `<main class="wrap narrow">${title('自测完成')}<div class="panel resulttop"><big>${r.known} <small>/ ${r.list.length}</small></big><p>已掌握 · ${r.again.length} 张需要再看</p>
 <div class="rowactions">${btn('返回词本','endTest','soft')}${r.again.length?btn('再练不熟的词','again','primary'):orderedCards().length?btn('再测一组','test','primary'):btn('查看全部词卡','resetCards','primary')}</div></div></main>`;
 return `<main class="wrap narrow">${title('词卡自测','第 '+(r.i+1)+' / '+r.list.length+' 张',btn('暂停','go','soft','en'))}
 ${bar(r.i,r.list.length)}
 <article class="panel flip"><div class="split"><span class="pill">${enc(w.cat)}</span>${starBtn(w)}</div>
 <h2 lang="en">${enc(w.en)}</h2>${soundBtn(w)}<p class="eng" lang="en">${highlight(w.ex,w.en)}</p>
 ${w.source?`<small>原句来自 ${enc(w.source)}</small>`:''}
 <div class="line"></div>
 ${r.revealed?`<div class="translation">${enc(w.zh)}</div><div class="rowactions">${btn('还不熟','rate','soft warm','no')}${btn(ic('check',17)+'认识','rate','primary','yes')}</div>`:btn(ic('eye',18)+' 显示释义','flip','primary full')}
 </article>
 <div class="split compact"><span>认识 ${r.known}　·　还不熟 ${r.again.length}</span>${btn('结束本轮','endTest','textlink')}</div>
 </main>`;
}
function rateCard(ok){
 const r=s.cardRun;if(!r?.revealed)return;
 const id=r.list[r.i];if(!id)return;
 const old=s.ratings[id]||{};
 s.ratings[id]={time:Date.now(),needs:!ok,times:(old.times||0)+1,miss:(old.miss||0)+Number(!ok)};
 if(ok)r.known++;else r.again.push(id);
 r.i++;r.revealed=false;save();render();
}
function formCard(d={},fromQuestion=false){
 return `<form id="card-form" autocomplete="off" class="stack">
 ${fromQuestion?`<div class="split"><label for="src-part" class="formlabel">取自 ${enc(d.source)}</label><select id="src-part" aria-label="选取题目原句">${parts(Q[d.source]).map((x,i)=>`<option value="${i}" ${i===d.line?'selected':''}>${partName(Q[d.source],i)}</option>`).join('')}</select></div>
 <div class="tap-letters" id="tap-words">${wordTap(d.ex)}</div>
 <div class="split"><small>点一个词，或点首尾两个词选词组</small>${btn('重选','clearPick','textlink')}</div>
 <details class="linebox compact-line"><summary>参考这句的中文 ${ic('down',16)}</summary><p class="zhline">${enc(parts(Q[d.source])[d.line]?.[1])}</p></details>`:''}
 <label class="field">英文词或短语<input maxlength="150" name="en" required lang="en" placeholder="例如 splints the incision" value="${enc(d.en)}"></label>
 <label class="field">中文释义<input maxlength="300" required name="zh" placeholder="例如 支托手术切口" value="${enc(d.zh)}"></label>
 <label class="field">${fromQuestion?'题目原句':'英文例句'}<textarea lang="en" name="ex" required maxlength="1800" rows="4" placeholder="请在例句中包含目标词，保存后会自动高亮" ${fromQuestion?'readonly':''}>${enc(d.ex)}</textarea></label>
 <div id="form-alert" class="form-alert" role="alert" hidden></div>
 <div class="rowactions">${editCard?btn(ic('trash',18)+'删除','confirmDelete','mutebtn danger',editCard):''}${fromQuestion||editCard?btn('取消','close','soft'):''}<button class="primary flex1">${ic('check',18)}保存词卡</button></div>
 </form>`;
}
function newCardPage(){
 return `<main class="wrap narrow create-page">${title('制卡','把临床语境和词义记在一起。',btn('我的词卡','mine','textlink'))}
 <div class="panel formpanel">${formCard(s.draft||{})}</div>
 <p class="fine">卡片仅保存在此浏览器。请使用虚构例句，不要录入真实患者的身份信息。</p>
 ${s.cards.length?sub('最近添加',btn('全部 '+s.cards.length+' 张','mine','textlink'))+`<div class="panel wordrows">${s.cards.slice(0,3).map(wordRow).join('')}</div>`:''}
 ${footer()}</main>`;
}
let pickedWord=-1;
function wordTap(text){
 return text.split(/\s+/).map((v,i)=>btn(enc(v),'tapWord','wordtoken',i,'lang="en"')).join(' ');
}
function takeWord(start){
 const f=$('#card-form',sheet),ex=f.elements.ex.value.split(/\s+/);
 if(pickedWord<0)pickedWord=start;
 const from=Math.min(start,pickedWord),to=Math.max(start,pickedWord);
 const text=ex.slice(from,to+1).join(' ').replace(/^[^a-zA-Z0-9]+|[^a-zA-Z0-9%₂₃⁻]+$/g,'');
 if(!text||text.length>150)return toast('请选择更短的英文词组');
 f.elements.en.value=text;
 f.elements.zh.value=meaning(Q[cardSource.source],text,f.elements.ex.value,cardSource.line);
 for(const [i,b] of [...f.querySelectorAll('.wordtoken')].entries())b.classList.toggle('active',i>=from&&i<=to);
 if(from!==to)pickedWord=-1;
}
function manualFrom(v){
 const [id,ln]=v.split(':'),q=Q[id];if(!q)return;
 const i=Number(ln||0);
 const selected=window.getSelection()?.toString().trim()||'';
 const line=ln===undefined&&selected?Math.max(0,parts(q).findIndex(p=>p[0].includes(selected))):i;
 const ex=parts(q)[line]?.[0]||q.stem[0];
 pickedWord=-1;editCard=null;
 const picked=selected&&ex.includes(selected)&&selected.length<=150?selected:'';
 const zh=picked?meaning(q,picked,ex,line):'';
 cardSource={source:id,line,ex,en:picked,zh};
 openSheet('从原句制卡',formCard(cardSource,true),'form');
}
function cardFormSave(f){
 const form=new FormData(f);
 const base={en:String(form.get('en')).trim(),zh:String(form.get('zh')).trim(),ex:String(form.get('ex')).trim()};
 const {en,zh,ex}=base;const problem=$('#form-alert',f);
 const fail=t=>{problem.hidden=false;problem.textContent=t};
 if(!en||!zh||!ex||!/[a-z]/i.test(en))return fail('请填入英文词语、释义和例句，内容不能为空。');
 if(!ex.toLowerCase().includes(en.toLowerCase()))return fail('请让例句包含上方词语的原样拼写，以便高亮。');
 const adding=sheet.open&&sheetState==='form'&&cardSource;
 const current=sheet.open&&editCard?cardById(editCard):null;
 const duplicate=s.cards.find(c=>norm(c.en)===norm(en)&&norm(c.ex)===norm(ex)&&c!==current);
 if(duplicate)return fail('相同的词和例句已经在自制词卡中，可以直接编辑那张卡。');
 if(current){Object.assign(current,base);closeSheet();editCard=null;toast('词卡已更新');save();render(true);return}
 const card={...base,cat:adding?'题中收藏':'自制词卡',id:'U'+makeID(),created:Date.now()};
 if(adding){
  card.source=cardSource.source;card.line=cardSource.line;
  const t=helpFocus(), flag=card.source+':'+card.line;
  addNote(t,en,flag);
 }else s.draft=null;
 s.cards.unshift(card);s.stars[card.id]=true;save();closeSheet();cardSource=null;toast('词卡已保存，可在护理英语里自测');render(!!adding);
}
function historyRow(a,fromSummary=false){
 const q=Q[a.q];if(!q)return '';
 const why=a.tags.map(i=>tags[i]).join(' · ')||(a.reads.length?'用过读题辅助':a.flags.length?'标记过原句':'');
 const lexicon=a.edition===edition?latest:archived;
 const where=[...new Set([...a.flags,...notedLines(a),...lookupLines(a)].map(k=>{const [id,i]=k.split(':');return (id!==a.q?lexicon[id].time+' ':'')+partName(lexicon[id],i)}))];
 const detail=a.glosses.length||where.length?`<span class="hist-gloss">${enc(where.slice(0,2).join('、'))}${a.glosses.length&&where.length?' · ':''}${enc(a.glosses.slice(0,2).join(' / '))}${where.length>2||a.glosses.length>2?' …':''}</span>`:'';
 return `<div class="historyrow">${btn(`<span class="hist-id ${a.ok?'success':'retry'}">${ic(a.ok?'check':'errors',17)}</span><span class="histcontent"><b>${enc(q.title)} <small>${q.id}</small></b><small>${enc(why||C[q.section].name)} · ${fmtDate(a.date)}</small>${detail}</span>${ic('go',16)}`,'history','histbtn',a.id)}${!fromSummary&&s.resultTab==='todo'?btn('重练','one','soft tinybtn',q.id):''}</div>`
}
function collectLines(attempts){
 const kept=new Map(), rank={'标记原句':1,'生词原句':2,'点词原句':3,'看过设问':4};
 for(const a of attempts){
  const dict=a.edition===edition?latest:archived;
  const targets=[...new Set([...a.flags,...notedLines(a),...lookupLines(a)])];
  if(!targets.length&&a.reads.includes(0))targets.push(a.q+':'+dict[a.q].sentences.length);
  for(const f of targets){
   const [id,k]=f.split(':'),q=dict[id],pair=parts(q)[+k];if(!pair)continue;
   const key=id+'|'+pair[0];
   let kind=a.flags.includes(f)?'标记原句':notedLines(a).includes(f)?'生词原句':lookupLines(a).includes(f)?'点词原句':'看过设问';
   const words=(a.wordNotes||[]).filter(x=>x[0]===f).map(x=>x[1]);
   const checked=(a.lookups||[]).filter(x=>x[0]===f).map(x=>x[1]);
   const item=kept.get(key);
   if(item){
    item.words=[...new Set([...item.words,...words])];
    item.checked=[...new Set([...item.checked,...checked])];
    if(rank[kind]<rank[item.kind]){item.kind=kind;item.aid=a.id}
   }else kept.set(key,{label:id+' · '+partName(q,k),kind,words,checked,en:pair[0],zh:pair[1],ask:+k===q.sentences.length?ask[q.ask]:null,aid:a.id});
  }
 }

 return [...kept.values()].sort((a,b)=>rank[a.kind]-rank[b.kind]);
}
let lineDeck=[],linePos=0;
function openLineReview(){
 const item=lineDeck[linePos];if(!item)return;
 const {label,kind,en,zh,words,checked,ask:prompt,aid}=item;
 const focus=highlight(en,words[0]||checked[0]||'');
 const breakdown=prompt?`<div class="phrases">${prompt.seg.map(([e,z],i)=>`<div class="seg"><i>${i+1}</i><div><b lang="en">${enc(e)}</b><p>${enc(z)}</p></div></div>`).join('')}</div><div class="readtip">${enc(prompt.tip)}</div>`:'';
 openSheet('原句复盘',`<div class="split"><span class="pill">${enc(kind)}</span><small>${linePos+1} / ${lineDeck.length}</small></div>
 <div class="sentence-card"><small>${enc(label)}</small><p class="eng" lang="en">${focus}</p>
 <details><summary>${ic('eye',16)} 看中文${prompt?'和拆句':''} ${ic('down',15)}</summary><p class="zhline">${enc(zh)}</p>${checked.length?`<p class="fine">查过　${checked.map(enc).join(' · ')}</p>`:''}${words.length?`<p class="fine">收藏过　${words.map(enc).join(' · ')}</p>`:''}${breakdown}</details>
 </div>
 <div class="rowactions">${btn('上一句','stepLine','soft',-1,linePos?'':'disabled')}${linePos+1<lineDeck.length?btn('下一句 '+ic('arrow',16),'stepLine','primary',1):btn('完成复盘','close','primary')}</div>
 ${btn('回看这次作答和解析 '+ic('go',15),'history','textlink full view-history',aid)}`,'line-review');
}
function errs(){
 const key=s.resultTab;
 const wrongs=s.history.filter(a=>!a.ok);
 const select=key==='todo'?due.map(id=>last[id]):key==='lang'?s.history.filter(a=>a.reads.length||a.flags.length||a.glosses.length||a.tags.some(t=>t<2)).reverse():key==='all'?[...s.history].reverse():[...wrongs].reverse();
 const list=select.filter(a=>errorFilter===''||a.tags.includes(Number(errorFilter)));
 const ids=[...new Set(list.map(x=>x.q))];
 if(key==='lang')lineDeck=collectLines(list);
 const sbar=tags.map((t,i)=>[i,wrongs.filter(a=>a.tags.includes(i)).length]);
 return `<main class="wrap narrow">
 ${title('错题本','复习答对后移出待复习，保留每次作答。')}
 <div class="panel errortop"><div class="split"><div><span class="muted">待复习</span><big>${due.length}<small> 题</small></big></div>
 ${due.length?btn('复习错题 '+ic('arrow',18),'reviewAll','primary'):btn('去练习 '+ic('arrow',16),'go','soft','bank')}</div>
 <div class="statrow">${sbar.map(([i,n])=>`<div><b>${n}</b><span>${['词汇','句子','判断','计算'][i]}错误</span></div>`).join('')}</div>
 <small>按历次错题的自选标签统计，可多选。</small>
 </div>
 ${tabs([['todo','待复习'],['past','错题历史'],['lang','读题记录'],['all','全部作答']],key,'errorsTab','tabs tab4')}
 <div class="split compact"><select aria-label="按错因筛选" id="err-filter"><option value="">全部标记</option>${tags.map((t,i)=>`<option value="${i}" ${String(i)===errorFilter?'selected':''}>${t}</option>`).join('')}</select>${ids.length?btn('按列表练 '+ids.length+' 题 '+ic('arrow',15),'retryList','textlink',ids.join(',')):''}</div>
 ${key==='lang'&&lineDeck.length?btn(ic('bookmark',20)+'<span><b>原句复盘 · '+lineDeck.length+' 句</b><small>先读英文，再展开中文。标记的句子优先。</small></span>'+ic('go',17),'lineReview','mixbtn full sentence-start'):''}
 ${list.length?`<div class="panel rows">${list.map(a=>historyRow(a)).join('')}</div>`:empty(key==='lang'?'en':'check',errorFilter!==''?'暂无这类标记':key==='todo'?'没有待复习的题目':key==='lang'?'还没有读题记录':'暂无记录',key==='lang'?'查过词的原句、看过的拆句和收藏会出现在这里。':'提交练习后会自动记录结果。',btn('打开题库','go','soft','bank'))}
 ${footer()}</main>`;
}
// Optional local checklist. Nothing here is an official status or an application.
const obaSources={
 "port": "https://www.nursingmidwiferyboard.gov.au/Accreditation/IQNM/Self-check-and-Portfolio/Portfolio",
 "steps": "https://www.nursingmidwiferyboard.gov.au/Accreditation/IQNM/Self-check-and-Portfolio/Steps-after-Self-check",
 "login": "https://www.ahpra.gov.au/Login",
 "cert": "https://www.ahpra.gov.au/Registration/Applying-for-registration/Certifying-Documents",
 "tr": "https://www.ahpra.gov.au/Registration/Applying-for-registration/Translating-Documents",
 "rn": "https://www.nursingmidwiferyboard.gov.au/Accreditation/IQNM/Examination/Registered-nurses",
 "mcq": "https://www.nursingmidwiferyboard.gov.au/Accreditation/IQNM/Examination/Multiple-choice-question-exam",
 "osce": "https://www.nursingmidwiferyboard.gov.au/Accreditation/IQNM/Examination/Objective-structured-clinical-exam",
 "contact": "https://www.ahpra.gov.au/About-Ahpra/Contact-Us/Make-an-Enquiry",
 "reg": "https://www.nursingmidwiferyboard.gov.au/Accreditation/IQNM/Registration/Applying-for-registration",
 "eng": "https://www.nursingmidwiferyboard.gov.au/Registration-Standards/English-language-skills.aspx",
 "cat": "https://www.nclex.com/computerized-adaptive-testing.page",
 "audit": "https://www.nclex.com/test-plans.page",
 "prev": "https://www.nclex.com/prepare.page"
};
const obaKey='nclex.oba.checks.v1';
const obaChecklist=[
 ['profile','确认评估路径和当前任务','核对 Self-check 结果、Orientation Part 1 完成状态和个人页面的截止日。'],
 ['identity','核对身份与姓名','按页面要求准备身份证明。核对护照拼写、联系方式与改名证明（如适用）。'],
 ['award','备齐相关学历证明','逐项比对 Self-check 中的院校、课程、学历名称及颁发的证书。'],
 ['transcript','取得完整成绩单','逐份核对姓名、学年、课程和页数。授予学位和完成课程的日期可能不同。'],
 ['extra','检查有条件的要求','仅在适用时准备额外证据。学历待评估者需原监管机构颁发的原始注册证书副本。如在建立 Portfolio 前 10 年内通过 NCLEX-RN，须上传通过证明。'],
 ['certified','查验认证副本','授权人员须当面核对原件。多页文件还需逐页简签、编号，首页按要求签署认证声明。'],
 ['translation','核对完整英文翻译','非英文文件须附完整译文，核对译者资质、原文认证副本和英文签署声明。'],
 ['review','提交前逐一检查','确认扫描件清晰、页码齐全、原文译文对应。在官方系统内提交后，另存确认信息。']
];
const obaMessage=`Dear IQNM team,

Could you please confirm whether a deadline applies to submitting my RN Portfolio and where I can find it in my dashboard?

The NMBA MCQ webpage refers to completing the exam within 180 days after the Portfolio is established. Page 6 of the RN MCQ Candidate Handbook dated 7 July 2026 refers to registering within 180 days of the dashboard moving to the MCQ stage.

Which event starts the 180-day period in my case, and does it apply to registering with Pearson VUE or sitting the exam? How does this interact with the 90-day ATT validity period?

Thank you for your help.`;
function obaDone(){
 try{
  const a=JSON.parse(localStorage.getItem(obaKey));
  return new Set(obaChecklist.map(r=>r[0]).filter(k=>Array.isArray(a)&&a.includes(k)));
 }catch{return new Set()}
}
function setObaCheck(input){
 const keys=obaDone();
 if(input.checked)keys.add(input.value);else keys.delete(input.value);
 try{
  if(keys.size)localStorage.setItem(obaKey,JSON.stringify([...keys]));
  else localStorage.removeItem(obaKey);
  const n=$('#oba-count',sheet);
  if(n)n.textContent=keys.size+' / '+obaChecklist.length;
 }catch{input.checked=!input.checked;toast('勾选未保存，请检查本机存储权限')}
}
function obaPanel(tab='list'){
 const ref=(title,k)=>link(title,obaSources[k]), done=obaDone();
 const list=`<div class="split oba-status"><h3>Portfolio 自查</h3><small id="oba-count" aria-live="polite">${done.size} / ${obaChecklist.length}</small></div>
 <p class="tiny">仅在本机记录勾选，不进入学习备份。这里不接收证件，也不会向 Ahpra 提交。请按个人页面逐项核对。</p>
 <div class="oba-list">${obaChecklist.map(([id,title,note])=>`<label><input type="checkbox" name="obaCheck" value="${id}" ${done.has(id)?'checked':''}><span><b>${enc(title)}</b><small>${enc(note)}</small></span></label>`).join('')}</div>
 <h3>官方材料说明</h3>
 ${ref('NMBA · Portfolio 文件与审核','port')}
 ${ref('Ahpra · 可认证人员与声明格式','cert')}
 ${ref('Ahpra · 翻译资质与提交要求','tr')}
 ${ref('Ahpra · 官方登录入口（建议用电脑）','login')}
 ${btn('下一步　MCQ 报名与期限 '+ic('go',16),'oba','soft full','exam')}`;
 const exam=`<h3>从 Portfolio 到考试</h3>
 <p>按 Stream B 路径，先完成 Orientation Part 1 与 Portfolio。等 IQNM 页面确认可进入 MCQ 后，再通过页面链接到 Pearson VUE 报名缴费。RN 的 MCQ 使用 NCLEX-RN。</p>
 <p class="warning"><b>官方对 180 天的表述有差异</b><br>NMBA 问答写 Portfolio 建立后 180 天内完成考试。2026 年 7 月 7 日版 RN 手册第 6 页写 IQNM 页面进入 MCQ 阶段后 180 天内完成报名。请尽早向 Ahpra 确认本人起算日和要完成的动作，安排时给实际考试留足时间。</p>
 ${ref('NMBA · MCQ 问答与 180 天说明','mcq')}
 ${ref('NMBA · RN 页面和考生手册（页末）','rn')}
 <h3>ATT 与考试日期</h3><p>Ahpra 确认考试资格后，Pearson VUE 会发出考试授权通知（ATT）。按手册第 9 页，通常要在授权日起 90 天内预约并参加考试，务必核对通知中的起止日期。不要把两个期限相加。</p>
 <p>MCQ 通过后还有澳洲现场 OSCE。后续注册需另满足英语等要求。本站用于 MCQ 读题和判断训练，不办理注册，不预测考试结果。</p>
 ${btn('用英文询问期限 '+ic('go',16),'oba','soft full','ask')}
 ${ref('NMBA · Self-check 后各阶段','steps')}
 ${ref('NMBA · OSCE 与后续时间要求','osce')}
 ${ref('NMBA · 注册申请','reg')}
 ${ref('NMBA · 英语标准','eng')}`;
 const ask=`<h3>询问 Portfolio 和 MCQ 截止日</h3>
 <p>先核对个人通知。若期限不明确，可自行把下面的英文贴到 Ahpra 官方咨询表。类别可选 <span lang="en">IQNM OBA model</span>，职业选 <span lang="en">Nurse</span>。</p>
 <textarea id="oba-text" class="eng" lang="en" readonly rows="10" aria-label="询问期限的英文模板">${enc(obaMessage)}</textarea>
 ${btn('复制英文','copyOba','soft full')}
 <p class="tiny">仅复制文字，不会自动发送。请只在官方渠道填写所需个人信息。</p>
 ${ref('Ahpra · 在线咨询表','contact')}`;
 openSheet('澳洲 OBA · RN',`<div class="prose oba-panel">
 ${tabs([['list','材料核对'],['exam','报名期限'],['ask','英文询问']],tab,'oba')}
 ${tab==='exam'?exam:tab==='ask'?ask:list}
 <p class="tiny">依据公开信息整理 · 2026 年 12 月核对。请以个人通知及官方后续更新为准。</p></div>`,'oba');
}
function showObaLink(){
 if(location.hash!=='#oba')return;
 try{const url=new URL(location.href);url.hash='';history.replaceState(history.state,'',url)}catch{}
 obaPanel();
}

function sources(){
 openSheet('考纲、样题与出处',`<div class="prose">
 <h3>2026 NCLEX-RN 考纲</h3><p>现行版本适用于 2026 年 4 月 1 日至 2029 年 3 月 31 日。按八类 Client Needs 组织 80 道专项题，另有 96 道系统情境题、两组各 6 问的连续病例。</p>
 ${link('NCSBN · 现行考纲与适用日期',sourceHome)}
 ${link('2026 RN Test Plan · 官方 PDF','https://www.nclex.com/files/2026_rn_test-plan.pdf')}
 ${link('官方公开样题与考试预览 · Sample Pack','https://www.nclex.com/prepare.page')}
 ${link('NCSBN · 临床判断测量模型','https://www.nclex.com/clinical-judgment-measurement-model.page')}
 <h3>澳洲 OBA · 注册护士</h3><p>RN 的 MCQ 采用 NCLEX-RN。这里提供英文读题和临床判断练习，后续的 OSCE 为独立的临床考试。本站为独立备考工具，未获 NMBA 或 Ahpra 认可。</p>
 ${btn(ic('list',18)+' Portfolio 清单与报名期限','oba','soft full','list')}
 ${link('NMBA · RN 考试信息与手册',obaSources.rn)}
 ${link('NCSBN · 自适应考试与判定规则',obaSources.cat)}
 ${link('NCLEX · Ahpra 考生专用流程图（2026 PDF）','https://www.nclex.com/files/2026_nclex_info_flyer_aphra.pdf')}
 <h3>原创题库与计分</h3><p>本站为独立中文学习工具，未获 NCSBN 背书。所有情境、设问组合、选项、解析和例句均为学习用途原创编写，非官方真题。逐题参考链接在提交后显示，避免提前提示判断方向。</p>
 <p>共 188 道临床题（152 道单选、36 道多选）。12 种计算类型各 8 组模拟数据，共 96 道换数练习，合计 284 个独立题号。训练计分每题 1 分，多选须全选对且不误选。数值题按题设精度比较数值。本练习不模拟官方部分计分、自适应考试或预测通过率。</p>
 <p>首页首次正确率以各题首次提交为准。综合练习优先未做，其次待复习，最后已答对。「快速练 5 题」首次为入门组合。连续病例按时间顺序逐问展开，复习时只显示截至该步的资料。</p>
 <h3>医学英语与许可</h3>
 <p>系统分类与术语选取参考 Open Resources for Nursing（Open RN）《Medical Terminology》第 2 版。教材公开镜像标注 CC BY 4.0，个别素材依原书标注。此处重新组织词目，中文释义和临床例句另行编写，未复制原书插图或练习。NCLEX 读题短语为本站补充。</p>
 ${link('Medicine LibreTexts · Open RN 第 2 版在线全文',libUrl)}
 ${link('Open RN · Pressbooks 原书入口（部分网络可能受限）',pressUrl)}
 ${link('Creative Commons · CC BY 4.0 许可',ccUrl)}
 <h3>护理资料</h3><p>临床内容参考 OpenStax 护理教材、CDC、NIH、WHO、SCCM 等公开资料。儿科部分另参考墨尔本皇家儿童医院指南。各地实践及机构授权可能不同。</p>
 ${link('OpenStax · Medical-Surgical Nursing','https://openstax.org/books/medical-surgical-nursing/pages/1-introduction')}
 ${link(...refs['p2.4'])}${link(...refs.cdc)}${link(...refs.sepsis26)}${link(...refs.obfl)}
 <p class="warning">仅供备考，未经过独立临床专家逐题审校。用药、处置及剂量请核对最新药品说明、医嘱和当地流程。练习数值不可用于真实患者。</p>
 </div>`,'sources');
}
// Optional reference catalog. Only the local browser sees this data.
// It never travels in a query string, the question bank, or a study backup.
const catalogKey='nclex.reference.local.v1';
let catalogFile=$('#catalog-file');
if(!catalogFile){
 catalogFile=document.createElement('input');catalogFile.type='file';catalogFile.hidden=true;
 catalogFile.accept='application/json,.json';document.body.appendChild(catalogFile)
}
let catalog=null,stagedCatalog=null,catalogQuery='',catalogMax=12;
function validateCatalog(t){
 if(typeof t!=='string'||t.length>1500000)throw Error('size');
 const c=JSON.parse(t);
 const check=ok=>{if(!ok)throw Error('invalid catalog')};
 const textOk=(v,n)=>typeof v==='string'&&v.trim().length>0&&v.length<=n;
 const integer=(n,min,max)=>Number.isSafeInteger(n)&&min<=n&&n<=max;
 const list=(a,n)=>Array.isArray(a)&&a.length<=n;
 check(c?.format==='NCLEX-reference-index-1'&&list(c.files,50)&&integer(c.pdfs,1,c.files.length));
 for(const [f,max] of c.files)check(textOk(f,32)&&integer(max,1,100000));
 const pos=(n,p)=>integer(n,0,c.files.length-1)&&integer(p,1,c.files[n][1]);
 check(list(c.lessons,28)&&c.lessons.length===28);
 for(const r of c.lessons){
  check(list(r,4)&&r.length>0);
  for(const [a,p,b,n,t] of r)check(a<c.pdfs&&b>=c.pdfs&&pos(a,p)&&pos(b,n)&&textOk(t,70));
 }
 check(list(c.alerts,30));
 for(const [i,title,note,url] of c.alerts){
  check(integer(i,1,28)&&textOk(title,80)&&textOk(note,450)&&textOk(url,400));
  const u=new URL(url);
  check(u.protocol==='https:'&&!u.username&&!u.password&&!u.port&&/(^|[.])(nih[.]gov|cdc[.]gov|nclex[.]com|ncsbn[.]org|openstax[.]org|who[.]int)$/.test(u.hostname));
 }
 check(list(c.topics,6000)&&c.topics.length>0);
 for(const [t,rows] of c.topics){
  check(textOk(t,64)&&list(rows,c.files.length)&&rows.length>0);
  for(const [n,values] of rows)check(list(values,10000)&&values.length&&values.every(v=>pos(n,v)));
 }
 return c;
}
try{const raw=localStorage.getItem(catalogKey);if(raw)catalog=validateCatalog(raw)}catch{}
function catalogSettings(){
 const label=catalog?'更新索引':'导入资料索引';
 return `<h3>私人资料索引</h3><p>${catalog?'本机已收录 '+catalog.topics.length+' 个检索词。可查页码、表格行号及课后参考。':'可选。选取配套的资料索引 JSON，在课程复盘时查看对应页码和表格行号。'}</p>
 <p class="tiny">只在此浏览器处理。不上传资料，也不写入学习备份。换设备请单独导入。</p>
 <div class="rowactions catalog-ops">${btn(ic('up',17)+label,'loadCatalog','soft')}${catalog&&!(view==='quiz'&&!currentAttempt())?btn('查资料','catalog','primary'):''}</div>
 ${catalog?btn('移除本机索引','dropCatalogPrompt','textlink danger'):''}`;
}
function catalogEntry(){
 return btn(ic('search',16)+(catalog?'查私人资料':'导入资料索引'),'catalog','textlink');
}
function catalogCard(i){
 if(!catalog||!catalog.lessons[i])return '';
 const rows=catalog.lessons[i],alerts=catalog.alerts.filter(a=>a[0]===i+1);
 return `<section class="catalog-block"><div class="split"><b>本课资料</b>${catalogEntry()}</div>
 ${alerts.map(cautionBlock).join('')}
 ${rows.map(([a,p,b,n,t])=>`<p><b>${enc(t)}</b><small>${enc(catalog.files[a][0])} PDF 第 ${p} 页<br>工作簿 → ${enc(catalog.files[b][0])} 表第 ${n} 行</small></p>`).join('')}
 <p class="fine">同一主题，PDF 和表格选一种查阅即可。请核实资料中的临床结论。</p></section>`;
}
function cautionBlock([i,title,note,url]){
 return `<div class="catalog-note"><b>第 ${i} 课　${enc(title)}</b><p>${enc(note)}</p>${exlink('核对原始依据',enc(url))}</div>`;
}
function compactNumbers(values){
 const v=[...new Set(values)].sort((a,b)=>a-b),spans=[];
 for(let i=0;i<v.length;i++){
  let a=v[i],b=a;
  while(i+1<v.length&&v[i+1]===b+1){b=v[++i]}
  spans.push(a===b?a:String(a)+'–'+b);
 }
 return spans.join('、');
}
function catalogResults(){
 if(!catalog)return '';
 const text=norm(catalogQuery);
 if(!text)return `<p class="fine">输入关键词查 PDF 页码和工作表行号。目录标出词语出现的位置，不校验原文中的每个结论。</p>
 <div class="chipset catalog-chips">${['digoxin','UAP','哮喘','胰岛素','卒中','heparin'].map(x=>btn(x,'searchCatalog','chip',x)).join('')}</div>
 <div class="catalog-warning">${catalog.alerts.length?'资料核对':''}</div>${catalog.alerts.map(cautionBlock).join('')}`;
 const hits=catalog.topics.filter(([w])=>norm(w).includes(text)).sort(([a],[b])=>Number(norm(b)===text)-Number(norm(a)===text)||a.length-b.length);
 const alerts=catalog.alerts.filter(([,t,z])=>norm(t+z).includes(text));
 const cards=hits.slice(0,catalogMax).map(([w,values],num)=>{
  const vol=(pdf)=>values.filter(([k])=>pdf===(k<catalog.pdfs)).map(([k,ls])=>`<p><b>${enc(catalog.files[k][0])}</b>${compactNumbers(ls)}</p>`).join('');
  const a=vol(true),b=vol(false);
  return `<details class="catalog-hit" ${num===0?'open':''}><summary>${enc(w)}${ic('down',15)}</summary>
  ${a?'<h4>PDF 页码</h4>'+a:''}${b?'<h4>Excel 工作表行号</h4>'+b:''}</details>`
 }).join('');
 return `<p class="fine">${hits.length?'匹配 '+hits.length+' 个关键词。打开自己的原文件，按下方数字定位。':'索引里没有匹配的关键词，试试中英文名称或更短的词。'}</p>${alerts.map(cautionBlock).join('')}${cards}${hits.length>catalogMax?btn('查看更多','moreCatalog','soft full'):''}`;
}
function showCatalog(){
 if(!catalog)return openSheet('私人资料索引',`<div class="prose"><h3>把课后复盘和自己的资料对应起来</h3><p>选择随私人指南提供的索引 JSON 文件。导入后会在每课完成时显示对应的 PDF 页码和 Excel 行号。也可以输入中英文关键词查找。</p><p>此功能完全可选。无需上传 PDF、Excel 或答题记录。索引只保存在当前浏览器，换设备后要单独导入。</p><div class="rowactions">${btn('暂不导入','close','soft')}${btn('选择索引文件','loadCatalog','primary')}</div></div>`,'catalogInfo');
 if(view==='quiz'&&!currentAttempt())return;
 catalogQuery='';catalogMax=12;
 openSheet('查私人资料',`<label class="search"><span>${ic('search',18)}</span><input type="search" id="catalog-query" aria-label="检索自己的资料" placeholder="中英文关键词或药名" maxlength="64" autocomplete="off"></label><div id="catalog-results">${catalogResults()}</div>`,'catalog');
}
function searchLocal(v){
 const target=$('#catalog-query');if(!target||!catalog)return;
 if(v!==undefined){catalogQuery=v;target.value=v;catalogMax=12}
 $('#catalog-results').innerHTML=catalogResults();
}
catalogFile.addEventListener('change',async()=>{
 const file=catalogFile.files[0];catalogFile.value='';if(!file)return;
 const initial=sheetState;
 try{
  if(file.size>1500000)throw Error('too large');
  const c=validateCatalog(await file.text());
  if(!sheet.open||sheetState!==initial)return;
  stagedCatalog=c;
  openSheet('核对资料索引',`<div class="prose"><p>包含 ${c.pdfs} 份 PDF 的页码、${c.files.length-c.pdfs} 张工作表的行号和 ${c.topics.length} 个检索词。</p><p>${catalog?'替换本机的上一个资料索引。':''}不会更改练习进度、错题、自制卡或任何原文件。请只导入你信任的文件。</p><div class="rowactions">${btn('取消','close','soft')}${btn('保存在本机','saveCatalog','primary')}</div></div>`,'catalogConfirm');
 }catch{toast('请选择配套的私人资料索引 JSON 文件')}
});
function commitCatalog(c){
 try{
  if(c)localStorage.setItem(catalogKey,JSON.stringify(c));
  else localStorage.removeItem(catalogKey);
 }catch{return toast('索引无法保存，请检查浏览器存储空间')}
 catalog=c;stagedCatalog=null;closeSheet();render(true);toast(c?'已保存在本机，课后可查页码':'本机资料索引已移除');
}

function settings(){
 openSheet('设置与备份',`<div class="prose">
 <h3>英文阅读字号</h3>
 ${tabs([['1','标准'],['1.12','大字'],['1.25','特大']],String(s.textScale),'textScale')}
 <p class="eng setting-example" lang="en">Which finding requires immediate follow-up?</p>
 <h3>点词查义</h3><p>在题目上点英文看本句词义，点字母或右侧圆圈、方框作答。提交前点过的词和原句会出现在「读题记录」，点「一键制卡」才会加入词本。可在题干上方关闭查词，恢复整行选答案。</p><p>电脑上用 Tab 进入原句，按左右键移到相邻词，回车查词。在查词窗口按 C 制卡，Esc 关闭。回到答题页后 A 至 E 仍用于选答案。</p>
 <h3>学习记录</h3><p class="storeline">${ic('lock',17)} ${enc(statusText())}</p>
 <p>已完成 ${done} 道独立题，共 ${s.history.length} 次作答、${s.cards.length} 张自制卡。无登录、无云同步，答题记录和卡片不上传。不同设备、浏览器、网址或主屏幕安装环境可能各有一份。清除网站数据、使用隐私浏览或卸载可能丢失记录。</p>
 <div class="rowactions">${btn(ic('save',17)+' 导出备份','export','primary')}${btn(ic('up',17)+' 导入备份','import','soft')}</div>
 <p class="tiny">建议先导出，再在另一设备或主屏幕版导入。导入前会预览内容，可合并历史与词卡，保留当前设备的设置。备份为本地 JSON 文件。</p>
 ${catalogSettings()}
 <h3>手机主屏幕与离线</h3>
 <p id="offline-state">${isFile?'当前为本地单文件版。题库和词卡已内嵌，文件移动或重命名后存储可能变化，建议定期导出。':cached?'应用和题库已缓存。外部参考资料及部分设备的语音功能仍需要联网。':'本页打开后即可使用预置内容。首次联网加载后，支持的 HTTPS 浏览器会缓存应用。可在这里再次查看缓存状态。'}</p>
 <p>iPhone 用 Safari 打开，点分享 → 添加到主屏幕。安卓用 Chrome 菜单 → 添加到主屏幕或安装应用。建议固定从同一入口使用。</p>
 ${s.run?`<h3>练习中</h3>${[s.run,...s.paused].map(r=>`<div class="split setting-run"><span>${resumeInfo(r)}</span>${btn('结束','stopPrompt','textlink',r.id)}</div>`).join('')}`:''}
 <h3>关于</h3><p>NCLEX 练习簿 · 2026.12.15 学习计划版。学习辅助仅用内置释义和解析，无需 API 密钥。发音由设备语音功能提供，无法发音时请检查英文语音包。</p>${btn('查看考纲、计分与许可 '+ic('go',15),'sources','textlink')}
 </div>`,'settings');
}
function backup(){
 const b=new Blob([JSON.stringify({app:'NCLEX-Book-ZH',created:new Date().toISOString(),study:s},null,2)],{type:'application/json'});
 const u=URL.createObjectURL(b),a=document.createElement('a');a.href=u;a.download='NCLEX-学习备份-'+new Date().toLocaleDateString('sv-SE')+'.json';
 document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),45000);toast('已生成备份，请确认浏览器下载或保存');
}
const validId=id=>typeof id==='string'&&/^[a-zA-Z0-9_-]{3,60}$/.test(id)&&!['toString','constructor','prototype','__proto__'].includes(id);
function cleanBackup(raw){
 const doc=JSON.parse(raw);
 if(doc.app!=='NCLEX-Book-ZH'||doc.study?.version!==1)throw 0;
 const o=doc.study,b=init(), arr=Array.isArray;
 const check=ok=>{if(!ok)throw 0};
 const str=(x,max)=>{check(typeof x==='string'&&x.length<=max);return x};
 const positive=v=>Number.isSafeInteger(v)&&v>=0;
 const time=v=>positive(v)&&v<9e15;
 const bool=v=>typeof v==='boolean';
 const allowed=(v,a)=>arr(v)&&v.every(t=>a.includes(t));
 const enumFlags=t=>arr(t)&&t.every(f=>typeof f==='string'&&/^[ASCD]\d{1,2}-\d\d:\d{1,2}$/.test(f)&&has(Q,f.split(':')[0])&&(parts(latest[f.split(':')[0]])[+f.split(':')[1]]||parts(archived[f.split(':')[0]])[+f.split(':')[1]]));
 const eFields=a=>{
  check(allowed(a.reads,[0,1,2])&&enumFlags(a.flags)&&arr(a.glosses));
  const result={reads:a.reads,flags:a.flags,glosses:a.glosses.map(w=>str(w,160))};
  if(a.trial){
   const t=a.trial,q=Q[a.q||a.ids?.[a.pos]];
   check(q&&allowed(t.picks,q.ops.map((_,i)=>i))&&new Set(t.picks).size===t.picks.length);
   check(t.field===null?t.picks.length>0:q.calc&&typeof t.field==='string'&&t.field.length<24&&normalizeAnswer(t.field));
   result.trial={picks:t.picks,field:t.field};
  }
  if(a.lookups!==undefined){
   const dict=a.edition===edition?latest:archived;
   check(arr(a.lookups)&&a.lookups.every(x=>{
    if(!arr(x)||x.length!==2||!enumFlags([x[0]])||typeof x[1]!=='string'||!x[1].length||x[1].length>180)return false;
    const [qid,index]=x[0].split(':');
    return parts(dict[qid])[+index]?.[0]?.includes(x[1]);
   }));
   result.lookups=a.lookups;
  }
  if(a.wordNotes!==undefined){
   check(arr(a.wordNotes)&&a.wordNotes.every(x=>arr(x)&&x.length===2&&enumFlags([x[0]])&&typeof x[1]==='string'&&x[1].length<=160));
   result.wordNotes=a.wordNotes;
  }
  return result;
 };
 check(arr(o.cards)&&arr(o.history)&&o.cards.length<20000&&o.history.length<=60000);
 b.cards=o.cards.map(c=>{
 check(validId(c.id)&&c.id.startsWith('U')&&time(c.created)&&(!c.source||has(Q,c.source)));
 const w={id:c.id,cat:c.source?'题中收藏':'自制词卡',en:str(c.en,150),zh:str(c.zh,300),ex:str(c.ex,1800),created:c.created};
 if(c.source){w.source=c.source;w.line=Number(c.line)||0}
 check(w.en&&w.zh&&w.ex&&norm(w.ex).includes(norm(w.en)));
 return w;
 });
 const cardSet=new Set([...vocab,...b.cards].map(c=>c.id));
 check(cardSet.size===200+b.cards.length);
 b.history=o.history.map(a=>{
 check(validId(a.id)&&time(a.date)&&has(Q,a.q)&&bool(a.ok)&&validId(a.run));
 const q=Q[a.q],indices=q.ops.map((_,i)=>i),good=correctOf(q);
 check(allowed(a.tags,[0,1,2,3])&&allowed(a.picks,indices)&&new Set(a.picks).size===a.picks.length);
 check(a.field===null||q.calc&&typeof a.field==='string'&&a.field.length<24&&normalizeAnswer(a.field));
 const ok=a.field===null?a.picks.length===good.length&&a.picks.every(i=>good.includes(i)):Number(a.field)===Number(q.calc.good);
 return {edition:a.edition===edition?edition:1,id:a.id,q:q.id,run:a.run,date:a.date,mode:str(a.mode,36),picks:a.picks,field:a.field,ok,tags:a.tags,...eFields(a)};
 });
 const historyIndex=index(b.history);
 check(Object.keys(historyIndex).length===b.history.length);
 for(const id of cardSet){
  if(o.stars?.[id]===true)b.stars[id]=true;
  const r=o.ratings?.[id];if(r&&time(r.time)&&bool(r.needs)&&positive(r.times)&&positive(r.miss))b.ratings[id]={time:r.time,times:r.times,miss:r.miss,needs:r.needs};
 }
 function run(r){
  check(r&&validId(r.id)&&arr(r.ids)&&r.ids.length&&r.ids.length<=284&&r.ids.every(i=>has(Q,i)));
  check(positive(r.pos)&&r.pos<r.ids.length&&arr(r.results)&&[r.pos,r.pos+1].includes(r.results.length));
  check(r.results.every((id,i)=>validId(id)&&historyIndex[id]?.q===r.ids[i]));
  const q=Q[r.ids[r.pos]];
  check(allowed(r.picks,q.ops.map((_,i)=>i))&&bool(r.mode)&&(!r.section||has(C,r.section)));
  return {edition:r.edition===edition?edition:1,ids:r.ids,name:str(r.name,90),kind:str(r.kind,40),id:r.id,pos:r.pos,section:r.section||'',results:r.results,picks:r.picks,field:str(r.field,24),mode:r.mode,at:Number(r.at)||0,...eFields(r)}
 }
 b.run=o.run?run(o.run):null;b.paused=arr(o.paused)?o.paused.map(run):[];
 if(o.cardRun&&arr(o.cardRun.list)&&o.cardRun.list.every(id=>cardSet.has(id))&&positive(o.cardRun.i)&&o.cardRun.i<=o.cardRun.list.length&&positive(o.cardRun.known)&&arr(o.cardRun.again)&&o.cardRun.again.every(id=>cardSet.has(id)))b.cardRun={list:o.cardRun.list,i:o.cardRun.i,known:o.cardRun.known,revealed:!!o.cardRun.revealed,again:o.cardRun.again};
 if(o.draft)b.draft={en:str(o.draft.en,150),zh:str(o.draft.zh,300),ex:str(o.draft.ex,1800)};
 return b;
}
function mergeBackup(){
 const b=importCandidate;if(!b)return;
 const unique=(a,b)=>Array.from(new Map([...b,...a].map(x=>[x.id,x])).values());
 const old=JSON.stringify(s);
 s.history=unique(s.history,b.history).sort((a,b)=>a.date-b.date);
 s.cards=unique(s.cards,b.cards).sort((a,b)=>b.created-a.created);
 Object.assign(s.stars,b.stars);
 for(const [id,r] of Object.entries(b.ratings))if((s.ratings[id]?.time||0)<r.time)s.ratings[id]=r;
 const runs=unique([s.run,...s.paused].filter(Boolean),[b.run,...b.paused].filter(Boolean)).sort((a,b)=>b.at-a.at);
 const newest=new Map();
 for(const r of runs.concat([b.run,...b.paused,s.run,...s.paused].filter(Boolean))){
  const cur=newest.get(r.id);
  if(!cur||cur.results.length<r.results.length||cur.results.length===r.results.length&&cur.at<r.at)newest.set(r.id,r)
 }
 const active=[...newest.values()].filter(r=>r.results.length===r.ids.length||!s.history.some(a=>a.run===r.id&&!r.results.includes(a.id))).sort((a,b)=>b.at-a.at);
 s.run=active.shift()||null;s.paused=active;
 s.draft??=b.draft;s.cardRun??=b.cardRun;
 if(!save()){s=restored(old);measure();closeSheet();render();toast('无法保存合并内容，已保留原记录');return}
 measure();importCandidate=null;go('home');toast('备份合并完成，重复记录已去除');
}
file.addEventListener('change',async()=>{
 const f=file.files[0];file.value='';if(!f)return;
 try{
  if(f.size>16*1024*1024)throw 0;
  const b=cleanBackup(await f.text());importCandidate=b;
  openSheet('导入预览',`<p>备份有 ${b.history.length} 次作答、${b.cards.length} 张自制卡，${b.run?'包含未完成的练习':'没有未完成的练习'}。</p><p class="muted">按编号合并，保留当前已有记录。同一条记录若有不同的编辑，优先保留本机内容。请只导入自己的备份。</p><div class="rowactions">${btn('取消','close','soft')}${btn('确认合并','merge','primary')}</div>`,'import');
 }catch{toast('文件格式不匹配，请选择本应用导出的 JSON 备份。')}
});
function go(page,top=true){
 closeSheet();editCard=null;cardSource=null;
 if((page==='quiz'&&!s.run)||(page==='summary'&&!s.summary))page='home';
 if(page==='history'&&!attemptById(reviewAttempt))page='errors';
 if(page==='words'&&!s.cardRun)page='en';
 if(page!=='words'&&s.cardRun?.i>=s.cardRun?.list.length)s.cardRun=null;
 if(page!=='en'&&page!=='words'){search='';limitWords=24;unmasked.clear()}
 if(view!==page&&top&&!isFile){
  try{
   const target={book:true,page,review:page==='history'?reviewAttempt:null,round:page==='quiz'?s.run?.id:null,summary:page==='summary'?s.summary?.id:null};
   const replace=(['quiz','summary','history','words'].includes(view)&&page!=='history');
   if(replace)history.replaceState(target,'');else history.pushState(target,'');
  }catch{}
 }
 view=page;s.lastPage=page==='history'?'errors':page;save();render(!top);
}
function render(preserve=false){
 const pos=window.scrollY;
 const forQuiz=['quiz','history'].includes(view);
 const record=view==='history'?attemptById(reviewAttempt):s.run;
 Q=forQuiz&&record&&record.edition!==edition?archived:latest;
 document.documentElement.style.setProperty('--eng-scale',String(s.textScale));
 const page={home,study:studyPage,bank,en:enPage,errors:errs,create:newCardPage,quiz:()=>quiz(false),history:()=>quiz(true),summary:resultPage,words:testPage}[view]||home;
 document.body.classList.toggle('answering',forQuiz);
 const notices=`<div id="storage-note" class="alert" ${stored?'hidden':''}>当前只能暂存本次记录，请先导出备份。${btn('导出','export','textlink')}</div><div id="updated-note" class="alert" ${dataChanged?'':'hidden'}>其他窗口保存了进度。${btn('载入最新记录','reload','textlink')}</div>`;
 shell.innerHTML=notices+(forQuiz?page():head()+page()+nav(true));
 if(!preserve)window.scrollTo(0,0);else window.scrollTo(0,pos);
}
function editOne(id){
 const w=s.cards.find(c=>c.id===id);if(!w)return;
 editCard=id;cardSource=null;openSheet('编辑词卡',formCard(w),'edit')
}
function tap(action,v,b,event){
 const r=s.run;
 if(dataChanged&&!['reload','export','close'].includes(action))return toast('另一个窗口已保存，请先载入最新记录。');
 switch(action){
 case 'reload':location.reload();break;
 case 'go':if(v==='errors'){s.resultTab='todo';errorFilter=''}go(v);break;
 case 'close':closeSheet();editCard=null;cardSource=null;break;
 case 'sources':sources();break;
 case 'oba':obaPanel(v||'list');break;
 case 'copyOba':copyText('#oba-text','英文已复制');break;
 case 'settings':settings();break;
 case 'textScale':s.textScale=Number(v);save();render(true);settings();break;
 case 'export':backup();break;
 case 'import':file.click();break;
 case 'merge':mergeBackup();break;
 case 'bankTab':s.bankTab=v;save();render(true);break;
 case 'catalog':showCatalog();break;
 case 'loadCatalog':catalogFile.click();break;
 case 'saveCatalog':if(stagedCatalog&&sheetState==='catalogConfirm')commitCatalog(stagedCatalog);break;
 case 'dropCatalogPrompt':openSheet('移除本机索引？',`<p>只清除这个浏览器里的资料页码索引。原文件、进度和词卡不受影响。</p><div class="rowactions">${btn('取消','settings','soft')}${btn('移除索引','dropCatalog','primary warnbtn')}</div>`,'catalogRemove');break;
 case 'dropCatalog':if(sheetState==='catalogRemove')commitCatalog(null);break;
 case 'searchCatalog':searchLocal(v);break;
 case 'moreCatalog':catalogMax+=12;searchLocal();break;
 case 'study':chooseLesson(v);break;
 case 'lessonList':openLessons();break;
 case 'lessonPick':closeSheet();chooseLesson(v);break;
 case 'lessonStart':lessonSession(+v);break;
 case 'lessonReport':reportWindow(+v);break;
 case 'allLines':lineDeck=collectLines(courseState().flatMap(r=>r.answered));linePos=0;openLineReview();break;
 case 'lessonLines':lineDeck=collectLines(courseState()[+v].answered);linePos=0;openLineReview();break;
 case 'copyStudy':copyText('#report-text','小结已复制');break;
 case 'lessonTerm':{const [i,pos,show]=v.split(':').map(Number);studyReading(i,pos,!!show);break}
 case 'lessonRetry':{const row=courseState()[+v];if(row?.misses.length)startRun(row.misses,'第 '+(+v+1)+' 课错题','review');else toast('这课没有待复习题');break}
 case 'unseenMix':{
  const unseen=qs.filter(q=>!q.time&&!last[q.id]),clinical=unseen.filter(q=>!q.calc);
  const pool=clinical.length?clinical:unseen;
  if(pool.length)startRun(shuffled(pool.map(q=>q.id)).slice(0,6),'继续未做题','mix');
  else if(due.length)startRun(due.slice(0,6),'错题复习','review');
  else startMix('AS',6);
  break}
 case 'quick':startMix('AS',5,true);break;
 case 'mix':mixOptions();break;
 case 'lookup':lookUp(v||undefined);break;
 case 'one':{
  const q=Q[v];if(!q)return;
  if(q.time&&byChapter[q.section].some(p=>p.id<v&&!last[p.id]))return startChapter(q.section);
  startRun([v],v+' · 单题练习','single',q.section);break}
 case 'course':startChapter(v);break;
 case 'allChapter':startChapter(v,true);break;
 case 'unseen':startRun(byChapter[v].filter(q=>!last[q.id]).map(q=>q.id),C[v].name,C[v].type==='C'?'case':'chapter',v);break;
 case 'stopPrompt':openSheet('结束这轮练习？',`<p>本轮未提交的选项将被清除，已提交的题目和错因仍会保留。</p><div class="rowactions">${btn('保留','settings','soft')}${btn('结束本轮','stopRun','primary',v)}</div>`);break;
 case 'stopRun':clearRun(v);go('bank');break;
 case 'resume':resume(Number(v)||0);break;
 case 'exit':if(r?.ids.length===r?.results.length&&r)clearRun(r.id);if(r?.kind==='lesson')chooseLesson(lessonOfRun(r));else if(r?.kind==='review'){s.resultTab='todo';go('errors')}else go('home');break;
 case 'pick':{
  if(!r||currentAttempt())return;
  const q=currentQ(),n=+v,p=r.picks,yes=p.includes(n);
  r.picks=isMulti(q)?(yes?p.filter(x=>x!==n):p.concat(n)):[n];
  r.at=Date.now();save();
  document.querySelectorAll('.option').forEach((el,i)=>{el.classList.toggle('picked',r.picks.includes(i));$('.pick-letter',el).setAttribute('aria-pressed',String(r.picks.includes(i)));$('.choicebox',el).innerHTML=r.picks.includes(i)?ic('check',15):''});
  $('[data-do=grade]').disabled=!ready(q,r);break}
 case 'calcmode':if(!r||currentAttempt())return;r.mode=!r.mode;s.fieldMode=r.mode;save();render(true);break;
 case 'grade':grade();break;
 case 'next':next();break;
 case 'finish':{
  if(!s.summary)return go('home');
  const miss=s.summary.results.map(attemptById).filter(a=>a&&!a.ok&&due.includes(a.q)).map(a=>a.q);
  s.summary=null;
  if(v==='retry'&&miss.length)startRun(miss,'复习本轮错题','review');
  else if(v==='new')startMix();else go('home');break}
 case 'help':openHelp(Number(v));break;
 case 'earlierHelp':openHelp(2,v,0);break;
 case 'helpTab':if(help)openHelp(Number(v),help.qid);break;
 case 'termScope':if(help)openHelp(1,help.qid,null,v);break;
 case 'wordMark':{
  const [id,i]=v.split(':');openHelp(2,id,+i);
  const line=sheet.querySelectorAll('.linebox')[+i];if(line)line.scrollIntoView({block:'center'});
  break}
 case 'flag':{
  const t=helpFocus();if(!t)return;
  t.flags=t.flags.includes(v)?t.flags.filter(k=>k!==v):t.flags.concat(v);
  save();render(true);
  if(sheet.open&&help){const [id,i]=v.split(':');for(const el of sheet.querySelectorAll('.flagbtn'))if(el.dataset.v===v)el.outerHTML=flagBtn(id,+i)}
  break}
 case 'toggleWords':{
  const open=$('.earlier')?.open;
  s.tapWords=!tapOn();save();render(true);
  if(open&&$('.earlier'))$('.earlier').open=true;
  $('.read-switch').focus({preventScroll:true});
  break}
 case 'define':defineAt(v,b,event?.target?.closest('[data-part]')?.dataset.part);break;
 case 'swapWord':if(peek?.word){peek.active=peek.active===peek.phrase?peek.word:peek.phrase;logReading(helpFocus(),1,[peek.source+':'+peek.line,peek.active.en]);showDefinition();$('#sheet-title').setAttribute('tabindex','-1');$('#sheet-title').focus({preventScroll:true})}break;
 case 'quickCard':quickCard();break;
 case 'editLookup':editLookup();break;
 case 'saveTerm':saveTerm(Number(v),b);break;
 case 'tag':{
  const a=helpFocus();if(!a?.q)return;
  a.tags=a.tags.includes(+v)?a.tags.filter(i=>i!==+v):a.tags.concat(+v);
  save();render(true);break}
 case 'errorsTab':s.resultTab=v;errorFilter='';save();render(true);break;
 case 'lineReview':linePos=0;openLineReview();break;
 case 'stepLine':linePos=Math.max(0,Math.min(lineDeck.length-1,linePos+Number(v)));openLineReview();break;
 case 'history':reviewHistory(v);break;
 case 'listBack':go(previousList);window.scrollTo(0,listScroll);break;
 case 'retryList':startRun(v.split(',').filter(x=>Q[x]),'列表复习','review');break;
 case 'reviewAll':startRun([...due],'错题复习','review');break;
 case 'daily':daily();break;
 case 'manualFrom':manualFrom(v);break;
 case 'tapWord':takeWord(+v);break;
 case 'clearPick':pickedWord=-1;$('.tap-letters',sheet).querySelectorAll('button').forEach(b=>b.classList.remove('active'));$('#card-form',sheet).elements.en.value='';$('#card-form',sheet).elements.zh.value='';break;
 case 'mine':s.wordMode='mine';s.cat='';search='';go('en');break;
 case 'edit':editOne(v);break;
 case 'confirmDelete':openSheet('删除这张词卡？',`<p>${enc(cardById(v).en)} 将从自制卡、收藏和自测中删除，题目记录仍保留。</p><div class="rowactions">${btn('取消','edit','soft',v)}${btn('删除词卡','delete','primary warnbtn',v)}</div>`);break;
 case 'delete':s.cards=s.cards.filter(w=>w.id!==v);delete s.stars[v];delete s.ratings[v];if(s.cardRun?.list.includes(v))s.cardRun=null;editCard=null;save();closeSheet();render(true);toast('已删除词卡');break;
 case 'wordMode':s.wordMode=v;s.cat='';limitWords=24;search='';unmasked.clear();save();render(true);break;
 case 'clearWords':s.wordMode='all';s.cat='';limitWords=24;search='';save();render(true);break;
 case 'nclexTerms':s.cat=s.cat==='NCLEX 读题短语'?'':'NCLEX 读题短语';s.wordMode='all';search='';limitWords=24;save();render(true);break;
 case 'moreWords':limitWords+=24;$('#word-list').innerHTML=wordList();break;
 case 'hideZh':s.hideZh=!s.hideZh;unmasked.clear();save();$('#word-list').innerHTML=wordList();break;
 case 'reveal':unmasked.add(v);b.outerHTML=`<p class="meaning">${enc(cardById(v).zh)}</p>`;break;
 case 'star':{
  if(s.stars[v])delete s.stars[v];else s.stars[v]=true;
  save();const dailyOpen=sheetState==='daily';render(true);if(dailyOpen)daily();toast(s.stars[v]?'已加入收藏':'已从收藏移除');break}
 case 'speak':{
  if(!('speechSynthesis' in window))return toast('当前设备没有可用的英文语音');
  const t=new SpeechSynthesisUtterance(cardById(v).en);t.lang='en-US';t.rate=.88;
  t.onerror=e=>{if(!['interrupted','canceled'].includes(e.error))toast('暂时无法朗读，请检查设备语音包')};
  speechSynthesis.cancel();speechSynthesis.speak(t);break}
 case 'test':startTest();break;
 case 'testOne':startTest(v);break;
 case 'flip':s.cardRun.revealed=true;save();render(true);break;
 case 'rate':rateCard(v==='yes');break;
 case 'again':s.cardRun={list:s.cardRun.again,i:0,known:0,again:[],revealed:false};save();render();break;
 case 'endTest':s.cardRun=null;go('en');break;
 case 'resetCards':s.cardRun=null;s.wordMode='all';s.cat='';search='';go('en');break;
 }
}
document.addEventListener('click',e=>{const b=e.target.closest('button[data-do],.lookup-hit');if(b&&!b.disabled)tap(b.dataset.do,b.dataset.v,b,e)});
document.addEventListener('submit',e=>{
 e.preventDefault();if(dataChanged)return;
 const form=e.target;
 if(form.id==='mixform'){const f=new FormData(form);startMix(f.get('scope'),Number(f.get('count')))}
 if(form.id==='card-form')cardFormSave(form);
});
document.addEventListener('change',e=>{
 const el=e.target;
 if(el.name==='obaCheck'&&sheetState==='oba')return setObaCheck(el);
 switch(el.id){
 case 'category':s.cat=el.value;limitWords=24;save();render(true);break;
 case 'err-filter':errorFilter=el.value;render(true);break;
 case 'q-section':lookUp(el.value);break;
 case 'src-part':manualFrom(cardSource.source+':'+el.value);break;
 }
});
document.addEventListener('input',e=>{
 const el=e.target;
 if(el.id==='catalog-query'){searchLocal(el.value);return}
 if(el.id==='findword'){search=el.value;limitWords=24;$('#word-list').innerHTML=wordList();const b=$('.wordsTop [data-do=test]');if(b)b.disabled=!orderedCards().length}
 if(el.id==='answer-field'&&s.run&&!currentAttempt()){
  s.run.field=el.value;s.run.at=Date.now();save();const readyNow=ready(currentQ(),s.run);$('[data-do=grade]').disabled=!readyNow;
  $('#numhint').textContent=el.value&&!readyNow?'请输入有效数字，小数用点分隔。':'只填数值，按题目要求取舍。';
 }
 if(el.form?.id==='card-form'&&!sheet.open&&view==='create'){const form=new FormData(el.form);s.draft={en:form.get('en'),zh:form.get('zh'),ex:form.get('ex')};save()}
});
document.addEventListener('keydown',e=>{
 if(e.ctrlKey||e.metaKey||e.altKey||e.isComposing||e.defaultPrevented)return;
 if(sheet.open){
  if(sheetState==='define'&&!e.repeat&&e.key.toLowerCase()==='c'){
   e.preventDefault();$('.peek [data-do=quickCard]',sheet)?.click();
  }
  return;
 }
 if(e.target.matches('.lookup-hit')){
  if(e.key==='Enter'||e.key===' '){e.preventDefault();if(!e.repeat)e.target.click();return}
  if(['ArrowRight','ArrowLeft'].includes(e.key)){
   const nodes=Array.from(e.target.closest('.read-line').querySelectorAll('.lookup-hit'));
   const x=nodes[nodes.indexOf(e.target)+(e.key==='ArrowRight'?1:-1)];
   if(x){e.preventDefault();e.target.tabIndex=-1;x.tabIndex=0;x.focus()}
   return;
  }
 }
 if(view!=='quiz'||currentAttempt()||e.repeat)return;
 if(e.target.id==='answer-field'){if(e.key==='Enter'){e.preventDefault();e.target.blur();grade()}return}
 if(/^[a-eA-E]$/.test(e.key)){const n=letters.indexOf(e.key.toUpperCase());$('[data-do=pick][data-v="'+n+'"]')?.click()}
});
if(!isFile&&window.isSecureContext&&'serviceWorker' in navigator){
 navigator.serviceWorker.register('./sw.js',{scope:'./'}).then(()=>navigator.serviceWorker.ready).then(async()=>{
  const cacheKeys=await caches.keys();
  const base=new URL('./',location.href);
  const own=cacheKeys.find(n=>n.startsWith('nclex-zh-'+base.pathname+'@'));
  if(own){
   const cache=await caches.open(own);
   const hits=await Promise.all(['index.html','app.js','style.css'].map(path=>cache.match(new URL(path,base).href)));
   cached=hits.every(Boolean);
   if(cached&&sheetState==='settings'){const p=$('#offline-state');if(p)p.textContent='应用和题库已缓存。外部参考资料及部分设备的语音功能仍需要联网。'}
  }
 }).catch(()=>{cached=false});
}
if('scrollRestoration'in history)history.scrollRestoration='manual';
window.addEventListener('popstate',e=>{
 if(!e.state?.book||dataChanged)return;
 closeSheet();
 const dest=e.state;
 let page=dest.page;
 if(page==='history')reviewAttempt=dest.review;
 if(page==='quiz'&&s.run?.id!==dest.round)page='bank';
 if(page==='summary'&&s.summary?.id!==dest.summary)page='home';
 go(page,false);window.scrollTo(0,0);
});
view=['home','study','bank','en','errors','create','words','quiz','summary'].includes(s.lastPage)?s.lastPage:'home';
const lessonLink=new URLSearchParams(location.search).get('study');
if(lessons.length&&lessonLink&&(lessonLink==='today'||/^(?:[1-9]|1\d|2[0-8])$/.test(lessonLink))){
 chosenLesson=lessonLink==='today'?nextLesson():Number(lessonLink)-1;
 view='study';s.lastPage='study';s.lessonView=chosenLesson;save();
 try{const url=new URL(location.href);url.searchParams.delete('study');history.replaceState(null,'',url)}catch{}
}
if(view==='study'&&!lessons.length)view='home';
if(view==='study'&&chosenLesson<0&&lessons[s.lessonView])chosenLesson=s.lessonView;
if((view==='quiz'&&!s.run)||(view==='summary'&&!s.summary))view='home';
if(view==='words'&&!s.cardRun)view='en';
if(!isFile){
 try{history.replaceState({book:true,page:view,round:s.run?.id,summary:s.summary?.id},'')}catch{}
}
render();
showObaLink();window.addEventListener('hashchange',showObaLink);
})();
