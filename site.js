'use strict';

const $ = (selector) => document.querySelector(selector);
const mast = $('#mast');
const links = [...document.querySelectorAll('nav a')];
const sections = links.map(link => $(link.hash));
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const fine = matchMedia('(hover:hover) and (pointer:fine)');
let chinese = false;
let step = 0;

function currentNav() {
  const atEnd = Math.ceil(window.scrollY + innerHeight) >= document.documentElement.scrollHeight - 1;
  const threshold = Math.max(innerHeight * .36, mast.offsetHeight + 12);
  let current = 0;
  sections.forEach((section, index) => {
    if (section.getBoundingClientRect().top <= threshold) current = index;
  });
  if (atEnd) current = links.length - 1;
  mast.classList.toggle('solid', window.scrollY > 20);
  if (links[current].hasAttribute('aria-current')) return;
  links.forEach(link => link.removeAttribute('aria-current'));
  links[current].setAttribute('aria-current', 'location');
}
addEventListener('scroll', currentNav, {passive:true});
addEventListener('resize', currentNav);
addEventListener('pageshow', currentNav);
currentNav();

const hero = $('.hero');
const image = $('.portrait img');
hero.addEventListener('pointermove', event => {
  if (reduced.matches || !fine.matches || event.pointerType !== 'mouse' || innerWidth <= 740) return;
  image.style.setProperty('--dx', (event.clientX / innerWidth - .5) * 13 + 'px');
  image.style.setProperty('--dy', (event.clientY / innerHeight - .5) * 10 + 'px');
});
hero.addEventListener('pointerleave', () => {
  image.style.removeProperty('--dx');
  image.style.removeProperty('--dy');
});

// The page only presents images. It never connects to the original applications.
const lang = () => Number(chinese);
const t = (en,zh) => chinese ? zh : en;
const pad = v => String(v).padStart(2,'0');
const icon = id => '<svg aria-hidden="true"><use href="#'+id+'"/></svg>';
const scene = (item,n) => item.id === 'find'
  ? 'assets/find-you/'+['voice','match','consent'][n]+'.webp'
  : 'assets/collection/'+item.id+'-'+(n+1)+'.webp';
const collection = $('#collection');
const filters = $('.filters');
const viewer = $('#viewer');
const zoom = $('.zoom');
const area = $('.zoom-area');
const photo = $('#photo');
const compare = $('#compare');
const compareLayer = $('.comparison');
const slider = $('.comparison input');
const film = $('.film');
const portrait = $('.portrait');
const flip = $('.flip');
let project = projects[0];
let group = 0;
let list = false;
let reversed = false;
let lastRandom = -1;
let selected = projects;
let viewerProjects = projects;
let lastOpener;
let lastSwipe = null;
let pan = null;
let wasDragged = false;
const title = (el, text) => {
  el.setAttribute('aria-label',text);
  el.title=text;
};

