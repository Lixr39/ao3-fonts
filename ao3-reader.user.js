// ==UserScript==
// @name         AO3 阅读器 · 欣然定制版
// @namespace    https://archiveofourown.org
// @version      2.0
// @description  自定义阅读体验 · 5款精选中文字体 · 段落高亮 · 摘录 · 阅读位置记忆
// @match        https://archiveofourown.org/*
// @grant        none
// @run-at       document-end
// ==/UserScript==

(function () {
  'use strict';

  // ── 字体配置 (从GitHub Pages加载) ──
  var FONT_BASE = 'https://lixr39.github.io/ao3-fonts/fonts/';
  var CUSTOM_FONTS = [
    { id: 'ChillHuoFangSong', name: '寒鸱霍方宋', file: 'ChillHuoFangSong.ttf', fmt: 'truetype' },
    { id: 'HuiwenMincho',     name: '汇文明朝',   file: 'HuiwenMincho.otf',     fmt: 'opentype' },
    { id: 'RunzhiKangxi',     name: '润植康熙',   file: 'RunzhiKangxi.ttf',     fmt: 'truetype' },
    { id: 'ChillZhuo',        name: '寒鸱拙楷',   file: 'ChillZhuo.ttf',        fmt: 'truetype' },
    { id: 'PFanHuTuTi',       name: '排版糊涂体', file: 'PFanHuTuTi.ttf',       fmt: 'truetype' },
  ];

  // 注入@font-face
  var fontStyle = document.createElement('style');
  fontStyle.textContent = CUSTOM_FONTS.map(function(f) {
    return '@font-face { font-family: "' + f.id + '"; src: url("' + FONT_BASE + f.file + '") format("' + f.fmt + '"); font-display: swap; }';
  }).join('\n');
  document.head.appendChild(fontStyle);

  var FONT_OPTIONS = [
    { id: 'ChillHuoFangSong', name: '寒鸱霍方宋', stack: '"ChillHuoFangSong","STFangsong","FangSong",serif' },
    { id: 'HuiwenMincho',     name: '汇文明朝',   stack: '"HuiwenMincho","Hiragino Mincho ProN","Yu Mincho",serif' },
    { id: 'RunzhiKangxi',     name: '润植康熙',   stack: '"RunzhiKangxi","KaiTi","STKaiti",serif' },
    { id: 'ChillZhuo',        name: '寒鸱拙楷',   stack: '"ChillZhuo","KaiTi","STKaiti",serif' },
    { id: 'PFanHuTuTi',       name: '排版糊涂体', stack: '"PFanHuTuTi","STXihei",sans-serif' },
    { id: 'default',           name: '系统默认',   stack: '"Noto Serif SC","Source Han Serif SC","STSong",Georgia,serif' },
  ];

  function stGet(k,d){try{var v=localStorage.getItem('ao3r_'+k);return v!==null?JSON.parse(v):d}catch(e){return d}}
  function stSet(k,v){try{localStorage.setItem('ao3r_'+k,JSON.stringify(v))}catch(e){}}

  var S = {
    theme:       stGet('theme','dark'),
    fontSize:    stGet('fontSize',19),
    lineHeight:  stGet('lineHeight',1.9),
    maxWidth:    stGet('maxWidth',800),
    paraSpacing: stGet('paraSpacing',0.8),
    indent:      stGet('indent',true),
    focusMode:   stGet('focusMode',true),
    hlColor:     stGet('hlColor','#ffe066'),
    fontId:      stGet('fontId','ChillHuoFangSong'),
  };

  var THEMES = {
    white:{bg:'#fff',text:'#1a1a1a',link:'#0055bb',meta:'#f0f0f0',bd:'rgba(0,0,0,0.1)',pb:'#f8f8f8',pt:'#333'},
    sepia:{bg:'#f5f0e6',text:'#3d2b1f',link:'#8b4513',meta:'#ede8de',bd:'rgba(100,60,20,0.15)',pb:'#ede5d5',pt:'#3d2b1f'},
    dark:{bg:'#1e1e2e',text:'#cdd6f4',link:'#89b4fa',meta:'#181825',bd:'rgba(255,255,255,0.08)',pb:'#181825',pt:'#cdd6f4'},
    night:{bg:'#0f0f0f',text:'#b8b8b8',link:'#7c7cff',meta:'#0a0a0a',bd:'rgba(255,255,255,0.05)',pb:'#0a0a0a',pt:'#b8b8b8'},
  };

  function getFontStack(){
    for(var i=0;i<FONT_OPTIONS.length;i++){if(FONT_OPTIONS[i].id===S.fontId)return FONT_OPTIONS[i].stack;}
    return FONT_OPTIONS[0].stack;
  }

  function applyTheme(){
    var t=THEMES[S.theme]||THEMES.dark;
    var fs=getFontStack();
    var el=document.getElementById('ao3r-css');
    if(!el){el=document.createElement('style');el.id='ao3r-css';document.head.appendChild(el);}
    el.textContent='body,#main{background:'+t.bg+'!important}'
+'#workskin,.wrapper,#chapters,.userstuff{background:transparent!important}'
+'#header{background:'+t.meta+'!important;border-bottom:1px solid '+t.bd+'!important}'
+'#header a,#header a:visited{color:'+t.link+'!important}'
+'#workskin{max-width:'+S.maxWidth+'px!important;margin:0 auto!important;padding:0 16px!important}'
+'.userstuff,.userstuff p,.userstuff li,.userstuff blockquote,.userstuff h1,.userstuff h2,.userstuff h3,.userstuff h4{font-family:'+fs+'!important;font-size:'+S.fontSize+'px!important;line-height:'+S.lineHeight+'!important;color:'+t.text+'!important}'
+'.userstuff p{margin-bottom:'+S.paraSpacing+'em!important;text-indent:'+(S.indent?'2em':'0')+'!important}'
+'.userstuff blockquote{border-left:3px solid '+t.bd+'!important;padding-left:1.2em!important;text-indent:0!important}'
+'#workskin a,#chapters a{color:'+t.link+'!important}'
+'.preface,.chapter .preface{background:transparent!important;border:1px solid '+t.bd+'!important;border-radius:4px!important}'
+'.preface .title,.preface .byline,.preface .summary{color:'+t.text+'!important;background:transparent!important}'
+'.work.meta.group,dl.work.meta.group{background:'+t.meta+'!important;border-color:'+t.bd+'!important;color:'+t.text+'!important}'
+'.work.meta.group a{color:'+t.link+'!important}'
+(S.focusMode?'#header,#footer,dl.work.meta.group,#feedback,.comments,.respond{display:none!important}':'')
+'.ao3r-badge{display:inline-block;font-size:10px;padding:1px 5px;background:rgba(108,99,255,0.15);border:1px solid rgba(108,99,255,0.3);border-radius:3px;color:#a598ff;margin-left:6px;vertical-align:middle}'
+'.ao3r-fab{position:fixed;bottom:20px;left:20px;z-index:99999;width:48px;height:48px;border-radius:50%;background:#6c63ff;color:#fff;border:none;font-size:22px;box-shadow:0 4px 12px rgba(108,99,255,0.4);-webkit-tap-highlight-color:transparent;display:flex;align-items:center;justify-content:center;line-height:1}'
+'.ao3r-panel{position:fixed;bottom:80px;left:20px;z-index:99998;width:290px;max-height:70vh;overflow-y:auto;background:'+t.pb+';color:'+t.pt+';border-radius:16px;padding:20px;display:none;box-shadow:0 8px 32px rgba(0,0,0,0.3);font-family:-apple-system,"Noto Sans SC",sans-serif;font-size:13px;-webkit-overflow-scrolling:touch}'
+'.ao3r-panel.show{display:block}'
+'.ao3r-panel h3{margin:0 0 12px;font-size:15px;font-weight:700}'
+'.ao3r-panel label{display:flex;justify-content:space-between;align-items:center;margin:8px 0}'
+'.ao3r-row{display:flex;gap:6px;margin:8px 0;flex-wrap:wrap}'
+'.ao3r-tb{flex:1;min-width:50px;padding:8px 0;border-radius:8px;border:2px solid transparent;font-size:12px;background:rgba(128,128,128,0.15);color:inherit;-webkit-tap-highlight-color:transparent;text-align:center}'
+'.ao3r-tb.on{border-color:#6c63ff;background:rgba(108,99,255,0.2)}'
+'.ao3r-panel input[type=range]{width:100px;accent-color:#6c63ff}'
+'.ao3r-panel select{width:100%;padding:6px 8px;border-radius:8px;border:1px solid rgba(128,128,128,0.3);background:rgba(128,128,128,0.1);color:inherit;font-size:13px;font-family:inherit;-webkit-appearance:none;appearance:none}'
+'.ao3r-val{min-width:45px;text-align:right;font-variant-numeric:tabular-nums}'
+'.ao3r-hlr{display:flex;gap:8px;margin:8px 0}'
+'.ao3r-hld{width:30px;height:30px;border-radius:50%;border:3px solid transparent;-webkit-tap-highlight-color:transparent}'
+'.ao3r-hld.on{border-color:#6c63ff}'
+'.ao3r-exbtn{position:fixed;bottom:20px;right:20px;z-index:99999;background:#6c63ff;color:#fff;border:none;border-radius:24px;padding:10px 20px;font-size:14px;font-family:-apple-system,sans-serif;box-shadow:0 4px 12px rgba(108,99,255,0.4);display:none;-webkit-tap-highlight-color:transparent}'
+'.ao3r-exbtn.show{display:block}'
+'.ao3r-exl{margin-top:8px;max-height:200px;overflow-y:auto;-webkit-overflow-scrolling:touch}'
+'.ao3r-exi{padding:8px;margin:4px 0;border-radius:8px;font-size:12px;background:rgba(128,128,128,0.1);line-height:1.5;position:relative;word-break:break-word}'
+'.ao3r-exd{position:absolute;top:4px;right:8px;opacity:0.5;font-size:16px}';
  }

  applyTheme();

  // ── FAB ──
  var fab=document.createElement('button');fab.className='ao3r-fab';fab.innerHTML='&#9881;';document.body.appendChild(fab);

  // ── Panel ──
  var panel=document.createElement('div');panel.className='ao3r-panel';
  var tn={white:'白天',sepia:'米黄',dark:'深色',night:'夜间'};
  var hc=['#ffe066','#b5f5c0','#b5e8f5','#f5b5d0','#e8d5b5'];
  var h='<h3>AO3 阅读器 v2.0</h3><div class="ao3r-row">';
  for(var k in THEMES)h+='<button class="ao3r-tb'+(S.theme===k?' on':'')+'" data-t="'+k+'">'+tn[k]+'</button>';
  h+='</div>';
  h+='<label>字体</label><select id="ao3rFont">';
  for(var i=0;i<FONT_OPTIONS.length;i++) h+='<option value="'+FONT_OPTIONS[i].id+'"'+(S.fontId===FONT_OPTIONS[i].id?' selected':'')+'>'+FONT_OPTIONS[i].name+'</option>';
  h+='</select>';
  h+='<label>字号<span><input type="range" id="ao3rFs" min="14" max="28" value="'+S.fontSize+'"><span class="ao3r-val">'+S.fontSize+'px</span></span></label>';
  h+='<label>行距<span><input type="range" id="ao3rLh" min="1.2" max="2.5" step="0.1" value="'+S.lineHeight+'"><span class="ao3r-val">'+S.lineHeight+'</span></span></label>';
  h+='<label>宽度<span><input type="range" id="ao3rMw" min="500" max="1200" step="20" value="'+S.maxWidth+'"><span class="ao3r-val">'+S.maxWidth+'px</span></span></label>';
  h+='<label>段距<span><input type="range" id="ao3rPs" min="0" max="2" step="0.1" value="'+S.paraSpacing+'"><span class="ao3r-val">'+S.paraSpacing+'em</span></span></label>';
  h+='<label>首行缩进<input type="checkbox" id="ao3rIn" '+(S.indent?'checked':'')+'></label>';
  h+='<label>专注模式<input type="checkbox" id="ao3rFo" '+(S.focusMode?'checked':'')+'></label>';
  h+='<div style="margin-top:8px;font-weight:600">高亮颜色</div><div class="ao3r-hlr">';
  for(var i=0;i<hc.length;i++)h+='<div class="ao3r-hld'+(S.hlColor===hc[i]?' on':'')+'" data-c="'+hc[i]+'" style="background:'+hc[i]+'"></div>';
  h+='</div>';
  h+='<div style="margin-top:12px;font-weight:600">摘录</div><div class="ao3r-exl" id="ao3rEx"></div>';
  panel.innerHTML=h;document.body.appendChild(panel);

  // ── FAB click ──
  fab.addEventListener('touchend',function(e){e.preventDefault();panel.classList.toggle('show');if(panel.classList.contains('show'))loadExcerpts();},{passive:false});
  fab.addEventListener('click',function(e){e.preventDefault();panel.classList.toggle('show');if(panel.classList.contains('show'))loadExcerpts();});
  document.addEventListener('click',function(e){if(panel.classList.contains('show')&&!panel.contains(e.target)&&e.target!==fab)panel.classList.remove('show');});

  // ── Font selector ──
  var fontSel=document.getElementById('ao3rFont');
  if(fontSel) fontSel.addEventListener('change',function(){S.fontId=fontSel.value;stSet('fontId',S.fontId);applyTheme();});

  // ── Theme buttons ──
  var tbs=panel.querySelectorAll('.ao3r-tb');
  for(var i=0;i<tbs.length;i++){tbs[i].addEventListener('click',function(e){e.preventDefault();S.theme=this.dataset.t;stSet('theme',S.theme);var all=panel.querySelectorAll('.ao3r-tb');for(var j=0;j<all.length;j++)all[j].classList.remove('on');this.classList.add('on');applyTheme();});}

  // ── Sliders ──
  function bindSlider(id,key,fmt,parse){var el=document.getElementById(id);if(!el)return;var val=el.parentElement.querySelector('.ao3r-val');el.addEventListener('input',function(){S[key]=parse(el.value);if(val)val.textContent=fmt(S[key]);stSet(key,S[key]);applyTheme();});}
  bindSlider('ao3rFs','fontSize',function(v){return v+'px'},parseInt);
  bindSlider('ao3rLh','lineHeight',function(v){return parseFloat(v).toFixed(1)},parseFloat);
  bindSlider('ao3rMw','maxWidth',function(v){return v+'px'},parseInt);
  bindSlider('ao3rPs','paraSpacing',function(v){return parseFloat(v).toFixed(1)+'em'},parseFloat);

  // ── Checkboxes ──
  var inEl=document.getElementById('ao3rIn');if(inEl)inEl.addEventListener('change',function(){S.indent=inEl.checked;stSet('indent',S.indent);applyTheme();});
  var foEl=document.getElementById('ao3rFo');if(foEl)foEl.addEventListener('change',function(){S.focusMode=foEl.checked;stSet('focusMode',S.focusMode);applyTheme();});

  // ── Highlight color dots ──
  var dots=panel.querySelectorAll('.ao3r-hld');
  for(var i=0;i<dots.length;i++){dots[i].addEventListener('click',function(e){e.preventDefault();S.hlColor=this.dataset.c;stSet('hlColor',S.hlColor);var all=panel.querySelectorAll('.ao3r-hld');for(var j=0;j<all.length;j++)all[j].classList.remove('on');this.classList.add('on');});}

  // ── Paragraph highlight ──
  var PK='hl_'+location.pathname;var savedHl=stGet(PK,{});
  var paras=document.querySelectorAll('.userstuff p');
  for(var i=0;i<paras.length;i++){(function(p,idx){p.dataset.idx=idx;if(savedHl[idx])p.style.setProperty('background-color',savedHl[idx],'important');p.addEventListener('click',function(){var sel=window.getSelection();if(sel&&sel.toString().trim())return;var hl=stGet(PK,{});if(hl[idx]){delete hl[idx];p.style.removeProperty('background-color');}else{hl[idx]=S.hlColor;p.style.setProperty('background-color',S.hlColor,'important');}stSet(PK,hl);});})(paras[i],i);}

  // ── Scroll memory ──
  var SK='pos_'+location.pathname;var savedPos=stGet(SK,0);
  if(savedPos>200)setTimeout(function(){window.scrollTo({top:savedPos,behavior:'instant'});},500);
  var sTimer;window.addEventListener('scroll',function(){clearTimeout(sTimer);sTimer=setTimeout(function(){stSet(SK,window.scrollY);},600);},{passive:true});

  // ── Read mark ──
  var wm=location.pathname.match(/\/works\/(\d+)/);
  if(wm){var rd=stGet('readWorks',{});rd[wm[1]]={t:Date.now()};stSet('readWorks',rd);}
  var rw=stGet('readWorks',{});var links=document.querySelectorAll('li.work.blurb h4 a, li.bookmark.blurb h4 a');
  for(var i=0;i<links.length;i++){var mm=links[i].href.match(/\/works\/(\d+)/);if(mm&&rw[mm[1]]&&!links[i].parentElement.querySelector('.ao3r-badge')){var b=document.createElement('span');b.className='ao3r-badge';b.textContent='已读';links[i].after(b);}}

  // ── Excerpt button ──
  var exBtn=document.createElement('button');exBtn.className='ao3r-exbtn';exBtn.textContent='📌 存入摘录';document.body.appendChild(exBtn);
  document.addEventListener('selectionchange',function(){setTimeout(function(){var sel=window.getSelection();var txt=sel?sel.toString().trim():'';if(txt.length>5&&txt.length<500)exBtn.classList.add('show');else exBtn.classList.remove('show');},300);});
  exBtn.addEventListener('touchend',function(e){e.preventDefault();saveExcerpt();},{passive:false});
  exBtn.addEventListener('click',function(e){e.preventDefault();saveExcerpt();});

  function saveExcerpt(){var sel=window.getSelection();var txt=sel?sel.toString().trim():'';if(!txt)return;var ex=stGet('excerpts',[]);ex.unshift({id:Date.now(),text:txt,title:document.title.replace(' - Archive of Our Own','').trim(),t:Date.now()});stSet('excerpts',ex.slice(0,100));exBtn.textContent='✓ 已存入';exBtn.classList.remove('show');if(sel)sel.removeAllRanges();setTimeout(function(){exBtn.textContent='📌 存入摘录';},1500);}

  // ── Excerpts list ──
  function loadExcerpts(){var list=document.getElementById('ao3rEx');if(!list)return;var ex=stGet('excerpts',[]);if(!ex.length){list.innerHTML='<div style="opacity:0.5">暂无摘录</div>';return;}var h='';for(var i=0;i<Math.min(ex.length,20);i++){var t=ex[i].text.length>80?ex[i].text.slice(0,80)+'...':ex[i].text;h+='<div class="ao3r-exi">'+t+'<span class="ao3r-exd" data-id="'+ex[i].id+'">×</span></div>';}list.innerHTML=h;var dels=list.querySelectorAll('.ao3r-exd');for(var i=0;i<dels.length;i++){dels[i].addEventListener('click',function(ev){ev.stopPropagation();var id=parseInt(this.dataset.id);var arr=stGet('excerpts',[]).filter(function(e){return e.id!==id});stSet('excerpts',arr);loadExcerpts();});}}
})();
