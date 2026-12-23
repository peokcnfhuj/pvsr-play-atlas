const DATA=__DATA__;
let ci=0, animKey=null, framePos=0, playing=true, fps=12, last=0, sheetMode='transparente', codeTab='Canvas';
const $=s=>document.querySelector(s);
const pretty=s=>s.replaceAll('_',' ').replaceAll('-',' ').replace(/\b\w/g,c=>c.toUpperCase());
const char=()=>DATA[ci];
const framesOf=()=>char().animacoes[animKey];
const sheetWeb=()=>`assets/${char().id}/folha-${sheetMode}-web.webp`;
const sheetMaster=()=>`assets/${char().id}/folha-${sheetMode}-2160x2880.webp`;
let img=new Image();
const imgCache=new Map(); let loadToken=0, folhasVisible=false, videosVisible=false;
const saveData=()=>navigator.connection&&navigator.connection.saveData;
const idle=(fn,ms)=>('requestIdleCallback'in window)?requestIdleCallback(fn,{timeout:ms||2000}):setTimeout(fn,ms||600);
function cachedImage(url,cb){let im=imgCache.get(url);if(!im){im=new Image();im.decoding='async';imgCache.set(url,im);im.src=url}if(im.complete&&im.naturalWidth)cb&&cb(im);else if(cb)im.addEventListener('load',()=>cb(im),{once:true});return im}
function loadStageSheet(c,token){
 const preview=`assets/${c.id}/folha-transparente-preview.webp`;
 const web=`assets/${c.id}/folha-transparente-web.webp`;
 const master=`assets/${c.id}/folha-transparente-2160x2880.webp`;
 const best=[master,web,preview].find(u=>{const i=imgCache.get(u);return i&&i.complete&&i.naturalWidth});
 if(best){img=imgCache.get(best);draw()}
 else img=cachedImage(preview,im=>{if(token===loadToken){img=im;draw()}});
 if(saveData())return;
 setTimeout(()=>{if(token!==loadToken)return;cachedImage(web,im=>{if(token!==loadToken)return;img=im;draw();
   idle(()=>{if(token!==loadToken)return;const st=document.querySelector('#stage');const r=st.getBoundingClientRect();
     if(r.bottom>0&&r.top<innerHeight*1.5)cachedImage(master,im2=>{if(token===loadToken){img=im2;draw()}})},3500);
 })},2500);
}
function preloadOthers(){
 if(saveData())return;
 const urls=DATA.filter((c,i)=>i!==ci).map(c=>`assets/${c.id}/folha-transparente-preview.webp`);
 const next=()=>{const u=urls.shift();if(!u)return;cachedImage(u,()=>idle(next,2500))};
 idle(next,3000);
}