const wishes = [
  {
    id:'mark', label:['Size guides','标一次尺寸'],
    question:[['Can I measure','just once'],['尺寸能不能','只标一次']],
    answer:['I built a tool that turns one drawing into two size guides. Switch from centimetres to inches and the arrows stay exactly where I put them.',
            '我做了个标注工具。沿着袋子画一次线，就能导出公制和英制两套商品图。换了单位，箭头还指在原来的位置。']
  },
  {
    id:'find', label:['Teammates','找个搭档'],
    question:[['Who could score','my game'],['能不能找到','合拍的队友']],
    answer:['I imagined a game maker looking for music and a composer looking for a game. In Find You, two short voice notes could bring them together.',
            '有人想做游戏，有人想写配乐。我设计了 Find You，想让 AI 从两段语音里听出这份默契，再由双方决定要不要认识。']
  },
  {
    id:'shop', label:['Compare','比较款式'],
    question:[['Can I compare','both at once'],['两种款式，','能并排比较吗']],
    answer:['I put two badge finishes side by side and gave them a single quantity field. Change the number once and both options update.',
            '选徽章工艺时，来回切页很难看清差别。我把两款放到同一张表里，改一次数量，两边一起更新。']
  }
];
const wishPanel = $('#wishes');
const wishPicker = $('#wish-picker');
const wishArt = $('#wish-art');
const findProject = id => projects.find(item=>item.id===id);
let wishIndex = 0;
for(const [i,wish] of wishes.entries()){
  const button=document.createElement('button');
  button.type='button';
  button.addEventListener('click',()=>{ if (i!==wishIndex) showWish(i,true) });
  wishPicker.append(button);
}
function showWish(index,animate=false) {
  wishIndex=index;
  const wish=wishes[index];
  const [first,second]=wish.question[lang()];
  const item=findProject(wish.id);
  const mark=document.createElement('span');
  mark.className='period';
  mark.textContent=t('?','？');
  $('#wish-heading').replaceChildren(first,document.createElement('br'),second,mark);
  $('#wish-answer').textContent=wish.answer[lang()];
  [...wishPicker.children].forEach((button,i)=>{
    button.textContent=wishes[i].label[lang()];
    button.setAttribute('aria-pressed',String(index===i));
  });
  const frame=$('#wish-frame');
  frame.src=scene(item,1);
  frame.alt=item.frames[1][lang()];
  title(wishArt,t('Enlarge ','放大查看')+item.name[lang()]+' · '+frame.alt);
  $('.wish-info').textContent=item.name[lang()]+' · '+medium(item);
  $('.wish-progress').textContent=pad(index+1)+' / '+pad(wishes.length);
  if(animate && !reduced.matches){
    $('.wish-change').animate([{opacity:.25,transform:'translateY(9px)'},{opacity:1,transform:'none'}],{duration:280,easing:'ease-out'});
    frame.animate([{clipPath:'circle(7% at 50% 50%)'},{clipPath:'circle(72% at 50% 50%)'}],{duration:460,easing:'cubic-bezier(.2,.76,.3,1)'});
  }
}
function setReverse() {
  portrait.hidden=reversed;
  $('.lead').hidden=reversed;
  wishPanel.hidden=!reversed;
  flip.setAttribute('aria-expanded',String(reversed));
  hero.setAttribute('aria-labelledby',reversed?'wish-heading':'my-name');
  wishPicker.setAttribute('aria-label',t('Wishes','选择愿望'));
  $('.practice').setAttribute('aria-label',t('Examples of my work','我的工作与代表作'));
  if(reversed) showWish(wishIndex);
}
function turnPortrait(open,restoreFocus=true) {
  if(open===reversed) return;
  reversed=open;
  wishIndex=0;
  setReverse();
  if(!reduced.matches){
    const art=open?$('.wish-result'):image;
    art.animate([{opacity:.18,transform:'perspective(1100px) rotateY('+(open?-84:84)+'deg)'},{opacity:1,transform:'perspective(1100px) rotateY(0deg)'}],
      {duration:560,easing:'cubic-bezier(.19,.76,.28,1)'});
    (open?$('.wish-copy'):$('.lead')).animate([{opacity:0,transform:'translateY(14px)'},{opacity:1,transform:'none'}],{duration:350,easing:'ease-out'});
  }
  if(restoreFocus) {
    (open?wishPicker.firstElementChild:flip).focus({preventScroll:true});
    if(window.scrollY>0) window.scrollTo({top:0,behavior:'instant'});
  }
  currentNav();
}
flip.addEventListener('click',()=>turnPortrait(true));
$('.back-home').addEventListener('click',()=>turnPortrait(false));
document.querySelectorAll('a[href="#home"]').forEach(link=>link.addEventListener('click',()=>turnPortrait(false,false)));
document.addEventListener('keydown',event=>{
  if(event.key==='Escape' && !viewer.open && reversed && !event.repeat && hero.getBoundingClientRect().bottom>innerHeight*.5) turnPortrait(false);
});
$('#another').addEventListener('click',()=>showWish((wishIndex+1)%wishes.length,true));
wishArt.addEventListener('click',()=>openGallery(findProject(wishes[wishIndex].id),1,wishArt,projects));
document.querySelectorAll('[data-example]').forEach(button=>{
  const item=findProject(button.dataset.example);
  const frame=item.frames.findIndex((_,index)=>scene(item,index)===button.querySelector('img').getAttribute('src'));
  button.addEventListener('click',()=>openGallery(item,Math.max(0,frame),button,projects));
});

