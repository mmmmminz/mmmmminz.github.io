'use strict';
const $ = id => document.getElementById(id);
const params = new URLSearchParams(location.search);
let mode = params.get('route')?.toUpperCase()==='B' ? 'B' : 'A';
let from = ['north','luohu','futian'].includes(params.get('from')) ? params.get('from') : 'north';
const names={north:'深圳北站',futian:'福田口岸',luohu:'罗湖口岸'};
const version=()=>mode==='A'?'精华版':'加强版';
const viaLo=()=>from==='luohu';
const taxiCost={luohu:340,futian:450,north:450};
let current=0,stops=[],map,overlay,markers=[],downloadURL,tiles,notice;
function rows(id,legs){
  $(id).style.setProperty('--columns',legs.length);
  $(id).innerHTML=legs.map(([time,title,detail])=>'<div class="leg"><time>'+time+'</time><b>'+title+'</b><p>'+detail+'</p></div>').join('');
}
function transport(){
  const A=mode==='A', lw=viaLo(), north=from==='north';
  const port=lw?'罗湖':'福田', rail=lw?'罗湖':'落马洲';
  const out=[];
  if(north)out.push([A?'06:17':'06:10','深圳北站 → 福田口岸',A?'争取坐地铁 4 号线首班车，约 20–25 分钟直达。提前吃早餐，出站后跟随口岸指示。':'提前到地铁站，争取坐约 06:17 的首班 4 号线。早餐带走，尽早过关。']);
  if(A){
    out.push(['06:50',port+'口岸过关','过关后到港铁'+rail+'站，坐东铁线往金钟方向，在沙田下车。预留通关和等车时间。'],
      ['08:00','沙田 → 西贡','到新城市广场下层的沙田市中心巴士总站，搭 299X 至西贡总站，车程约 40 分钟。'],
      ['09:15','西贡 → 西湾亭','步行到西贡大会堂旁的亲民街 16 号，提前排队搭 NR29 村巴。车费 HK$19，备好零钱。']);
    $('busTip').innerHTML='<b>错过 09:15</b>周末下一班是 10:00，行程顺延约 45 分钟。普通工作日错过后要等到 11:30，可改坐的士到西湾亭。冬季若出发太晚，建议只走到西湾再原路返回。';
  }else{
    out.push([north?'06:45':'06:30',port+'口岸过关',lw?'从罗湖乘东铁线往金钟方向，在沙田下车，到的士站换车。':'到港方落马洲支线口岸的公共运输交汇处，按指示前往的士站。']);
    out.push([lw?'07:25':north?'07:10':'07:00',(lw?'沙田':'落马洲')+' → 万宜水库东坝','给司机看「西貢萬宜水庫東壩」。坐按表收费的士，预留约一小时或更多，留意万宜路临时管制。'],
      ['08:30','东坝起步','在东坝下车，沿坝顶看六角岩柱，循麦理浩径往浪茄。为保留日照，不另走破边洲支线。']);
    $('busTip').innerHTML='<b>冬季尽量早到</b>周末也可从沙田搭 289R 往黄石码头，在北潭涌转 9A。但 2026 年 12 月 12 日至 2027 年 3 月 29 日，9A 周末及香港公众假期首班 09:30 才从北潭涌开出。排队或堵车会压缩日照，若 09:00 仍未起步，建议缩短行程。';
  }
  rows('outbound',out);
  rows('inbound',[
    [A?'16:00':'16:30','北潭凹 → 沙田','到北潭路找往沙田市中心方向的 289R。周末及香港公众假期约 30 分钟一班，13:15–18:45 从黄石码头开出，经过北潭凹会稍晚。'],
    [A?'17:30':'18:00','沙田晚餐','回到新城市广场再吃晚饭。想早点回家，可以直接走到沙田站，留意列车终点。'],
    [A?'19:00':'19:30','沙田 → '+rail+'站','乘东铁线往'+rail+'，从'+port+'口岸过关。'+(north?'回深圳后乘 4 号线到深圳北站。':'过关后按自己的回家路线换乘。')],
    [A?(north?'20:30':'20:00'):(north?'21:00':'20:30'),'预计抵达'+names[from],'已预留晚餐和部分通关时间。实际抵达时间取决于山路进度、巴士班次和口岸人流。']
  ]);
}
const points={
  startA:['西湾亭','10:00','沿西湾路尽头的山径走向吹筒坳。先检查离线地图和饮水，起点附近有洗手间。'],
  startB:['万宜水库东坝','08:30','坝外是海，坝内是水库。沿主路看六角岩柱，跨过东坝后循浪茄方向走。'],
  long:['浪茄湾','09:25','从高处看到白色沙滩，再下到海边。这里是长爬坡前的休息点，先喝水、吃点东西。'],
  peak:['西湾山','10:45','从海边一路爬到约 314 米，山脊少遮阴。到亭附近看大浪湾，下坡留足时间。'],
  pass:['吹筒坳',['10:35','11:40'],'两线在这里汇合。沿麦理浩径往西湾村方向下坡，留意岔路上的西湾亭指示。'],
  sai:['西湾沙滩',['11:00','12:10'],'先到村口，再沿沙滩北行。西湾村有茶座和洗手间，可以补水。继续越过岬角看咸田湾全景。'],
  ham:['咸田湾',['12:10','13:15'],'在沙滩旁休息、午餐。茶座和小店按实际营业情况开放，带好备用干粮。之后经大浪村转入山路。'],
  au:['大浪坳',['13:50','14:40'],'离开海滩后还有一段上坡。到坳口后跟随赤径、北潭凹路牌下行，避开蚺蛇尖支线。'],
  chek:['赤径',['14:40','15:25'],'在潮汐岸边看渔村与海湾。到这里还剩约 2.4 公里，最后一段需要重新爬坡。'],
  end:['北潭凹',['15:50','16:25'],'到北潭路结束徒步，附近有洗手间和加水站。等车前先看往沙田方向的班次。']
};
function stages(){
  const A=mode==='A',track=tracks[mode];
  stops=Object.entries(track.stops).map(([id,idx],i)=>{
    const [name,t,desc]=points[id==='start'?'start'+mode:id];
    const p=track.points[idx];
    return {id,name,time:Array.isArray(t)?t[A?0:1]:t,desc,p,km:(p[3]/1000).toFixed(1),no:i+1};
  });
  $('stages').innerHTML=stops.map(s=>
    '<button class="step" aria-pressed="false"><span class="n">'+s.no+'</span><span class="txt"><time>'+s.time+'</time><b>'+s.name+'</b><span class="km">'+s.km+' km</span><span class="desc">'+s.desc+'</span></span></button>').join('');
  [...$('stages').children].forEach((btn,i)=>btn.onclick=()=>{
    select(i,true);
    const rect=$('map').getBoundingClientRect();
    if(rect.bottom<145 || rect.top<50 || rect.top>innerHeight-100)$('map').scrollIntoView({block:'start'});
  });
  $('cutoff').innerHTML= A?'<b>把握返程时间</b>尽量在 13:00 前离开咸田湾，给后半段的两次爬坡留约 3 小时。若到西湾就感觉吃力，趁早原路回西湾亭。周末 NR29 下午回西贡有 14:15、15:30、16:45、17:00、17:30 和 18:00 班次。':'<b>在吹筒坳作决定</b>若冬季到这里已过 12:30，或翻过西湾山后体力不足，建议沿路牌转往西湾亭，约 1.6 公里，再搭 NR29 回西贡转 299X。周末下午有 14:15、15:30、16:45 等班次。继续走全程则尽量在 13:45 前离开咸田湾。';
  const photos=[A?['sand','咸田湾沙滩']:['long','浪茄湾'],['ham','咸田湾海岸'],['chek','赤径']];
  $('photos').innerHTML=photos.map(([file,label])=>'<button aria-label="放大查看'+label+'"><img loading="lazy" src="'+file+'.webp" alt="'+label+'"><span>'+label+'</span></button>').join('');
  [...$('photos').children].forEach(b=>b.onclick=()=>{
    const dlg=$('viewer'),img=dlg.querySelector('img');
    img.src=b.firstChild.src;img.alt=b.firstChild.alt;dlg.querySelector('p').textContent=img.alt;dlg.showModal();
  });
}
$('viewer').onclick=e=>{if(e.target.tagName!=='IMG')$('viewer').close()};
function createGPX(){
  if(downloadURL)URL.revokeObjectURL(downloadURL);
  const xy=p=>'lat="'+p[0]+'" lon="'+p[1]+'"';
  const gpx='<?xml version="1.0" encoding="UTF-8"?>\n<gpx version="1.1" creator="山海行记" xmlns="http://www.topografix.com/GPX/1/1">'+
    '<metadata><name>麦理浩径 '+version()+'</name><desc>据香港康文署 B8 与渔护署麦理浩径轨迹整理。仅供参考，以现场指示为准。</desc></metadata>'+
    stops.map(s=>'<wpt '+xy(s.p)+'><name>'+s.no+' '+s.name+'</name></wpt>').join('\n')+
    '<trk><name>麦理浩径 '+version()+'</name><trkseg>\n'+tracks[mode].points.map(p=>'<trkpt '+xy(p)+'><ele>'+p[2]+'</ele></trkpt>').join('\n')+
    '</trkseg></trk></gpx>';
  downloadURL=URL.createObjectURL(new Blob([gpx],{type:'application/gpx+xml'}));
  $('gpx').href=downloadURL;$('gpx').download='MacLehose-'+mode+'.gpx';
}
function fit(){
  if(!map)return;
  const bounds=L.latLngBounds(tracks[mode].points.map(p=>p.slice(0,2)));
  map.fitBounds(bounds,{paddingTopLeft:[46,57],paddingBottomRight:[44,41],animate:false});
}
function drawMap(){
  const line=tracks[mode].points.map(p=>p.slice(0,2));
  if(!window.L){$('map').innerHTML='<p>地图组件加载失败，请下载 GPX 查看轨迹。</p>';return}
  if(!map){
    map=L.map('map',{scrollWheelZoom:false,zoomSnap:.1,zoomDelta:1,zoomControl:false,maxZoom:18,minZoom:10,attributionControl:false});
    L.control.zoom({position:'bottomleft',zoomInTitle:'放大',zoomOutTitle:'缩小'}).addTo(map);
    L.control.attribution({prefix:false}).addTo(map);
    tiles=L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{maxNativeZoom:18,attribution:'© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'});
    tiles.on('loading',()=>{if(!$('map').querySelector('.leaflet-tile-loaded')){ $('tilemsg').textContent='正在加载底图…';$('tilemsg').hidden=false }});
    tiles.on('tileerror',()=>{$('tilemsg').textContent='底图加载不全 · 轨迹仍可查看';$('tilemsg').hidden=false});
    tiles.on('tileload',()=>$('tilemsg').hidden=true);
    tiles.addTo(map);overlay=L.layerGroup().addTo(map);
    $('fit').onclick=fit;
    new ResizeObserver(()=>{map.invalidateSize({pan:false});fit()}).observe($('map'));
  }
  overlay.clearLayers();fit();
  L.polyline(line,{color:'white',weight:8,opacity:.93,interactive:false}).addTo(overlay);
  L.polyline(line,{color:'#bb481b',weight:4.5,opacity:.98,interactive:false}).addTo(overlay);
  markers=stops.map((s,i)=>{
    const tag=['start','end','ham'].includes(s.id)?'<em class="'+(s.id==='end'?'':'left')+'">'+s.name+'</em>':'';
    const icon=L.divIcon({className:'route-marker',html:'<span class="mapnum">'+s.no+tag+'</span>',iconSize:[30,30],iconAnchor:[15,15]});
    const marker=L.marker(s.p.slice(0,2),{icon,title:s.name,alt:s.name,keyboard:true}).addTo(overlay);
    marker.getElement().setAttribute('aria-label',s.no+' '+s.name);
    marker.on('click',()=>select(i,false));
    return marker;
  });
}
function select(i,pan){
  current=i;
  const s=stops[i];
  markers.forEach((m,n)=>{
    m.getElement().firstChild.classList.toggle('selected',i===n);
    m.setZIndexOffset(n===i?500:0);
  });
  if(map&&pan&&!map.getBounds().pad(-.07).contains(s.p.slice(0,2)))map.panTo(s.p.slice(0,2),{animate:false});
  [...$('stages').children].forEach((el,n)=>el.setAttribute('aria-pressed',i===n?'true':'false'));
  $('spot').innerHTML='<span class="n">'+s.no+'</span><div><b>'+s.name+'</b><small>'+s.time+'　·　'+s.km+' km　·　约 '+(s.id==='peak'?314:s.p[2])+' m</small></div>'+
    '<a target="_blank" rel="noopener" href="https://www.google.com/maps/search/?api=1&amp;query='+s.p.slice(0,2).join(',')+'"><svg class="icon"><use href="#nav"/></svg> 定位</a>';
  elevation();
}
function elevation(){
  const ps=tracks[mode].points, width=$('elevation').clientWidth||345;
  const H=116,top=mode==='A'?200:400,m=ps.at(-1)[3];
  const X=d=>(32+(width-53)*d/m).toFixed(1),Y=h=>(89-77*h/top).toFixed(1);
  const p=ps.map(point=>X(point[3])+','+Y(point[2])).join(' ');
  const selected=stops[current].p;
  let svg='<svg role="img" aria-label="全程海拔走势，横轴公里，纵轴米" viewBox="0 0 '+width+' '+H+'" xmlns="http://www.w3.org/2000/svg" fill="#4a675b" font-size="11" font-family="Arial"><defs><linearGradient id="area" x2="0" y2="1"><stop stop-color="#85b6a1"/><stop offset="1" stop-color="#e5f1e7"/></linearGradient></defs>';
  for(let h of [0,top/2,top]){
    svg+='<path stroke="#d4dfd6" stroke-dasharray="3 3" d="M32 '+Y(h)+'H'+X(m)+'"/><text x="0" y="'+(+Y(h)+4)+'">'+h+(h===top?'m':'')+'</text>';
  }
  for(let d of [0,m*.25,m*.5,m*.75,m]){
    svg+='<text x="'+X(d)+'" y="109" text-anchor="middle">'+(d? (d/1000).toFixed(1):0)+(d===m?' km':'')+'</text>';
  }
  svg+='<polygon points="32,89 '+p+' '+X(m)+',89" fill="url(#area)"/><polyline stroke="#1a6955" stroke-width="1.8" points="'+p+'" fill="none"/>';
  for(const s of stops){
    const sel=s.p===selected;
    svg+='<circle cx="'+X(s.p[3])+'" cy="'+Y(s.p[2])+'" r="'+(sel?5.6:3.4)+'" fill="'+(sel?'#ffbb52':'#fff')+'" stroke="#134d41" stroke-width="1.5"/>';
  }
  $('elevation').innerHTML=svg+'</svg>';
  $('high').textContent=mode==='A'?'最高约 160 米 · 大浪坳':'最高约 314 米 · 西湾山';
}
new ResizeObserver(()=>{if(stops.length)elevation()}).observe($('elevation'));
function budget(){
  const A=mode==='A', n=Number($('party').value);
  const amount=id=>Math.max(0,Math.min(9999,Number($(id).value)||0));
  const food=amount('meals'),cab=A?0:amount('taxi');
  const base= A?33*2+11.7+19+25.6:(viaLo()?66:33)+25.6;
  const pp=base+food+cab/n;
  $('taxiField').hidden=A;
  $('price').textContent=Math.ceil(pp).toLocaleString('en');
  $('total').textContent=n+' 人合计约 HK$ '+Math.ceil(pp*n).toLocaleString('en');
  $('formula').textContent= A?'东铁线来回 $66 ＋ 299X $11.7 ＋ NR29 $19 ＋ 289R $25.6。公共交通合计 $122.3 / 人。':
    (viaLo()?'东铁线来回 $66':'回程东铁线 $33')+' ＋ 289R $25.6，另加去程的士约 $'+(cab/n).toFixed(1)+' / 人。';
  $('budgetTip').textContent=(A?'按成人八达通及村巴票价估算。':'的士金额是预留预算，按一车分摊。实际以咪表及附加费为准。')+'不含深圳市内交通。';
}
for(const id of ['meals','taxi','party']){
  $(id).oninput=budget;
  $(id).onchange=()=>{if(id!=='party')$(id).value=Math.max(0,Math.min(9999,Number($(id).value)||0));budget()};
}
const items=['有效出入境证件和适用的签注或许可','八达通、少量港币现金和零钱','防滑徒步鞋、遮阳帽和防晒用品','足量饮水、电解质和备用食物','轻便外套、雨具和垃圾袋','充满电的手机、充电宝和头灯','急救用品及个人常用药','下载轨迹和离线底图，告知亲友回程时间'];
let saved=[];
try{saved=JSON.parse(localStorage.getItem('maclehose.checks.v1')||'[]');if(!Array.isArray(saved))saved=[]}catch{saved=[]}
$('checklist').innerHTML=items.map((s,i)=>'<label><input type="checkbox" '+(saved.includes(i)?'checked':'')+'><span>'+s+'</span></label>').join('');
const boxes=[...$('checklist').querySelectorAll('input')];
function count(){
  const list=boxes.map((box,i)=>box.checked?i:-1).filter(i=>i>=0);
  $('count').textContent=list.length+' / '+items.length+' 已备好';
  try{localStorage.setItem('maclehose.checks.v1',JSON.stringify(list))}catch{}
}
$('checklist').onchange=count;
$('reset').onclick=()=>{boxes.forEach(box=>box.checked=false);count()};
count();
function link(){
  const url=new URL(location.href);url.search='';url.hash='';
  url.searchParams.set('route',mode);url.searchParams.set('from',from);return url.href;
}
function render(changeURL=false){
  const A=mode==='A';
  document.title='麦理浩径'+version()+' · '+names[from]+'一日往返';
  $('switcher').textContent=mode+' '+version();
  $('intro').innerHTML=A?'<b>想看海，选这条。</b>从西湾亭切入麦径第二段，连走西湾、咸田湾和赤径，避开西湾山的陡坡。':'<b>想翻山看海，选这条。</b>从第一段末端的东坝起步，多看六角岩柱和浪茄湾，再翻过西湾山，走到北潭凹。';
  for(const b of document.querySelectorAll('[data-mode]'))b.setAttribute('aria-pressed',String(b.dataset.mode===mode));
  for(const b of document.querySelectorAll('[data-from]'))b.setAttribute('aria-pressed',String(b.dataset.from===from));
  if(changeURL)history.replaceState(null,'',link());
  transport();stages();drawMap();select(0,false);createGPX();budget();scrollMark();
}
document.querySelectorAll('[data-mode]').forEach(btn=>btn.onclick=()=>{
  if(mode!==btn.dataset.mode){mode=btn.dataset.mode;render(true)}
});
document.querySelectorAll('[data-from]').forEach(btn=>btn.onclick=()=>{
  if(from===btn.dataset.from)return;
  from=btn.dataset.from;$('taxi').value=taxiCost[from];render(true);
});
function message(t){
  $('flash').textContent=t;$('flash').hidden=false;
  clearTimeout(notice);notice=setTimeout(()=>$('flash').hidden=true,2600);
}
$('send').onclick=async()=>{
  const url=link();
  if(navigator.share){
    try{await navigator.share({title:document.title,url});return}
    catch(err){if(err.name==='AbortError')return}
  }
  try{await navigator.clipboard.writeText(url);message('已复制'+version()+'链接 · '+names[from]+'出发')}
  catch{window.prompt('复制这条路线的链接',url)}
};
const tabs=[...document.querySelectorAll('nav a:not(#switcher)')];
function scrollMark(){
  const nearBottom=window.scrollY+innerHeight>=document.documentElement.scrollHeight-3;
  const limit=innerWidth>760?130:innerHeight*.28;
  const last=nearBottom?tabs.at(-1):tabs.filter(el=>document.querySelector(el.hash).getBoundingClientRect().top<limit).at(-1);
  tabs.forEach(el=>el.classList.toggle('active',el===last));
}
addEventListener('scroll',scrollMark,{passive:true});
$('taxi').value=taxiCost[from];
render();
