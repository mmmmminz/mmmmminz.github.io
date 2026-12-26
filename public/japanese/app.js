'use strict';
(() => {
const $ = selector=>document.querySelector(selector)
const main=$('main'), modal=$('#modal')
const paths={
 home:'M3 10 12 3l9 7v10a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1z',
 grid:'M4 3.5h6v6H4zM14 3.5h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z',
 cards:'M3 8 6 21l8-2 M8 4l12-1 1 14-12 1zM12 8l5-.4M12 12l3-.25',
 phones:'M3 17v-5a9 9 0 0 1 18 0v5M3 14a1 1 0 0 1 1-1h2a1 1 0 0 1 1 1v5a1 1 0 0 1-1 1H5a2 2 0 0 1-2-2zM21 14a1 1 0 0 0-1-1h-2a1 1 0 0 0-1 1v5a1 1 0 0 0 1 1h1a2 2 0 0 0 2-2z',
 book:'M12 5C9 3 5 3 2 4v15q5-1.8 10 1 5-2.8 10-1V4q-5-1.7-10 1v15',
 review:'M5 5a2 2 0 0 1 2-2h12v18H7a2 2 0 0 1-2-2zM5 19q0-2 2-2h12M10 3v7l2.5-2L15 10V3',
 gear:'M10 2h4l.7 2.4 2 .9 2.3-1.1 2 3.5-1.9 1.7q.4 1.6.1 3.1l2.1 1.8-2 3.6-2.6-.9-2 1.1-.6 2.9H10l-.7-2.6-2.3-1.3-2.4.8-2-3.4 2.1-2Q4.4 11 5 9.5L3 7.7l2-3.5 2.5 1.1 2-1zM15.5 11.6a3.5 3.5 0 1 1-7 0 3.5 3.5 0 0 1 7 0',
 timer:'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0M12 6.7V12l3.6 2.2',
 arrow:'M4 12h16m-7-7 7 7-7 7', chevron:'m9 5 7 7-7 7',down:'m5 9 7 7 7-7',
 back:'M20 12H4m7-7-7 7 7 7',close:'M5 5l14 14m0-14L5 19',check:'m4 12 5 5L20 6',
 calendar:'M5 5h14q2 0 2 2v12q0 2-2 2H5q-2 0-2-2V7q0-2 2-2M3 10h18M8 3v4M16 3v4M8 14h.3M12 14h.3M16 14h.3M8 17h.3M12 17h.3',
 volume:'M3 9h4l5-4v14l-5-4H3zM15.5 8a5.8 5.8 0 0 1 0 8M18.6 5a10 10 0 0 1 0 14',
 star:'m12 2 3 6.4 7 .9-5.1 5 .9 7-5.8-3.2-6.3 3.2 1.2-7-5-5 7-1z',
 refresh:'M20 10a8 8 0 0 0-14-4L3 9M3 4v5h5M4 14a8 8 0 0 0 14 4l3-3m0 5v-5h-5',
 bars:'M5 20v-7m7 7V4m7 16V9',
 search:'M17 10a7 7 0 1 1-14 0 7 7 0 0 1 14 0m-2 5 6 6',
 route:'M9 6a3 3 0 1 1-6 0 3 3 0 1 1 6 0M21 18a3 3 0 1 1-6 0 3 3 0 1 1 6 0M10 6h7a3 3 0 1 1 0 6H7a3 3 0 1 0 0 6h7',
 play:'M6 4v16l14-8z',stop:'M5 5h14v14H5z',repeat:'M5 6h15l-3-3m3 3-3 3M20 13v2a3 3 0 0 1-3 3H4l3-3m-3 3 3 3M4 11V9q0-3 3-3',
 upload:'M3 16v3q0 2 2 2h14q2 0 2-2v-3M12 16V3m-5 5 5-5 5 5',
 download:'M3 16v3q0 2 2 2h14q2 0 2-2v-3M12 3v13m-5-5 5 5 5-5',
 bookmark:'M5 4q0-1 1-1h12q1 0 1 1v17l-7-5-7 5z',
}
const ic=(name,n=20)=>`<svg aria-hidden="true" width="${n}" height="${n}" viewBox="0 0 24 24" fill="${['play','stop'].includes(name)?'currentColor':'none'}" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="${paths[name]}"/></svg>`
const art=(n,cls='')=>`<span class="art ${cls}" style="background-position:${[0,50,100][n%3]}% ${[0,50,100][Math.floor(n/3)]}%" aria-hidden="true"></span>`
const pad=n=>String(n).padStart(2,'0')
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const go=hash=>{if(location.hash==='#'+hash)route();else location.hash=hash}
const shuffle=arr=>{
 const copy=arr.slice()
 for(let i=copy.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[copy[i],copy[j]]=[copy[j],copy[i]]}
 return copy
}
const btn=(type,label,args='',cls='soft')=>`<button class="${cls}" data-action="${type}" ${args}>${label}</button>`
const ib=(type,icon,label,args='',cls='icon')=>btn(type,ic(icon),`aria-label="${label}" title="${label}" ${args}`,cls)
const link=(url,label,cls='')=>`<a class="${cls}" href="#${url}">${label}</a>`
const primary=(url,label)=>link(url,label+ic('arrow',18),'primary')
const segment=(items,name,value)=>`<div class="segment">${items.map((v,i)=>btn(name,v,`data-n="${i}" aria-pressed="${i===value}"`,i===value?'active':'')).join('')}</div>`
const stages=[
 ['五十音入门','平假名、片假名与发音规则',window.kanaLessons],
 ['日常入门','寒暄、自我介绍与日常问答',window.basic[0]],
 ['基础会话','动词、形容词与场景对话',window.basic[1]],
 ['生活进阶','动词变形、请求与经历',window.improve[0]],
 ['表达提高','复杂句型、观点与礼貌表达',window.improve[1]]
]
const lessons=stages.flatMap((s,stage)=>s[2].map(l=>({...l,stage})))
const all=[...lessons,...window.reading]
const L=lessons.length
const vocab={}, questions={}
all.forEach((l,i)=>{
 l.id=i
 l.duration=i===0?8:i<L?i<15?8:i<30?10:15:l.level*4+3
 l.words.forEach((w,j)=>{vocab[i+'w'+j]=w})
 if(i<17)l.examples.forEach((w,j)=>{vocab[i+'e'+j]=w})
 l.quiz.forEach((q,j)=>{questions[i+'q'+j]=q})
})
const settingsKey='hiyori-ja:1'
const day=(offset=0)=>{
 const d=new Date()
 d.setDate(d.getDate()+offset)
 return d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate())
}
const defaults=()=>({version:1,done:[],days:{},last:0,reviews:{},saved:[],rate:0.85,roman:true})
let state=defaults(),memory=false
function normalize(s){
 if(!s||s.version!==1||!Array.isArray(s.done)||!Array.isArray(s.saved)||!s.days||!s.reviews)throw Error()
 const entries=(obj,test)=>Object.fromEntries(Object.entries(obj).filter(([k,v])=>test(k,v)))
 const dateOK=k=>/^\d{4}-\d\d-\d\d$/.test(k)
 return {version:1,done:[...new Set(s.done.filter(i=>Number.isInteger(i)&&all[i]))],
   last:Number.isInteger(s.last)&&lessons[s.last]?s.last:0,
   saved:[...new Set(s.saved.filter(k=>typeof k==='string'&&Object.hasOwn(vocab,k)))],
   days:entries(s.days,(k,v)=>dateOK(k)&&Number.isSafeInteger(v)&&v>=0),
   reviews:entries(s.reviews,(k,v)=>Object.hasOwn(questions,k)&&v&&Number.isInteger(v.step)&&v.step>=0&&v.step<4&&dateOK(v.date)),
   rate:[0.7,0.85,1].includes(s.rate)?s.rate:0.85,roman:s.roman!==false}
}
try{const raw=localStorage.getItem(settingsKey);if(raw)state=normalize(JSON.parse(raw))}catch{memory=true}
function save(){
 try{localStorage.setItem(settingsKey,JSON.stringify(state));memory=false}catch{memory=true;toast('浏览器限制了存储，请在离开前导出进度。')}
}
function activity(){state.days[day()]=(state.days[day()]||0)+1;save()}
const completed=()=>state.done.filter(x=>x<L).length
const due=()=>Object.keys(state.reviews).filter(id=>state.reviews[id].date<=day())
const current=()=>{
 const unfinished=lessons.findIndex((_,i)=>!state.done.includes(i))
 return unfinished===-1?0:!state.done.includes(state.last)?state.last:unfinished
}
let toastTime
function toast(msg){
 const node=$('#toast');node.textContent=msg;node.hidden=false;clearTimeout(toastTime)
 toastTime=setTimeout(()=>node.hidden=true,4100)
}
function showModal(title,html){
 modal.innerHTML=`<div class="row"><h2 id="modal-title">${title}</h2>${ib('close','close','关闭')}</div>${html}`
 if(!modal.open)modal.showModal()
}
const synth=window.speechSynthesis
let utterance,voiceTimer,voiceSeq=0
const voices=()=>synth?.getVoices().filter(v=>/^ja\b/i.test(v.lang.replace('_','-')))||[]
voices()
function stop(){
 voiceSeq++;clearTimeout(voiceTimer)
 if(utterance)synth?.cancel()
 utterance=null
 document.querySelectorAll('.speaking').forEach(e=>e.classList.remove('speaking'))
}
function say(text,button){
 const active=button?.classList.contains('speaking')
 stop()
 if(active)return
 const seq=voiceSeq
 const noVoice=()=>{
   if(seq!==voiceSeq)return
   stop()
   if(session?.mode==='listen'&&$('#listen-prompt')){
     $('#listen-prompt').textContent=session.items[session.pos].reading
     $('#listen-prompt').hidden=false
   }
   toast('未能播放，请在设备上启用日语语音，或先看注音练习。')
 }
 if(!synth||!window.SpeechSynthesisUtterance||(!voices().length&&synth.getVoices().length))return noVoice()
 // Standalone は and へ are syllables, not topic/direction particles.
 const reading=({'は':'ハ','へ':'ヘ','を':'オ','ヲ':'オ','歯':'ハ'})[text]||text
 const prepared=reading.replaceAll('何ですか','なんですか').replaceAll('何と','なんと')
    .replaceAll('窓が開いて','窓があいて').replaceAll('雨が降り','雨がふり')
    .replaceAll('空港行き','空港ゆき').replaceAll('に開きます','にあきます')
    .replaceAll('ない方は','ないかたは').replaceAll('きた方に','きたかたに')
    .replaceAll('会場に入れない','会場にはいれない').replaceAll('希望の方は','希望のかたは')
    .replaceAll('五分差し','ごふん差し').replaceAll('十分ほど','じゅっぷんほど')
 const u=utterance=new SpeechSynthesisUtterance(prepared)
 const voice=voices().find(v=>v.localService)||voices()[0]
 if(voice)u.voice=voice
 u.lang='ja-JP';u.rate=state.rate
 button?.classList.add('speaking')
 voiceTimer=setTimeout(noVoice,4200)
 u.onstart=()=>{if(seq===voiceSeq)clearTimeout(voiceTimer)}
 u.onerror=noVoice
 u.onend=()=>{if(seq===voiceSeq){clearTimeout(voiceTimer);button?.classList.remove('speaking');utterance=null}}
 try{synth.speak(u)}catch{noVoice()}
}
const speak=(txt,cls='icon sound')=>ib('speak','volume','朗读',`data-say="${esc(txt)}"`,cls)
const navItems=[['home','home','学习首页','首页'],['kana','grid','五十音图','五十音'],['words','cards','词汇练习','词汇'],['read','phones','听读训练','听读'],['review','review','复习本','复习本']]
function nav(page){
 const active=['lesson','quiz'].includes(page)?'home':page==='story'?'read':page
 $('nav').innerHTML=navItems.map(([dest,icon,name,short])=>`<a href="#${dest}" ${dest===active?'aria-current="page"':''}>${ic(icon,18)}<span class="desktop">${name}</span><span class="mobile">${short}</span>${dest==='review'&&due().length?'<i class="dot"></i>':''}</a>`).join('')
 $('.tools').innerHTML=ib('settings','gear','学习设置')+`<span class="vline"></span>`+btn('stats',art(8),'aria-label="学习记录" title="学习记录"','avatar')
}
function streak(){
 let n=0,start=state.days[day()]?0:1
 while(state.days[day(-start-n)])n++
 return n
}
function week(){
 const weekday=(new Date().getDay()+6)%7
 return `<div class="week">${[...'一二三四五六日'].map((w,i)=>{
   const date=day(i-weekday),count=state.days[date]
   return `<div class="${i===weekday?'today ':''}${count?'studied':''}" title="${date} · 答题 ${count||0} 次"><span>${w}</span><b>${count?ic('check',17):Number(date.slice(-2))}</b></div>`
 }).join('')}</div>`
}
function metrics(){
 return `<div class="metrics"><div><b>${streak()}</b> 天<small>连续学习</small></div><div><b>${completed()}</b> 课<small>已学课程</small></div><a href="#review"><b>${due().length}</b> 题<small>待复习 ${ic('chevron',12)}</small></a></div>`
}
function stats(){
 const count=Object.values(state.days)
 showModal('学习记录',`${metrics()}${week()}<div class="statlist">${[['累计学习',count.length+' 天'],['累计答题',count.reduce((a,b)=>a+b,0)+' 次'],['课程进度',completed()+' / '+L+' 课'],['完成听读',state.done.length-completed()+' / '+window.reading.length+' 篇'],['收藏词条',state.saved.length+' 条']].map(([a,b])=>`<div class="row"><span>${a}</span><b>${b}</b></div>`).join('')}</div><p class="note">每次答题都会记录在当天。进度保存在当前浏览器。</p>${btn('settings','设置与进度备份','','soft full')}`)
}
function settings(){
 showModal('学习设置',`<h3>朗读语速</h3>${segment(['0.7× 慢速','0.85× 标准','1× 原速'],'rate',[0.7,0.85,1].indexOf(state.rate))}<p class="note">朗读使用设备的日语语音。${voices().length?'当前可用 '+voices().length+' 个日语声音。':'如果听不到，请先在系统中添加日语语音。'}</p>${btn('speak',ic('volume',17)+' 试听「こんにちは」','data-say="こんにちは"','textbtn red')}<div class="row setting"><b>课文与词汇显示罗马字</b><input type="checkbox" aria-label="显示罗马字" id="roman" ${state.roman?'checked':''}></div><h3>学习进度</h3><p class="note">${memory?'当前浏览器无法保存，请及时导出。':'进度仅存于此浏览器。换设备或清除浏览器数据前，请导出备份。'}</p><div class="actions">${btn('export',ic('download',16)+' 导出进度')+btn('import',ic('upload',16)+' 导入进度')}</div>`)
}
function download(){
 const a=document.createElement('a')
 a.download='hiyori-'+day()+'.json';a.href=URL.createObjectURL(new Blob([JSON.stringify(state)],{type:'application/json'}))
 a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)
}
let pending
$('#file').onchange=async e=>{
 const file=e.target.files[0];e.target.value=''
 if(!file)return
 try{
    if(file.size>2000000)throw Error()
    pending=normalize(JSON.parse(await file.text()))
    showModal('导入学习进度',`<p>备份中有 ${pending.done.length} 项已完成内容、${pending.saved.length} 个收藏词条。导入后会覆盖本机的学习进度。</p><div class="actions">${btn('close','取消')+btn('confirm','确认覆盖','','primary')}</div>`)
 }catch{showModal('无法导入','<p>请选择从日和日语导出的 JSON 备份文件。</p>')}
}
function progress(n,max){return `<div class="track"><i style="width:${100*n/max}%"></i></div>`}
function stageCard([name,desc,items],i){
 const start=lessons.findIndex(l=>l.stage===i), n=items.filter((_,j)=>state.done.includes(start+j)).length
 const active=lessons[current()].stage===i&&completed()<L
 return `<details class="stage panel" id="s${i}"><summary>
 ${art(i)}<span class="stage-text"><small>阶段 ${pad(i+1)}</small><strong>${name}${active?'<em>当前</em>':''}</strong><span>${desc}</span></span>
 <span class="amount"><span><b>${n}</b> / ${items.length} 课</span>${progress(n,items.length)}</span>${ic('chevron',18)}
 </summary><div class="outline">${items.map(({title},j)=>{
    const k=start+j,done=state.done.includes(k)
    return link('lesson/'+k,`<span class="status">${done?ic('check',16):k===current()?ic('play',12):pad(k+1)}</span><span>${title}</span><small>${done?'已完成':lessons[k].duration+' 分钟'}</small>${ic('chevron',15)}`,done?'done':k===current()?'now':'')
 }).join('')}</div></details>`
}
let dailyOffset=0
function daily(){
 const sayings=[...lessons.slice(20,40).map(l=>l.examples[0]),...lessons.slice(40).map(l=>l.examples[1])]
 const line=sayings[(Math.floor(Date.parse(day())/86400000)+dailyOffset)%sayings.length]
 return `<div class="row"><h3>每日一句</h3>${ib('nextline','refresh','换一句')}</div>${art(5)}<div class="dailyQuote"><b lang="ja">${line[0]}</b>${speak(line[0])}</div><div class="dailyReading">${line[0]!==line[1]?line[1]:''}<span class="roman">${line[2]}</span></div><p>${line[3]}</p>`
}
function home(){
 const i=current(),l=lessons[i],verb=completed()===L?'重新学习':state.days[day()]||state.last||state.done.length?'继续学习':'开始学习'
 main.innerHTML=`<section class="hero">
 <div class="copy"><div class="eyebrow">${ic('book',18)} 今日课程 <i></i> 第 ${pad(i+1)} 课</div>
 <h1 class="${l.title.length>7?'long':''}">${i?l.title:'从<span lang="ja">「あ」</span>开始'}</h1>
 <p>${l.goal}</p><div class="actions">${primary('lesson/'+i,verb)}<span class="time">${ic('timer',16)} 约 ${l.duration} 分钟</span></div></div></section>
 <div class="layout"><section class="path"><div class="row sectionHead"><h2>学习路线</h2><span>共 5 个阶段 · ${L} 课</span></div>
 ${stages.map(stageCard).join('')}</section>
 <aside><section class="panel stats"><div class="row"><h2>学习记录</h2>${btn('stats',ic('calendar',17)+' 本周','title="查看详细记录"','textbtn')}</div>${metrics()}${week()}</section>
 <section class="panel daily">${daily()}</section>
 ${due().length?link('review',ic('review')+' 复习今天的 '+due().length+' 道错题'+ic('arrow'),'soft full'):''}
 </aside></div>`
}