function medium(item) {
  if(item.id==='voyager') return t('Design study','设计试稿');
  if(item.id==='sunrise') return t('Medal artwork','徽章原画');
  if(item.id==='find') return t('Concept','概念演示');
  return t('Recreated UI','脱敏重绘');
}
// Three states show the design process. The first is a standalone, live unit study.
const studio = $('#studio');
const studyOpen = $('#studio-open');
const steps = Array.from(document.querySelectorAll('.steps button'));
const unitOptions = Array.from(document.querySelectorAll('.units button'));
let makingStep=0;
function pickUnit(index){
  unitOptions.forEach((button,i)=>button.setAttribute('aria-pressed',String(i===index)));
  const format=cm=>index?(cm/2.54).toFixed(2):String(cm);
  const unit=index?' in':' cm';
  const w=format(13),h=format(20);
  $('#wide').textContent=w+unit;
  $('#tall').textContent=h+unit;
  $('#readout').textContent=w+' × '+h+unit;
  if(reduced.matches)return;
  [$('#wide'),$('#tall')].forEach(label=>label.animate([{opacity:0,translate:'0 14px'},{opacity:1,translate:'0 0'}],{duration:300,easing:'ease-out'}));
  $('.sample-sun').animate([{transform:'rotate(-10deg) scale(.94)'},{transform:'rotate(0deg) scale(1)'}],{duration:510,easing:'cubic-bezier(.2,.78,.32,1.24)'});
}
unitOptions.forEach((button,i)=>button.addEventListener('click',()=>{if(button.getAttribute('aria-pressed')!=='true') pickUnit(i)}));
function renderStudy(animate=false){
  const item=findProject('mark');
  studio.hidden=list||!selected.includes(item);
  if(studio.hidden)return;
  $('.steps').setAttribute('aria-label',t('How I work','我的工作过程'));
  steps.forEach((btn,i)=>btn.setAttribute('aria-pressed',String(i===makingStep)));
  $('#method-text').textContent=making[makingStep][lang()];
  $('#measurement').hidden=makingStep!==0;
  studyOpen.hidden=makingStep===0;
  if(makingStep){
    const img=studyOpen.querySelector('img');
    img.src=scene(item,makingStep-1);
    img.alt=item.frames[makingStep-1][lang()];
    title(studyOpen,t('Enlarge ','放大查看')+img.alt);
  }
  if(animate&&!reduced.matches){
    (makingStep?studyOpen:$('#measurement')).animate([{clipPath:'circle(5% at 50% 50%)',transform:'scale(.95)'},{clipPath:'circle(73% at 50% 50%)',transform:'none'}],{duration:510,easing:'cubic-bezier(.2,.76,.3,1)'});
    $('#method-text').animate([{opacity:0,transform:'translateY(8px)'},{opacity:1,transform:'none'}],{duration:280,easing:'ease-out'});
  }
}
steps.forEach((btn,i)=>btn.addEventListener('click',()=>{if(i!==makingStep){makingStep=i;renderStudy(true)}}));
for(const btn of [studyOpen,$('.see-frames')])btn.addEventListener('click',()=>openGallery(findProject('mark'),Math.max(0,makingStep-1),btn));