function buildHero(){
 $('#personagens').innerHTML=DATA.map((c,i)=>`<article class="heroCard ${i===ci?'on':''}" style="--c:${c.cor}" data-i="${i}"><img src="assets/${c.id}/poster-small.webp" srcset="assets/${c.id}/poster-small.webp 360w, assets/${c.id}/poster.webp 720w" sizes="(max-width:900px) 44vw, 280px" alt="${c.nome}" loading="${i?'lazy':'eager'}" decoding="async" ${i?'':'fetchpriority="high"'}><h3>${c.nome}</h3><p>${c.classe}</p></article>`).join('');
 document.querySelectorAll('.heroCard').forEach(el=>el.onclick=()=>{selectChar(+el.dataset.i);document.querySelector('#palco').scrollIntoView({behavior:'smooth'})});
}
function selectChar(i){
 ci=i; const c=char(); document.documentElement.style.setProperty('--acc',c.cor);
 const keys=Object.keys(c.animacoes); animKey=keys[keys.length-1]; framePos=0; playing=true; $('#playBtn').textContent='Pausar';
 $('#charName').textContent=c.nome; $('#charClass').textContent=c.classe; $('#charDesc').textContent=c.desc;
 $('#animChips').innerHTML=keys.map(k=>`<button class="chip ${k===animKey?'on':''}" data-k="${k}">${pretty(k)} · ${c.animacoes[k].length} quadros</button>`).join('');
 document.querySelectorAll('#animChips .chip').forEach(el=>el.onclick=()=>{animKey=el.dataset.k;framePos=0;document.querySelectorAll('#animChips .chip').forEach(x=>x.classList.toggle('on',x===el));syncScrub();draw();renderCode()});
 const token=++loadToken; loadStageSheet(c,token);
 buildHero(); renderSheet(); renderFrames(); renderVideos(); renderDownloads(); syncScrub(); renderCode();
}
function syncScrub(){const s=$('#scrub');s.max=framesOf().length-1;s.value=framePos}
function draw(){
 const cv=$('#cv'),ctx=cv.getContext('2d');ctx.clearRect(0,0,720,960);
 const f=framesOf()[framePos]; if(img.complete&&img.naturalWidth){const cw=img.naturalWidth/6,ch=img.naturalHeight/6;ctx.drawImage(img,(f%6)*cw,Math.floor(f/6)*ch,cw,ch,60,40,600,800)}
 $('#frameTag').textContent=`QUADRO ${String(f).padStart(2,'0')} / 35 · ${pretty(animKey).toUpperCase()}`;
 $('#scrub').value=framePos;
 document.querySelectorAll('.frame').forEach((el,i)=>el.classList.toggle('on',i===f));
}
function loop(t){ if(playing&&t-last>1000/fps){last=t;framePos=(framePos+1)%framesOf().length;draw()} requestAnimationFrame(loop)}
function renderSheet(){$('#sheetMaster').href=sheetMaster();const el=$('#sheetImg');
 if(!folhasVisible){el.removeAttribute('src');}
 else{const prev=sheetWeb().replace('-web.webp','-preview.webp');const web=sheetWeb();const cId=char().id,mode=sheetMode;
  el.src=(imgCache.get(web)&&imgCache.get(web).complete)?web:prev;
  if(!saveData())idle(()=>{if(folhasVisible&&char().id===cId&&sheetMode===mode)cachedImage(web,()=>{if(folhasVisible&&char().id===cId&&sheetMode===mode)el.src=web})},1500);}
 document.querySelectorAll('[data-sheet]').forEach(b=>b.className='btn '+(b.dataset.sheet===sheetMode?'':'ghost'))}