const back=(to='home',label='学习首页')=>link(to,ic('back',17)+label,'back')
const lessonUrl=id=>(id<L?'lesson/':'story/')+id
const labelFor=id=>id<L?'第 '+pad(id+1)+' 课':'听读 '+pad(id-L+1)
const top=(heading,sub,pic)=>`<div class="subhead"><div><h1>${heading}</h1><p>${sub}</p></div>${art(pic)}</div>`
const lineBlock=([jp,kana,r,cn],attrs='')=>`<div class="jptext" ${attrs}><b lang="ja">${jp}</b>${jp!==kana?`<span lang="ja">${kana}</span>`:''}<span class="roman">${r}</span><span class="translation">${cn}</span></div>`
const favorite=key=>ib('favorite','bookmark',state.saved.includes(key)?'取消收藏':'收藏',`data-key="${key}" aria-pressed="${state.saved.includes(key)}"`,'icon fav')
const wordbox=(key,source=false)=>{
 const w=vocab[key],id=parseInt(key),kana=id<17&&key.includes('w')
 return `<div class="wordbox">${speak(/[一-龥]/.test(w[0])?w[1]:w[0])}<div><b lang="ja">${w[0]}</b> ${!kana&&w[0]!==w[1]?`<span lang="ja">${w[1]}</span>`:''}<span class="roman">${w[2]}</span><div class="meaning">${w[3]}</div>${source?link(lessonUrl(id),labelFor(id)+' · '+all[id].title,'source'):''}</div>${favorite(key)}</div>`
}
const tips=l=>`<div class="tips">${l.tips.map((t,i)=>`<div><i>${i+1}</i><p>${t}</p></div>`).join('')}</div>`
function lesson(id){
 const l=all[id], story=id>=L,kana=id<17
 if(!story&&!state.done.includes(id)){state.last=id;save()}
 const action=story?'理解测验':'随堂测验'
 const body=`<section class="panel sheet">
 <div class="row"><h2>${story?'听读原文':kana?'跟读例词':'例句跟读'}</h2>${btn('playall',ic('play',14)+' 连续播放',`data-id="${id}"`,'textbtn red')}</div>
 <div class="actions toggles">${story?btn('text','隐藏原文','','thin'):''}${btn('translation',story?'显示翻译':'隐藏翻译','','thin')+btn('readings','隐藏注音','','thin')}</div>
 <div class="examples ${story?'no-cn':''}">${l.examples.map((x,j)=>`<div class="ex"><small>${pad(j+1)}</small>${lineBlock(x)}${speak(x[0])}</div>`).join('')}</div>
 </section>`
 main.innerHTML=`<article class="narrow">
 <div class="row">${story?back('read','听读训练'):back()}${btn('settings',ic('gear',16)+' 朗读与注音','','textbtn')}</div>
 <div class="subhead lessonHeading"><div><div class="eyebrow">${story?levels[l.level]:stages[l.stage][0]} · ${labelFor(id)}${state.done.includes(id)?' · 已完成':''}</div><h1>${l.title}</h1><p>${l.goal}</p></div>${art(story?7:l.stage)}</div>
 ${story?body:''}
 <section class="panel sheet"><div class="row"><h2>${story?'读懂这段话':'本课要点'}</h2><small class="time">${ic('timer',15)} 约 ${l.duration} 分钟</small></div>${tips(l)}</section>
 <section class="panel sheet"><div class="row"><h2>${kana?'点读假名':'本课词汇'}</h2><div class="actions">${kana?btn('trace','练写',`data-id="${id}"`,'textbtn red'):''}${btn('practice',ic('cards',16)+' 词卡',`data-id="${id}"`,'textbtn red')}</div></div>
 ${kana?`<div class="letters">${l.words.map(([jp,h,r,other])=>btn('speak',`<b lang="ja">${jp}</b><span class="roman">${r}</span><small lang="ja">${other}</small>${ic('volume',15)}`,`data-say="${h}"`,'letter')).join('')}</div>`:`<div class="wordgrid">${l.words.map((_,j)=>wordbox(id+'w'+j)).join('')}</div>`}
 </section>
 ${story?'':body}
 <section class="panel sheet row bottomcard"><div><h2>${action}</h2><p class="note">${l.quiz.length} 道题 · 答错的题会自动加入复习本</p></div>${primary('quiz/'+id,'开始答题')}</section>
 <div class="row pager">${id>0&&id!==L?link(lessonUrl(id-1),ic('back',16)+(story?'上一篇':'上一课')):'<span></span>'}${all[id+1]&&id!==L-1?link(lessonUrl(id+1),(story?'下一篇':'下一课')+ic('arrow',16)):''}</div></article>`
}
let script=0,soundGroup=0,hideRoma=false
const kanaGroups=[[0,11],[11,16],[16,27]]
function kanaPage(){
 const [start,end]=kanaGroups[soundGroup]
 const rows=window.kanaTable.slice(start,end)
 main.innerHTML=`<article class="narrow">${top('五十音图','点按假名听发音，试试关掉罗马字再读一遍。',0)}
 <section class="panel sheet kanaPanel"><div class="row controls">${segment(['平假名','片假名'],'script',script)}${segment(['清音','浊音与半浊音','拗音'],'sounds',soundGroup)}</div>
 <div class="row controls"><label><input type="checkbox" id="hideRoma" ${hideRoma?'checked':''}> 隐藏罗马字</label><div class="actions">${btn('trace','练写','','thin')+btn('kanaQuiz','看字辨音','','thin')+btn('listen',ic('phones',16)+' 听音选字','','thin red')}</div></div>
 <div class="chart ${hideRoma?'hide-roma':''}">${['a','i','u','e','o'].map(r=>`<span>${r}</span>`).join('')}
 ${rows.map(row=>row.map(c=>!c?'<div class="blank"></div>':btn('speak',`<b lang="ja">${c[script]}</b><span>${c[2]}</span>`,`data-say="${c[0]}"`,'letter')).join('')).join('')}</div>
 <p class="note">${['を作助词时读 o，输入法可打 wo。ん单独占一拍。','じ和ぢ、ず和づ在现代标准语中通常分别同音。','小写的ゃ、ゅ、ょ与前面的假名合读一拍。'][soundGroup]}</p>
 </section></article>`
}
const levels=['全部','起步','基础','进阶']
let readLevel=0
function readPage(){
 main.innerHTML=`${top('听读训练','从三句话的小故事到生活短文。先听一遍，再逐句跟读。',5)}
 ${segment(levels,'level',readLevel)}
 <div class="storygrid">${window.reading.map((l,j)=>{
    if(readLevel&&readLevel!==l.level)return ''
    const id=L+j
    return link('story/'+id,`<div class="row"><span class="tag">${levels[l.level]} · ${pad(j+1)}</span>${state.done.includes(id)?ic('check'):ic('chevron',18)}</div><h3>${l.title}</h3><p>${l.goal}</p><small>${l.examples.length} 句　·　${l.quiz.length} 道理解题</small>`,'panel story')
 }).join('')}</div>`
}
let wordStage=0,wordFilter='',wordLimit=24
function wordKeys(){
 let keys=wordStage===6?state.saved.slice().reverse():Object.keys(vocab).filter(k=>{
  const id=parseInt(k)
  return wordStage===5?id>=L:id<L&&lessons[id].stage===wordStage
 })
 const q=wordFilter.trim().toLowerCase()
 if(q)keys=keys.filter(key=>vocab[key].some(s=>s.toLowerCase().includes(q)))
 return keys
}
function wordList(){
 const keys=wordKeys()
 $('#wordList').innerHTML=keys.length?`<div class="wordgrid list">${keys.slice(0,wordLimit).map(k=>wordbox(k,true)).join('')}</div>${keys.length>wordLimit?btn('more','加载更多','','soft full'):''}`:empty(wordStage===6&&!wordFilter?'点按词条右侧的书签，就可以在这里复习。':'没有匹配的词条，换个关键词试试。')
 $('#wordcount').textContent=keys.length+' 个词条'
 $('#startWords').disabled=!keys.length
}
function wordsPage(){
 main.innerHTML=`${top('词汇练习','选择一个阶段，先回忆意思，再翻开词卡核对。',7)}
 <section class="panel sheet"><div class="row controls">
 <select id="wordStage" aria-label="词汇范围">${[...stages.map(s=>s[0]),'听读训练','我的收藏'].map((n,i)=>`<option value="${i}" ${wordStage===i?'selected':''}>${n}</option>`).join('')}</select>
 <label class="search">${ic('search',18)}<input aria-label="搜索当前范围的词汇" id="search" type="search" placeholder="搜索日语、罗马字或中文" value="${esc(wordFilter)}"></label>
 </div><div class="row controls"><span id="wordcount"></span>${btn('flash',ic('cards',17)+' 开始词卡练习','id="startWords"','primary')}</div><div id="wordList"></div></section>`
 wordList()
}
function empty(msg,action=''){return `<div class="empty">${art(8)}<p>${msg}</p>${action}</div>`}
let reviewTab=0
function reviewPage(){
 const keys=Object.keys(state.reviews).sort((a,b)=>state.reviews[a].date.localeCompare(state.reviews[b].date))
 const selected=reviewTab===1?keys:due()
 main.innerHTML=`<article class="narrow">${top('复习本','答错的题会自动收录。答对后，依次隔 1、3、7 天再练一次。',6)}
 <section class="panel sheet"><div class="row controls">${segment(['待复习 '+due().length,'全部错题 '+keys.length,'收藏词条 '+state.saved.length],'reviewTab',reviewTab)}
 ${selected.length?btn('retry','开始复习'+ic('arrow',16),'','primary'):''}</div>
 ${selected.length?selected.map(key=>`<div class="reviewitem"><small>${labelFor(parseInt(key))} · ${state.reviews[key].date<=day()?'今天复习':state.reviews[key].date+' 复习'}</small><div class="row"><b>${questions[key][0]}</b>${link(lessonUrl(parseInt(key)),'回顾原文'+ic('chevron',14),'textbtn')}</div></div>`).join(''):empty(keys.length?'本次复习完成，下次复习日期为 '+state.reviews[keys[0]].date+'。':'暂时没有错题。完成一课的随堂测验后，错题会出现在这里。',primary('lesson/'+current(),'去学习'))}
 </section></article>`
}
let session=null
function newSession(mode,items,title,from,id){
 stop()
 session={mode,items,title,from,id,pos:0,correct:0,answered:false,flipped:false}
 if(!items.length){session=null;return}
 if(mode==='quiz'||location.hash==='#practice')drawQuestion()
 else go('practice')
}
function buildQuiz(keys){return keys.map(key=>{const [prompt,answers,why]=questions[key];return {key,prompt,answer:answers[0],choices:shuffle(answers),why}})}
function startKana(listen){
 const [a,b]=kanaGroups[soundGroup],pool=window.kanaTable.slice(a,b).flat().filter(Boolean)
 const items=shuffle(pool).slice(0,10).map(([h,k,r])=>{
   const ans=listen?[h,k][script]:r
   const alternatives=shuffle([...new Set(pool.filter(v=>v[2]!==r).map(v=>listen?v[script]:v[2]))]).slice(0,3)
   return {prompt:listen?'听发音，选出对应假名':[h,k][script],answer:ans,choices:shuffle([ans,...alternatives]),why:h+' 和 '+k+' 都读 '+r+'。',reading:r,say:h}
 })
 newSession(listen?'listen':'kana',items,listen?'听音选字':'看字辨音','kana')
}
function startFlash(keys,from){
 const items=shuffle(keys).slice(0,20).map(key=>({key,word:vocab[key]}))
 newSession('flash',items,'词卡练习',from)
}
function drawQuestion(){
 stop()
 const {mode,items,pos,title,from,flipped}=session
 const it=items[pos]
 if(!it)return finish()
 const part=mode==='flash'?`<div class="flashword"><h1 lang="ja">${it.word[0]}</h1>${speak(/[一-龥]/.test(it.word[0])?it.word[1]:it.word[0])}${flipped?lineBlock(it.word):''}</div>
 ${flipped?`<div class="actions center">${btn('forgot','再练一次')+btn('knew','记住了'+ic('check',17),'','primary')}</div>`:btn('flip','翻开词卡','','primary full')}`:
 `<h2 class="question ${mode==='kana'?'bigger':''}">${it.prompt}</h2>
 ${mode==='listen'?`<div class="listen">${speak(it.say,'icon sound large')}<span>点按听发音</span><b id="listen-prompt" hidden></b>${btn('hint','查看罗马字','','textbtn')}</div>`:''}
 <div class="choices">${it.choices.map((v,i)=>btn('answer',`<i>${'ABCD'[i]}</i><span>${v}</span>`,`data-n="${i}"`,'choice')).join('')}</div><div id="feedback" aria-live="polite"></div>`
 main.innerHTML=`<article class="narrow exercise"><div class="row">${back(from,'退出练习')}<small>${pos+1} / ${items.length}</small></div>
 ${progress(pos+1,items.length)}<section class="panel sheet"><div class="eyebrow">${title}</div>${part}</section></article>`
 window.scrollTo(0,0)
}
function answer(n){
 if(!session||session.answered)return
 const {items,pos}=session,it=items[pos],ok=it.choices[n]===it.answer
 session.answered=true
 stop()
 if(ok)session.correct++
 document.querySelectorAll('.choice').forEach((b,i)=>{
    b.disabled=true
    if(it.choices[i]===it.answer)b.classList.add('right')
    else if(i===n)b.classList.add('wrong')
 })
 if(it.key){
   const old=state.reviews[it.key]
   if(!ok)state.reviews[it.key]={step:0,date:day()}
   else if(old&&old.date<=day()){
      if(old.step>=3)delete state.reviews[it.key]
      else state.reviews[it.key]={step:old.step+1,date:day([1,3,7][old.step])}
   }
 }
 activity()
 $('#feedback').innerHTML=`<div class="feedback ${ok?'good':''}"><b>${ok?'答对了':'正确答案为「'+it.answer+'」'}</b><p>${it.why}</p>${!ok&&it.key?'<small>已加入复习本</small>':''}</div>${btn('next',(pos===items.length-1?'查看结果':'下一题')+ic('arrow',16),'','primary full')}`
 $('#feedback').scrollIntoView({block:'nearest',behavior:'smooth'})
}
function finish(){
 const {mode,items,from,correct,id}=session
 const quiz=mode==='quiz',flash=mode==='flash',pass=correct>=Math.ceil(items.length*2/3)
 if(quiz&&pass&&!state.done.includes(id)){state.done.push(id);if(id<L-1&&!state.done.includes(id+1))state.last=id+1;save()}
 const title=quiz?(pass?(id<L?'本课完成':'听读完成'):'再练一遍吧'):flash?'词卡练习完成':'练习完成'
 const failed=items.filter(it=>it.forgot).map(it=>it.key)
 session.failed=failed
 const next=quiz&&pass&&all[id+1]&&id!==L-1?primary(lessonUrl(id+1),id<L?'学习下一课':'阅读下一篇'):''
 main.innerHTML=`<article class="narrow"><section class="panel sheet result">${art(quiz&&!pass?8:6)}
 <h1>${title}</h1><p>${flash?'记住':'答对'} ${correct} / ${items.length} ${flash?'个词条':'题'}</p>
 <p class="note">${quiz&&!pass?'本课需要答对 '+Math.ceil(items.length*2/3)+' 题才能完成。错题已加入复习本。':quiz&&correct<items.length?'错题已加入复习本。':mode==='review'?'已更新下次复习时间。':flash&&failed.length?'可以再练一遍刚才没记住的词。':''}</p>
 <div class="actions center">${link(from,quiz?'回顾原文':'返回','soft')}${btn('again',flash&&failed.length?'再练未记住的词':'再练一次','',next?'soft':'primary')}${next}</div>
 ${quiz&&due().length?link('review','去复习错题'+ic('arrow',16),'back'):''}</section></article>`
 window.scrollTo(0,0)
}