// Scrub through full boards from the cover. Touch and keyboard users open the gallery directly.
function installCover(btn,item,first){
  const plate=btn.querySelector('.plate'),cover=plate.querySelector('img');
  const trail=document.createElement('span');
  trail.className='image-steps';
  trail.setAttribute('aria-hidden','true');
  item.frames.forEach(()=>trail.append(document.createElement('i')));
  if(item.frames.length>1)plate.append(trail);
  let shown=first;
  function preview(k){
    shown=k;
    [...trail.children].forEach((dot,i)=>dot.classList.toggle('on',i===k));
    const src=scene(item,k);
    if(cover.getAttribute('src')!==src) cover.src=src;
  }
  preview(first);
  plate.addEventListener('pointermove',e=>{
    if(!fine.matches||e.pointerType!=='mouse'||list||reduced.matches)return;
    const box=plate.getBoundingClientRect();
    const ratio=Math.max(0,Math.min(.999,(e.clientX-box.left)/box.width));
    const frame=Math.floor(ratio*item.frames.length);
    if(frame!==shown)preview(frame);
    const lens=btn.querySelector('.piece-open');
    lens.style.setProperty('--lx',Math.min(box.width-34,Math.max(34,e.clientX-box.left))+'px');
    lens.style.setProperty('--ly',Math.min(box.height-41,Math.max(34,e.clientY-box.top))+'px');
  });
  btn.addEventListener('pointerleave',()=>preview(first));
  btn.addEventListener('click',e=>openGallery(item,e.detail?shown:first,btn));
}

// Keep the range and the opener separate for keyboard and touch users.
let finishSplit=42;
function reliefCard(btn,item,first){
  const card=document.createElement('div');
  card.className='relief-card';
  btn.querySelector('.piece-open').remove();
  const desc=btn.querySelector('.desc');
  desc.classList.add('summary-static');
  const hint=document.createElement('span');
  hint.className='desc summary-slide';
  hint.textContent=t('Drag the divider to see how turquoise and gold bring the lake to life.','拖动分界线，看青绿填色和金边怎样让湖面亮起来。');
  desc.after(hint);
  const proof=document.createElement('div');
  proof.className='press-proof';
  proof.innerHTML='<img loading="lazy" alt="" width="1800" height="1200" src="'+scene(item,0)+'">'+
    '<div class="divider" aria-hidden="true"><span>↔</span></div>'+
    '<input type="range" min="0" max="100" step="1">';
  const range=proof.querySelector('input');
  range.setAttribute('aria-label',t('Compare the pressed and finished medal','对比压印和成品'));
  range.value=finishSplit;
  function update(){
    finishSplit=Number(range.value);
    proof.style.setProperty('--split',finishSplit+'%');
    range.setAttribute('aria-valuetext',t(finishSplit+'% pressed, '+(100-finishSplit)+'% finished','压印占 '+finishSplit+'%，成品占 '+(100-finishSplit)+'%'));
  }
  range.addEventListener('input',update);
  update();
  btn.addEventListener('click',()=>{
    openGallery(item,first,btn);
    if(!list)toggleCompare(true,finishSplit);
  });
  card.append(btn,proof);
  return card;
}

function installFilters() {
  categories.forEach((item,i)=>{
    const option=document.createElement('button');
    option.type='button';
    option.addEventListener('click',()=>{
      if(group===i) return;
      group=i;
      drawGrid();
    });
    filters.append(option);
  });
}
function layout(isList) {
  list=isList;
  collection.classList.toggle('compact',list);
  renderStudy();
  $('.list-btn').setAttribute('aria-pressed',String(list));
  $('.grid-btn').setAttribute('aria-pressed',String(!list));
}
$('.list-btn').addEventListener('click',()=>layout(true));
$('.grid-btn').addEventListener('click',()=>layout(false));

