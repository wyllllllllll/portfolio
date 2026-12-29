(() => {
  const $ = key => document.querySelector(key);
  const {works,signature} = profile;
  const local = window.localEdition;
  const storage = {
    get(k) {try{return localStorage.getItem('wyl.'+k)}catch{return null}},
    set(k,v) {try{localStorage.setItem('wyl.'+k,v)}catch{}}
  };
  let en=storage.get('lang')==='en',flat=storage.get('flat')==='1';
  let page, index=0, step=0, sample=0, light=0, estimate=32;
  const word=(a,b)=>en?b:a;
  const t=a=>word(...a);
  const icon=(name,size=19)=>`<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${icons[name].map(([tag,attrs])=>`<${tag} ${Object.entries(attrs).map(([k,v])=>`${k}="${v}"`).join(' ')}/>`).join('')}</svg>`;
  const go=(href,label,arrow='ArrowUpRight')=>`<a class="go" href="${href}">${label}${icon(arrow)}</a>`;
  const button=(key,name,tip)=>`<button type="button" class="tool" data-click="${key}" title="${tip}" aria-label="${tip}">${icon(name)}</button>`;
  const segment=(key,labels,current)=>`<div class="segment">${labels.map((l,i)=>`<button data-click="${key}:${i}" aria-pressed="${i===current}">${l}</button>`).join('')}</div>`;
  const github=()=>`<a class="git" href="${profile.github}" target="_blank" rel="noopener noreferrer">GitHub ${icon('ArrowUpRight',16)}</a>`;
  const home=()=>page==='home';
  function header(){
    return `<header><div class="wrap head"><a class="brand" href="#home"><img src="assets/mark.svg" alt="">${signature}</a>
      <nav><a href="#home" ${home()||works.some(w=>w.id===page)?'aria-current="page"':''}>${word('作品','Work')}</a>
      <a href="#about" ${page==='about'?'aria-current="page"':''}>${word('关于我','About')}</a>${github()}</nav>
      <div class="tools"><button data-click="lang" class="lang" aria-label="${word('Switch to English','切换到中文')}">${icon('Languages',18)}${word('EN','中文')}</button>
      <a class="talk" href="#talk">${icon('BookOpen',17)}${word('演示稿','Talk')}</a></div></div></header>`;
  }
  const back=()=>`<a class="back" href="#home">${icon('ArrowLeft',17)}${word('返回作品','Back to work')}</a>`;
  function stage(w){
    return `<div class="space"><div class="grid"></div><div class="orbit"></div>
      <div class="surface" data-light="0" role="img" aria-label="${t(w.name)} · ${word('原创示意模型','Illustrative model')}">
        <img src="assets/${w.image}.webp" alt=""></div></div>`;
  }
  function mode(){
    return `<div class="modes"><button data-click="flat" data-mode ${studio.failed||studio.mobile.matches?'hidden':''}>${icon(flat?'Box':'PanelsTopLeft',16)}${flat?'3D':word('平面浏览','Flat view')}</button>
      ${!flat&&!studio.failed&&!studio.mobile.matches?button('reset','RotateCcw',word('复位视角','Reset view')):''}</div>`;
  }
  function landing(){
    const w=works[index];
    return `<main class="home" tabindex="-1"><section class="scene" data-key="${w.id}">
      ${stage(w)}
      <div class="wrap scene-ink">
        <div class="bio"><div class="overline"><i></i>${word('个人作品集','Portfolio')} &nbsp; / &nbsp; 2026</div>
        <h1>${signature}<span>.</span></h1>
        <h2>${t(profile.intro)}</h2><p>${t(profile.sub)}</p>
        <div class="active-work" aria-live="polite"><span class="no">${two(index+1)} / ${two(works.length)}</span><strong>${t(w.name)}</strong></div>
        ${go('#'+w.id,word('查看项目','View project'))}</div>
        <div class="control-row">${mode()}<div class="arrows">${button('prev','ChevronLeft',word('上一个展项','Previous exhibit'))}${button('next','ChevronRight',word('下一个展项','Next exhibit'))}</div></div>
      </div></section>
      <div class="rail wrap" style="--count:${works.length}">${works.map((p,i)=>`<div class="tile" data-selected="${i===index}">
        <button class="select" data-click="choose:${i}" aria-pressed="${i===index}"><img alt="" src="assets/${p.image}.webp"><span><small>${two(i+1)} &nbsp; / &nbsp; ${t(p.area)}</small><b>${t(p.short)}</b></span></button>
        <a href="#${p.id}" title="${t(p.name)}" aria-label="${t(p.name)}">${icon('ArrowUpRight',21)}</a></div>`).join('')}</div></main>`;
  }
  function poster(){
    const hands=step===0, mask=step===1;
    const figure=(left)=>{
      const line=left?'#75e0c9':'#ffb664';
      return `<g transform="${left?'':'translate(560 0) scale(-1 1)'}" stroke="${line}" fill="none">
      ${mask?`<path d="M162 95 L194 207 171 325 M174 156 L232 198 280 212 M157 159 120 215 112 254 M192 210 209 339" opacity=".24" stroke-linecap="round" stroke-width="68"/>`:''}
      <circle cx="171" cy="87" r="27" stroke-width="3"/><path stroke-width="6" stroke-linejoin="round" d="M170 114 166 147 184 226 160 284 153 359 M184 226 200 291 222 343 M111 258 124 193 140 150 197 145 235 193 280 212"/>
      ${[[170,114],[166,147],[184,226],[160,284],[153,359],[200,291],[222,343],[111,258],[124,193],[140,150],[197,145],[235,193],[280,212]].map(p=>`<circle cx="${p[0]}" cy="${p[1]}" r="6" stroke-width="2" fill="#18262a"/>`).join('')}</g>`;
    };
    return `<div class="sketch"><svg viewBox="0 0 560 420" role="img" aria-label="${word('左右手腕接触示意','Diagram of wrist contact')}">
    ${hands||mask?'':'<path fill="#335452" d="M0 240L150 109 300 228 450 130 560 230 V420H0Z"/><path fill="#213737" d="M0 265L560 223V420H0Z"/><circle fill="#ffb468" cx="318" cy="94" r="38"/>'}
    ${figure(true)}${figure(false)}<circle cx="280" cy="212" r="23" stroke="#fff" stroke-dasharray="3 4" fill="none"/></svg><small>${word('原理示意 · 非模型输出','Illustration, not model output')}</small></div>`;
  }
  const samples=[['成图','Result'],['输入','Inputs'],['骨架','Pose'],['区域','Masks'],['手部','Detail']];
  function archiveImages(){
    const src=local.pair.pictures;
    return `<div class="fileset"><div class="photo p${sample}">
      <img src="assets/${src[sample]}" alt="${t(samples[sample])}">${sample===1?`<img src="assets/${src[5]}" alt="${word('右侧人物','Right character')}">`:''}</div>
      ${segment('sample',samples.map(t),sample)}
      <p class="cue" aria-live="polite">${t(local.pair.captions[sample])}</p></div>`;
  }
  function errorText() {
    const d=estimate-40;
    return `${d>0?'+':''}${d} ${word('个百分点','pp')}`;
  }
  function comparison(){
    return `<div class="chart"><small>${word('教学示例 · 非实验数据','Illustration, not experimental data')}</small>
      <h2>${word('每 100 笔贷款','Per 100 loans')}</h2>
      <div class="label">${word('观察违约率','Observed rate')}<b>40%</b></div><div class="track"><i style="width:40%"></i></div>
      <label for="prediction" class="label">${word('预测均值','Mean prediction')}<b id="pred">${estimate}%</b></label>
      <input type="range" min="0" max="100" id="prediction" value="${estimate}" style="--value:${estimate}%">
      <div class="label">${word('组内误差','Group error')}<output for="prediction">${errorText()}</output></div></div>`;
  }
  const lights=[['机库','Hangar'],['阴天','Overcast'],['傍晚','Dusk']];
  function exhibit(w) {
    if(w.id==='aviation')return `<div class="display">${stage(w)}${segment('light',lights.map(t),light)}</div>`;
    if(w.id==='pair')return local?archiveImages():poster();
    return comparison();
  }
  function detail(){
    const w=works[index], record=local?.[w.id];
    return `<main class="wrap detail" tabindex="-1"><div class="sub">${back()}<span>${two(index+1)} / ${two(works.length)} &nbsp; ${t(w.area)}</span></div>
      <div class="case"><div class="case-copy"><h1>${t(w.name)}</h1><p class="lead">${t(w.lead)}</p>
        ${segment('step',w.steps.map(s=>t(s[0])),step)}
        <p class="explain" aria-live="polite">${t(w.steps[step][1])}</p>
        <p class="finding">${t(w.takeaway)}</p></div>
        <div class="visual">${exhibit(w)}</div></div>
        ${record?`<section class="archive"><small>${t(record.source)}</small><h2>${t(record.title)}</h2>
          <div><p>${t(record.summary)}</p><p>${t(record.result)}</p></div>
          ${record.link?go(record.href,t(record.link)):''}</section>`:''}
      <div class="next">${back()}${go('#'+works[(index+1)%works.length].id,t(works[(index+1)%works.length].name),'ArrowRight')}</div></main>`;
  }
  function pageText(){
    const talk=page==='talk';
    return `<main class="wrap writing" tabindex="-1"><div class="sub">${back()}${talk?button('print','Printer',word('打印口述稿','Print script')):github()}</div>
      <h1>${talk?word('面试口述稿','Interview script'):word('你好，我是 ','Hi, I’m ')+signature}<span>.</span></h1>
      <p class="lead">${talk?word('建议用时 90 秒','Target: 90 seconds'):t(profile.intro)+' '+t(profile.sub)}</p>
      ${talk?'':`<div class="names">${[...works.map(w=>t(w.short)), 'HomeVerse'].map(name=>`<span>${name}</span>`).join('')}</div>`}
      ${works.map((w,i)=>`<section class="part"><a href="#${w.id}"><small>${two(i+1)} / ${t(w.area)}</small><h2>${t(w.name)} ${icon('ArrowUpRight',18)}</h2></a><p>${talk?t((local?.talk||profile.talk)[i]):t(w.takeaway)}</p></section>`).join('')}
      ${local?`<p><a href="lab.html#notes">${word('早期两项课程演示稿','Earlier course talk')} ${icon('ArrowUpRight',17)}</a></p>`:''}</main>`;
  }
  function paint(focus,nav=false){
    const y=window.scrollY;
    const w=works[index];
    document.documentElement.lang=en?'en':'zh-CN';
    document.title=signature+' · '+(home()?word('计算机视觉与机器学习','Vision and machine learning'):page==='about'?word('关于我','About'):page==='talk'?word('面试口述稿','Talk'):t(w.name));
    document.body.dataset.page=page;
    $('#page').innerHTML=header()+(home()?landing():['about','talk'].includes(page)?pageText():detail())+
      `<footer><div class="wrap"><span>© 2026 ${signature}</span>${local?`<a href="lab.html#home">${icon('Box',16)} ${word('早期实验台','Original lab')}</a>`:''}${github()}</div></footer>`;
    studio.mount($('.surface'),w.id,flat).then(()=>{
      if($('.surface')&&page==='aviation')studio.lighting(light);
      if(studio.failed) $('.modes')?.remove();
    });
    if(nav)$('main').focus({preventScroll:true});
    if(focus)$(`[data-click="${focus}"]`)?.focus({preventScroll:true});
    window.scrollTo(0,nav?0:y);
  }
  function route(){
    const id=location.hash.slice(1), next=works.findIndex(w=>w.id===id);
    if(local&&['method','limits','summary','notes','demo-1','demo-2','demo-3'].includes(id)){
      location.replace('lab.html#'+id);return;
    }
    page=next<0&&!['talk','about'].includes(id)?'home':id;
    if(next>=0)index=next;
    light=step=sample=0;estimate=32;
    paint(null,true);
  }
  document.addEventListener('click',e=>{
    const key=e.target.closest('[data-click]')?.dataset.click;
    if(!key)return;
    const [k,v]=key.split(':');
    if(k==='print')return window.print();
    if(k==='reset')return studio.reset();
    if(k==='lang'){en=!en;storage.set('lang',en?'en':'zh')}
    if(k==='flat'){flat=!flat;storage.set('flat',flat?'1':'0')}
    if(k==='choose')index=+v;
    if(k==='next'||k==='prev')index=(index+(k==='next'?1:-1)+works.length)%works.length;
    if(k==='step')step=+v;
    if(k==='sample')sample=+v;
    if(k==='light'){
      light=+v;studio.lighting(light);
      document.querySelectorAll('.display .segment button').forEach((b,i)=>b.setAttribute('aria-pressed',i===light));
      return;
    }
    paint(key);
  });
  document.addEventListener('input',e=>{
    if(e.target.id!=='prediction')return;
    estimate=+e.target.value;
    e.target.style.setProperty('--value',estimate+'%');
    $('#pred').textContent=estimate+'%';$('output').textContent=errorText();
  });
  studio.mobile.addEventListener?.('change',()=>paint());
  window.addEventListener('hashchange',route);
  route();
})();