// Keep the practice sheet local. Coordinates use the 600 px backing canvas.
let writing=[],letterIndex=0,guide=true
function trace(){
 const [jp,r]=writing[letterIndex]
 showModal('假名练写',`<div class="row tracebar">${ib('prevChar','back','上一个假名')}
 <span lang="ja">${jp} · ${r} ${speak(jp)}</span>
 ${ib('nextChar','arrow','下一个假名')}</div>
 <div class="paper"><span lang="ja" class="${jp.length===2?'pair':''}" ${guide?'':'hidden'}>${jp}</span>
 <canvas width="600" height="600" aria-label="可用手指、触控笔或鼠标描写的练字格"></canvas></div>
 <div class="row inkTools">${btn('guide',guide?'隐藏字样':'显示字样','','thin')+btn('undo','撤销一笔','','thin')+btn('clear','清空','','thin')}</div>
 <p class="note">用手指或鼠标沿浅色字样描写，再隐藏字样默写。切换假名后会清空笔迹。</p>`)
 const canvas=$('canvas'),ctx=canvas.getContext('2d')
 let pointer=null,strokes=[]
 function ink(){
    ctx.clearRect(0,0,600,600);ctx.lineWidth=15;ctx.strokeStyle='#273b49';ctx.lineCap='round';ctx.lineJoin='round'
    for(const line of strokes){
      ctx.beginPath();ctx.moveTo(...line[0])
      for(const pt of line)ctx.lineTo(...pt)
      ctx.stroke()
    }
 }
 function mark(e){
    const box=canvas.getBoundingClientRect()
    strokes.at(-1).push([(e.clientX-box.left)*600/box.width,(e.clientY-box.top)*600/box.height]);ink()
 }
 canvas.onpointerdown=e=>{
    if(pointer!==null)return
    pointer=e.pointerId;canvas.setPointerCapture(pointer);strokes.push([]);mark(e)
 }
 canvas.onpointermove=e=>{if(pointer===e.pointerId)mark(e)}
 canvas.onlostpointercapture=()=>pointer=null
 $('[data-action=undo]').onclick=()=>{strokes.pop();ink()}
 $('[data-action=clear]').onclick=()=>{strokes=[];ink()}
 $('[data-action=guide]').onclick=e=>{guide=!guide;$('.paper span').hidden=!guide;e.currentTarget.textContent=guide?'隐藏字样':'显示字样'}
}