function drawGrid() {
  selected = projects.filter(item=>!group||item.category===group);
  [...filters.children].forEach((option,i)=>{
    option.textContent=categories[i][lang()];
    option.setAttribute('aria-pressed',String(group===i));
  });
  $('#count').textContent=t(selected.length+' projects', '共 '+selected.length+' 件作品');
  $('#work-name sup').textContent=pad(selected.length);
  renderStudy();
  const cards = selected.map((item,i)=>{
    const first=item.cover||0;
    const btn=document.createElement('button');
    btn.type='button';
    btn.className='piece';
    btn.setAttribute('aria-haspopup','dialog');
    btn.style.setProperty('--stagger',Math.min(5,i)*42+'ms');
    btn.innerHTML='<span class="plate"><img alt="" loading="lazy" width="1800" height="1200" src="'+scene(item,first)+'">'+
       '<span class="piece-open">'+icon('expand')+'</span></span>'+
       '<span class="piece-text"><span class="piece-meta"><span>'+pad(projects.indexOf(item)+1)+'</span><i></i>'+
       categories[item.category][lang()]+' · '+medium(item)+'</span><strong>'+item.name[lang()]+'</strong><span class="desc">'+item.summary[lang()]+'</span></span>'+
       '<span class="images-count" aria-hidden="true">'+icon('ext')+'</span>';
    btn.dataset.art=item.id;
    if(item.id==='sunrise')return reliefCard(btn,item,first);
    installCover(btn,item,first);
    return btn;
  });
  collection.replaceChildren(...cards);
  currentNav();
}
function localizeGallery(){
  setReverse();
  filters.setAttribute('aria-label',t('Categories','作品类别'));
  $('.layouts').setAttribute('aria-label',t('Layout','作品布局'));
  title($('.surprise'),t('Surprise me','随机看一件'));
  title($('.grid-btn'),t('Gallery','画廊'));
  title($('.list-btn'),t('List','目录'));
  title($('#dismiss'),t('Close','关闭'));
  title($('#prev'),t('Previous image','上一张图'));
  title($('#next'),t('Next image','下一张图'));
  title(slider,t('Compare relief and final finish','拖动对比压印和成品'));
  drawGrid();
}
function zoomTo(enlarge,x=.5,y=.5) {
  if(enlarge && !compareLayer.hidden) toggleCompare(false);
  const hint = enlarge ? t('Zoom out','还原图片') : t('Zoom in','放大图片');
  for(const btn of [zoom,$('#magnify')]){
    title(btn,hint);
    btn.setAttribute('aria-pressed',String(enlarge));
  }
  area.classList.toggle('magnified',enlarge);
  area.scrollLeft=enlarge ? photo.clientWidth*x - area.clientWidth/2 : 0;
  area.scrollTop=enlarge ? photo.clientHeight*y - area.clientHeight/2 : 0;
}
function toggleCompare(active,split=48) {
  compareLayer.hidden=!active;
  compare.setAttribute('aria-pressed',String(active));
  compare.textContent=active?t('Done','完成'):t('Compare','工艺对比');
  if(active) {
    zoomTo(false);
    slider.value=split;
    compareLayer.style.setProperty('--split',split+'%');
    photo.src=scene(project,2);
    photo.alt=t('Right, final design. Left, first impression.','右侧为成品，左侧为压印。');
    $('#photo-title').textContent=t('Drag to compare','拖动分界线对比');
    $('#photo-caption').textContent=t('Pressed relief on the left, colour and gilding on the right.','左边是初步压印，右边是填色并落印后的成品。');
    $('#counter').textContent='01 ↔ 03';
    slider.focus({preventScroll:true});
  } else {
    const frame=project.frames[step];
    photo.src=scene(project,step);
    photo.alt=project.name[lang()]+' · '+frame[lang()];
    $('#photo-title').textContent=frame[lang()];
    $('#photo-caption').textContent=frame[lang()+2];
    $('#counter').textContent=pad(step+1)+' / '+pad(project.frames.length);
  }
  [...film.children].forEach((button,i)=>button.setAttribute('aria-pressed',String(!active&&i===step)));
}
slider.addEventListener('input',()=>compareLayer.style.setProperty('--split',slider.value+'%'));
compare.addEventListener('click',()=>toggleCompare(compareLayer.hidden));
function showImage(index) {
  const count=project.frames.length;
  step=(index+count)%count;
  toggleCompare(false);
  zoomTo(false);
  if (!reduced.matches) photo.animate([{opacity:.58},{opacity:1}],{duration:210});
}
function setProject(item,first){
  project=item;
  const single=project.frames.length===1;
  for(const el of [$('#prev'),$('#next'),$('#counter'),film])el.hidden=single;
  $('.info').style.gridColumn=single?'1 / -1':'';
  $('#next-project').style.marginLeft=single?'auto':'';
  $('#intent').textContent=designNotes[item.id][lang()];
  $('#project-title').textContent=project.name[lang()];
  $('.kind').textContent=medium(project);
  compare.hidden=project.id!=='sunrise';
  film.replaceChildren(...(single?[]:project.frames).map((frame,i)=>{
    const button=document.createElement('button');
    button.type='button';
    title(button,pad(i+1)+'  '+frame[lang()]);
    button.innerHTML='<img alt="" width="1800" height="1200" src="'+scene(project,i)+'">';
    button.addEventListener('click',()=>showImage(i));
    return button;
  }));
  showImage(first);
}
function openGallery(item,first,trigger,pool=selected){
  viewerProjects=pool;
  lastOpener=trigger;
  setProject(item,first);
  viewer.showModal();
}
$('.surprise').addEventListener('click',e=>{
  const options=selected.filter(item=>item.id!==lastRandom);
  const pick=options[Math.floor(Math.random()*options.length)]||selected[0];
  lastRandom=pick.id;
  openGallery(pick,pick.cover||0,e.currentTarget);
});
$('#next-project').addEventListener('click',()=>{
  const next=viewerProjects[(viewerProjects.indexOf(project)+1)%viewerProjects.length];
  setProject(next,next.cover||0);
});
$('#dismiss').addEventListener('click',()=>viewer.close());
viewer.addEventListener('click',e=>{
  if(e.target===viewer || e.target===$('.viewer-main')) viewer.close();
});
viewer.addEventListener('close',()=>{
  lastSwipe=null;pan=null;wasDragged=false;
  lastOpener?.focus({preventScroll:true});
});
$('#prev').addEventListener('click',()=>showImage(step-1));
$('#next').addEventListener('click',()=>showImage(step+1));
viewer.addEventListener('keydown',event=>{
  if(project.frames.length<2 || event.target===slider || event.ctrlKey || event.metaKey || event.altKey) return;
  if(event.key==='ArrowRight'||event.key==='ArrowLeft'){
    event.preventDefault();
    showImage(step+(event.key==='ArrowRight'?1:-1));
  }
});
const enlarged=()=>area.classList.contains('magnified');
$('#magnify').addEventListener('click',()=>zoomTo(!enlarged()));
zoom.addEventListener('click',e=>{
  if(wasDragged){wasDragged=false;return}
  const box=photo.getBoundingClientRect();
  zoomTo(!enlarged(),e.detail?(e.clientX-box.x)/box.width:.5,e.detail?(e.clientY-box.y)/box.height:.5);
});
zoom.addEventListener('pointerdown',e=>{
  wasDragged=false;
  if(e.pointerType!=='mouse'||!enlarged()||e.button!==0) return;
  pan=[e.clientX,e.clientY,area.scrollLeft,area.scrollTop];
  zoom.setPointerCapture(e.pointerId);
});
zoom.addEventListener('pointermove',e=>{
  if(!pan)return;
  const dx=pan[0]-e.clientX,dy=pan[1]-e.clientY;
  if(Math.abs(dx)+Math.abs(dy)>4) wasDragged=true;
  if(wasDragged){area.scrollLeft=pan[2]+dx;area.scrollTop=pan[3]+dy}
});
zoom.addEventListener('lostpointercapture',()=>{pan=null});
zoom.addEventListener('touchstart',e=>{
  lastSwipe=(project.frames.length>1&&!enlarged()&&e.touches.length===1)?e.touches[0]:null;
},{passive:true});
zoom.addEventListener('touchcancel',()=>{lastSwipe=null});
zoom.addEventListener('touchend',e=>{
  if(!lastSwipe||enlarged())return;
  const dx=e.changedTouches[0].clientX-lastSwipe.clientX;
  const dy=e.changedTouches[0].clientY-lastSwipe.clientY;
  lastSwipe=null;
  if(Math.abs(dx)>44&&Math.abs(dx)>1.4*Math.abs(dy)) {
    if(e.cancelable)e.preventDefault();
    showImage(step+(dx>0?-1:1));
  }
},{passive:false});
installFilters();