function renderFrames(){
 const url=folhasVisible?`assets/${char().id}/folha-transparente-preview.webp`:'';
 $('#frames').innerHTML=Array.from({length:36},(_,i)=>`<div class="frame" data-i="${i}"><div class="spr" style="${url?`--sheet:url('${url}');`:''}background-position:${(i%6)*20}% ${Math.floor(i/6)*20}%"></div><span>QUADRO ${String(i).padStart(2,'0')}</span></div>`).join('');
 document.querySelectorAll('.frame').forEach(el=>el.onclick=()=>{const f=+el.dataset.i;const pos=framesOf().indexOf(f);if(pos>=0){framePos=pos}else{animKey=Object.keys(char().animacoes).at(-1);framePos=f;selectAnimChips()}playing=false;$('#playBtn').textContent='Reproduzir';syncScrub();draw();renderCode()});
}
function selectAnimChips(){document.querySelectorAll('#animChips .chip').forEach(x=>x.classList.toggle('on',x.dataset.k===animKey))}
function renderVideos(){
 const mp4=char().videos.filter(v=>v.endsWith('.mp4')).sort((a,b)=>(b.includes('full')-a.includes('full')));
 $('#videoGrid').innerHTML=mp4.map(v=>{const name=pretty(v.replace('-fundo-verde.mp4',''));const webm=v.replace('-fundo-verde.mp4','-transparente.webm');
 return `<article class="vid"><video controls preload="none" playsinline data-poster="assets/${char().id}/videos/${v.replace('.mp4','-poster.webp')}" data-src="assets/${char().id}/videos/${v}"></video><h4>${name}</h4><p>MP4 fundo verde · início rápido · ${char().nome}</p><a class="dl" href="assets/${char().id}/videos/${v}" download>Baixar MP4</a>${char().videos.includes(webm)?` &nbsp; <a class="dl" href="assets/${char().id}/videos/${webm}" download>WebM transparente</a>`:''}</article>`}).join('');
 document.querySelectorAll('.vid video').forEach(vd=>{
  vd.addEventListener('click',()=>{if(!vd.src){vd.src=vd.dataset.src;vd.play().catch(()=>{})}});
  if(videosVisible&&'IntersectionObserver'in window){
   const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){vd.poster=vd.dataset.poster;io.disconnect()}}),{rootMargin:'500px'});
   io.observe(vd);
  }
 });
}
function renderDownloads(){
 const c=char(),items=[
 ['Folha transparente master','2160×2880 WebP com alpha',`assets/${c.id}/folha-transparente-2160x2880.webp`],
 ['Folha original master','2160×2880 WebP fundo verde',`assets/${c.id}/folha-original-2160x2880.webp`],
 ['Atlas JSON','Animações, quadros e grade 6×6',`assets/${c.id}/atlas.json`],
 ['Combo completo MP4','Vídeo fundo verde para assistir',`assets/${c.id}/videos/full-combo-fundo-verde.mp4`]];
 $('#dlGrid').innerHTML=items.map(x=>`<a class="dlCard" href="${x[2]}" download><b>${x[0]}</b><span>${x[1]}</span></a>`).join('');
}
function snippets(){
 const c=char(),fr=framesOf(),sheet=`folha-transparente-2160x2880.webp`;
 return {
'Canvas':`// PVSR PLAY BY PVSR HOLDING TECH\n// ${c.nome} — ${pretty(animKey)}\nconst folha = new Image();\nfolha.src = '${sheet}';\n\nconst animacao = {\n  nome: '${animKey}',\n  quadros: [${fr.join(', ')}],\n  fps: 12,\n  colunas: 6,\n  larguraQuadro: 360,\n  alturaQuadro: 480\n};\n\nlet posicao = 0, ultimo = 0;\nfunction desenhar(tempo, ctx) {\n  if (tempo - ultimo > 1000 / animacao.fps) {\n    ultimo = tempo;\n    posicao = (posicao + 1) % animacao.quadros.length;\n  }\n  const quadro = animacao.quadros[posicao];\n  const sx = (quadro % animacao.colunas) * animacao.larguraQuadro;\n  const sy = Math.floor(quadro / animacao.colunas) * animacao.alturaQuadro;\n  ctx.clearRect(0, 0, 360, 480);\n  ctx.drawImage(folha, sx, sy, 360, 480, 0, 0, 360, 480);\n  requestAnimationFrame(t => desenhar(t, ctx));\n}`,
'Phaser':`// PVSR PLAY BY PVSR HOLDING TECH\n// ${c.nome} — Phaser 3\nthis.load.spritesheet('${c.id}', '${sheet}', {\n  frameWidth: 360,\n  frameHeight: 480\n});\n\nthis.anims.create({\n  key: '${animKey}',\n  frames: this.anims.generateFrameNumbers('${c.id}', {\n    frames: [${fr.join(', ')}]\n  }),\n  frameRate: 12,\n  repeat: -1\n});\n\nconst personagem = this.add.sprite(400, 300, '${c.id}');\npersonagem.play('${animKey}');`,
'Godot':`# PVSR PLAY BY PVSR HOLDING TECH\n# ${c.nome} — Godot 4 / AnimatedSprite2D\n# 1) Importe ${sheet}\n# 2) Crie SpriteFrames e recorte em grade 6x6\n# 3) Tamanho de cada quadro: 360x480\n# 4) Animação "${animKey}": quadros [${fr.join(', ')}]\n# 5) Velocidade: 12 FPS, loop ligado\n\nextends AnimatedSprite2D\n\nfunc _ready() -> void:\n    play("${animKey}")`,
'CSS':`/* PVSR PLAY BY PVSR HOLDING TECH */\n/* ${c.nome} — ${pretty(animKey)} (${fr.length} quadros) */\n.sprite-${c.id} {\n  width: 360px;\n  height: 480px;\n  background-image: url('${sheet}');\n  background-size: 2160px 2880px;\n  animation: ${animKey} ${(fr.length/12).toFixed(2)}s steps(1) infinite;\n}\n@keyframes ${animKey} {\n${fr.map((f,i)=>`  ${(i/fr.length*100).toFixed(1)}% { background-position: ${-(f%6)*360}px ${-Math.floor(f/6)*480}px; }`).join('\n')}\n  100% { background-position: ${-(fr[0]%6)*360}px ${-Math.floor(fr[0]/6)*480}px; }\n}`,
'Atlas JSON':JSON.stringify({brand:'PVSR PLAY BY PVSR HOLDING TECH',personagem:c.nome,imagem:sheet,grade:{colunas:6,linhas:6,larguraQuadro:360,alturaQuadro:480},animacaoAtual:animKey,quadros:fr,fps:12,todasAnimacoes:c.animacoes},null,2)
 }}