document.addEventListener('click',e=>{
 if(e.target===modal){
   const r=modal.getBoundingClientRect()
   if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)modal.close()
   return
 }
 if(e.target.closest('a')&&modal.open)modal.close()
 const el=e.target.closest('[data-action]')
 if(!el)return
 const {action,key}=el.dataset,n=Number(el.dataset.n),id=Number(el.dataset.id)
 switch(action){
 case 'trace':{
   const [start,end]=kanaGroups[soundGroup]
   writing=Number.isInteger(id)?all[id].words.map(w=>[w[0],w[2]]):
     window.kanaTable.slice(start,end).flat().filter(Boolean).map(w=>[w[script],w[2]])
   letterIndex=0;guide=true;trace();break
 }
 case 'nextChar':case 'prevChar':
    stop();letterIndex=(letterIndex+(action==='nextChar'?1:-1)+writing.length)%writing.length;trace();break
 case 'close':modal.close();break
 case 'settings':settings();break
 case 'stats':stats();break
 case 'rate':state.rate=[0.7,0.85,1][n];save();settings();break
 case 'export':download();break
 case 'import':$('#file').click();break
 case 'confirm':if(pending){state=pending;pending=null;save();modal.close();go('home');toast('已导入进度')}break
 case 'speak':say(el.dataset.say,el);break
 case 'playall':say(all[id].examples.map(x=>x[0]).join('。').replace(/[。？！]。/g,v=>v[0]),el);break
 case 'nextline':stop();dailyOffset++;$('.daily').innerHTML=daily();break
 case 'favorite':
    if(state.saved.includes(key))state.saved=state.saved.filter(k=>k!==key)
    else state.saved.push(key)
    save()
    if(wordStage===6&&$('#wordList'))wordList()
    else el.outerHTML=favorite(key)
    break
 case 'translation':el.textContent=$('.examples').classList.toggle('no-cn')?'显示翻译':'隐藏翻译';break
 case 'text':el.textContent=$('.examples').classList.toggle('blind')?'显示原文':'隐藏原文';break
 case 'readings':el.textContent=$('.examples').classList.toggle('no-hint')?'显示注音':'隐藏注音';break
 case 'script':script=n;kanaPage();break
 case 'sounds':soundGroup=n;kanaPage();break
 case 'listen':case 'kanaQuiz':startKana(action==='listen');break
 case 'hint':$('#listen-prompt').hidden=false;$('#listen-prompt').textContent=session.items[session.pos].reading;break
 case 'level':readLevel=n;readPage();break
 case 'more':wordLimit+=24;wordList();break
 case 'reviewTab':if(n===2){wordStage=6;wordFilter='';go('words')}else{reviewTab=n;reviewPage()}break
 case 'retry':newSession('review',buildQuiz(shuffle(reviewTab===1?Object.keys(state.reviews):due())),'错题复习','review');break
 case 'flash':startFlash(wordKeys(),'words');break
 case 'practice':startFlash(all[id].words.map((_,j)=>id+'w'+j),lessonUrl(id));break
 case 'answer':answer(n);break
 case 'next':session.pos++;session.answered=false;drawQuestion();break
 case 'flip':session.flipped=true;drawQuestion();break
 case 'forgot':case 'knew':
   session.items[session.pos].forgot=action==='forgot'
   if(action==='knew')session.correct++
   activity();session.pos++;session.flipped=false;drawQuestion();break
 case 'again':{
   const s=session
   if(s.mode==='quiz')route()
   else if(s.mode==='flash')startFlash(s.failed.length?s.failed:s.items.map(x=>x.key),s.from)
   else if(s.mode==='review')newSession('review',buildQuiz(s.items.map(it=>it.key)),s.title,s.from)
   else startKana(s.mode==='listen')
   break
 }
 }
})
document.addEventListener('change',e=>{
 if(e.target.id==='roman'){
    state.roman=e.target.checked;document.body.classList.toggle('no-roman',!state.roman);save()
 }else if(e.target.id==='hideRoma'){
    hideRoma=e.target.checked;$('.chart').classList.toggle('hide-roma',hideRoma)
 }else if(e.target.id==='wordStage'){
    wordStage=Number(e.target.value);wordLimit=24;$('#search').value=wordFilter='';wordList()
 }
})
document.addEventListener('input',e=>{
 if(e.target.id==='search'){wordLimit=24;wordFilter=e.target.value;wordList()}
})
modal.addEventListener('close',stop)
function route(){
 stop()
 if(modal.open)modal.close()
 const [page,v]=location.hash.slice(1).split('/'),id=Number(v)
 const valid=Number.isInteger(id)&&all[id]
 if(page!=='practice')session=null
 document.body.classList.toggle('no-roman',!state.roman)
 nav(page==='practice'&&session?session.from.split('/')[0]:page||'home')
 if(page==='lesson'&&valid&&id<L||page==='story'&&valid&&id>=L)lesson(id)
 else if(page==='quiz'&&valid)newSession('quiz',buildQuiz(all[id].quiz.map((_,j)=>id+'q'+j)),labelFor(id)+' · '+all[id].title,lessonUrl(id),id)
 else if(page==='kana')kanaPage()
 else if(page==='words')wordsPage()
 else if(page==='read')readPage()
 else if(page==='review')reviewPage()
 else if(page==='practice'&&session)drawQuestion()
 else {nav('home');home()}
 document.title=(page&&page!=='home'?$('main h1,main h2')?.textContent||'学习首页':'零基础日语自学')+' · 日和日语'
 window.scrollTo(0,0)
 main.focus({preventScroll:true})
}
window.addEventListener('hashchange',route)
window.addEventListener('pagehide',stop)
route()
if(memory)toast('进度暂时无法读取或保存，请检查浏览器存储设置。')
})()