// Optional ambient sound. One short phrase is synthesized only after the visitor starts it.
const sound = $('.sound');
const AudioEngine = window.AudioContext || window.webkitAudioContext;
let music = null;
function soundLabel() {
  sound.setAttribute('aria-pressed', String(Boolean(music)));
  sound.querySelector('.sound-text').textContent = chinese ? (music ? '声音开' : '声音关') : (music ? 'Sound on' : 'Sound off');
}
function stopMusic() {
  if (!music) return;
  const {audio, bus, timer} = music;
  music = null;
  clearInterval(timer);
  bus.gain.setTargetAtTime(0,audio.currentTime,.042);
  setTimeout(() => audio.close().catch(() => {}),240);
  soundLabel();
}
function phrase(audio,bus) {
  function tone(hz, delay, length, peak, attack) {
    const start = audio.currentTime + delay;
    const note = audio.createOscillator();
    const env = audio.createGain();
    note.frequency.value = hz;
    env.gain.setValueAtTime(0, start);
    env.gain.linearRampToValueAtTime(peak, start + attack);
    env.gain.exponentialRampToValueAtTime(.0001, start+length);
    note.connect(env);
    env.connect(bus);
    note.start(start);
    note.stop(start+length+.05);
  }
  [146.83,220,277.18,329.63].forEach((hz,i) => tone(hz,i*.12,11,.055,1.7));
  [110,164.81,246.94,329.63].forEach((hz,i) => tone(hz,6+i*.12,11,.045,1.8));
  [440,659.25,554.37,329.63,493.88,440].forEach((hz,i) => {
    tone(hz,[0,1.5,2.25,5,7.5,9.75][i],4,.033,.056);
  });
}
if (!AudioEngine) sound.remove();
else sound.addEventListener('click', async () => {
  if (music) return stopMusic();
  try {
    const audio = new AudioEngine();
    const bus = audio.createGain();
    bus.gain.value = .63;
    bus.connect(audio.destination);
    music = {audio,bus};
    await audio.resume();
    if (music?.audio !== audio) return;
    phrase(audio,bus);
    music.timer = setInterval(() => phrase(audio,bus),12000);
    soundLabel();
  } catch {
    stopMusic();
    sound.remove();
  }
});
document.addEventListener('visibilitychange', () => { if (document.hidden) stopMusic(); });
addEventListener('pagehide',stopMusic);

const texts = [...document.querySelectorAll('[data-zh]')].map(element => [element,element.textContent]);
const englishTitle = document.title;
const englishPortrait = image.alt;
function applyLanguage(useChinese) {
  chinese = useChinese;
  image.alt = chinese ? 'Deric 的头像，朱红太阳前是一张朝左的黑色机械面罩。' : englishPortrait;
  document.documentElement.lang = chinese ? 'zh-CN' : 'en';
  document.title = chinese ? 'Deric Lee — 产品经理与 AI 创作者' : englishTitle;
  for (const [element, english] of texts) element.textContent = chinese ? element.dataset.zh : english;
  $('.lang').setAttribute('aria-label',chinese ? 'Switch to English' : '切换到中文');
  $('nav').setAttribute('aria-label',chinese ? '主导航' : 'Navigation');
  localizeGallery();
  soundLabel();
  currentNav();
}
$('.lang').addEventListener('click', () => applyLanguage(!chinese));
applyLanguage(new URLSearchParams(location.search).get('lang')==='zh');