function renderCode(){
 const sn=snippets();
 $('#codeTabs').innerHTML=Object.keys(sn).map(k=>`<button class="tab ${k===codeTab?'on':''}" data-k="${k}">${k}</button>`).join('');
 document.querySelectorAll('.tab').forEach(el=>el.onclick=()=>{codeTab=el.dataset.k;renderCode()});
 $('#codePre').textContent=sn[codeTab];
}
$('#playBtn').onclick=()=>{playing=!playing;$('#playBtn').textContent=playing?'Pausar':'Reproduzir'};
$('#restartBtn').onclick=()=>{framePos=0;playing=true;$('#playBtn').textContent='Pausar';draw()};
$('#fps').oninput=e=>{fps=+e.target.value;$('#fpsVal').textContent=fps+' FPS'};
$('#scrub').oninput=e=>{framePos=+e.target.value;playing=false;$('#playBtn').textContent='Reproduzir';draw()};
$('#bgSel').onchange=e=>{$('#stage').className='stage '+e.target.value};
document.querySelectorAll('[data-sheet]').forEach(b=>b.onclick=()=>{sheetMode=b.dataset.sheet;renderSheet()});
$('#copyBtn').onclick=async()=>{await navigator.clipboard.writeText($('#codePre').textContent);$('#copyBtn').textContent='Copiado';setTimeout(()=>$('#copyBtn').textContent='Copiar',1400)};
function checkLazy(){
 const near=id=>{const el=document.querySelector(id);if(!el)return false;const r=el.getBoundingClientRect();return r.top<innerHeight+600&&r.bottom>-600};
 if(!folhasVisible&&(near('#folhas')||location.hash==='#folhas')){folhasVisible=true;renderSheet();renderFrames()}
 if(!videosVisible&&(near('#videos')||location.hash==='#videos')){videosVisible=true;renderVideos()}
}
addEventListener('scroll',()=>requestAnimationFrame(checkLazy),{passive:true});
addEventListener('resize',checkLazy);
if('IntersectionObserver'in window){
 const ioF=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){folhasVisible=true;renderSheet();renderFrames();ioF.disconnect()}}),{rootMargin:'600px'});
 ioF.observe(document.querySelector('#folhas'));
 const ioV=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){videosVisible=true;renderVideos();ioV.disconnect()}}),{rootMargin:'600px'});
 ioV.observe(document.querySelector('#videos'));
}else{folhasVisible=videosVisible=true}
selectChar(0);requestAnimationFrame(loop);checkLazy();setTimeout(checkLazy,800);
addEventListener('load',()=>setTimeout(preloadOthers,6000));
