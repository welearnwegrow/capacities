(function(){
  var KEY='ioc-assess-v1';
  var BANDS=[{name:'Personal Grounding (Power within)',color:'#46716f'},{name:'Collective Strategy (Power with)',color:'#5b6733'},{name:'Systemic Action (Power to)',color:'#a8542d'}];
  var LV=['','Emerging (0-2)','Developing (2-5)','Effective (5-10)','Influential (10+)'];
  // Heading of the results and the saved PDF. The line under it is REPORT_SUB plus the person's name, if known.
  var REPORT_TITLE='My Systems Change Practice', REPORT_SUB='Self-assessment';
  // Message the WhatsApp invite opens with; the person can edit it before sending.
  var INVITE_TEXT='I just mapped my systems change practice across 21 learning areas. You can try it here: https://welearnwegrow.github.io/capacities/descriptors.html';
  var SCALE_NAME='Levels of Practice';
  var levels={}, meta={}, assessOn=false, cellMap={};
  try{ levels=JSON.parse(localStorage.getItem(KEY)||'{}')||{}; }catch(e){ levels={}; }
  function save(){ try{ localStorage.setItem(KEY, JSON.stringify(levels)); }catch(e){} }
  function paint(cell,on,color){ if(on){ cell.style.boxShadow='inset 0 0 0 2px '+color; cell.style.background=color+'22'; } else { cell.style.boxShadow=''; cell.style.background=''; } }
  function updateCount(){ var el=document.getElementById('ioc-assess-count'); if(el){ el.textContent=Object.keys(levels).length+' of 21 rated'; } }
  function setLevel(name,cells,lv){
    var cur=levels[name];
    cells.forEach(function(c){ paint(c,false); });
    if(cur===lv){ delete levels[name]; } else { levels[name]=lv; paint(cells[lv-1],true,BANDS[meta[name].band].color); }
    save(); updateCount();
  }
  function repaint(){ Object.keys(cellMap).forEach(function(name){ var cs=cellMap[name]; cs.forEach(function(c){ paint(c,false); }); var lv=levels[name]; if(lv){ paint(cs[lv-1],true,BANDS[meta[name].band].color); } }); }
  function wrapLabel(s){ var words=s.split(' '), lines=[], cur=''; words.forEach(function(w){ if((cur+' '+w).trim().length>15){ if(cur) lines.push(cur); cur=w; } else { cur=(cur?cur+' ':'')+w; } }); if(cur) lines.push(cur); return lines; }
  function radarSVG(islands,color){
    var n=islands.length, cx=190, cy=170, R=78, svg='<svg viewBox="0 52 380 250" width="100%" style="max-width:380px;display:block;margin:0 auto">';
    var i,a,g;
    for(g=1;g<=4;g++){ var pts=''; for(i=0;i<n;i++){ a=-Math.PI/2+i*2*Math.PI/n; pts+=(cx+Math.cos(a)*R*g/4).toFixed(1)+','+(cy+Math.sin(a)*R*g/4).toFixed(1)+' '; } svg+='<polygon points="'+pts+'" fill="none" stroke="rgba(120,105,75,.18)" stroke-width="1"></polygon>'; }
    for(i=0;i<n;i++){ a=-Math.PI/2+i*2*Math.PI/n; var ex=cx+Math.cos(a)*R, ey=cy+Math.sin(a)*R; svg+='<line x1="'+cx+'" y1="'+cy+'" x2="'+ex.toFixed(1)+'" y2="'+ey.toFixed(1)+'" stroke="rgba(120,105,75,.22)" stroke-width="1"></line>'; var lx=cx+Math.cos(a)*(R+14), ly=cy+Math.sin(a)*(R+14); var anc=Math.abs(Math.cos(a))<0.34?'middle':(Math.cos(a)>0?'start':'end'); var lines=wrapLabel(islands[i]); var sn=Math.sin(a), extra=(lines.length-1)*13; var ty=ly-extra*(sn<-0.8?1:(sn>0.5?0:0.5)); svg+='<text x="'+lx.toFixed(1)+'" y="'+ty.toFixed(1)+'" font-family="PT Sans,sans-serif" font-size="11.5" fill="#6b5d45" text-anchor="'+anc+'" dominant-baseline="middle">'; lines.forEach(function(ln,li){ svg+='<tspan x="'+lx.toFixed(1)+'" dy="'+(li===0?0:13)+'">'+ln.replace(/&/g,'&amp;')+'</tspan>'; }); svg+='</text>'; }
    var dp='', any=false; for(i=0;i<n;i++){ a=-Math.PI/2+i*2*Math.PI/n; var lv=levels[islands[i]]||0; if(lv)any=true; dp+=(cx+Math.cos(a)*R*lv/4).toFixed(1)+','+(cy+Math.sin(a)*R*lv/4).toFixed(1)+' '; }
    if(any) svg+='<polygon points="'+dp+'" fill="'+color+'33" stroke="'+color+'" stroke-width="2"></polygon>';
    svg+='</svg>'; return svg;
  }
  function generate(){
    var bandIslands=[[],[],[]];
    Object.keys(meta).forEach(function(name){ bandIslands[meta[name].band].push({name:name, order:meta[name].order}); });
    bandIslands.forEach(function(arr){ arr.sort(function(a,b){return a.order-b.order;}); });
    var rated=Object.keys(levels).length;
    var dstr=new Date().toLocaleDateString(undefined,{year:'numeric',month:'long',day:'numeric'});
    var html='<div style="padding:34px 34px 30px">';
    html+='<div style="display:flex;justify-content:space-between;align-items:baseline;flex-wrap:wrap;gap:10px;margin-bottom:24px"><h2 style="font-family:Newsreader,serif;font-weight:600;font-size:26px;color:#6e4f1e;margin:0">'+REPORT_TITLE+'<span style="display:block;margin-top:5px;font-family:PT Sans,sans-serif;font-weight:400;font-size:14px;color:#6b5d45">'+[REPORT_SUB].concat((function(){ try{ var w=JSON.parse(localStorage.getItem('ioc-assess-who')||'null'); if(w&&w.n){ var d=document.createElement('div'); d.textContent=w.n; return [d.innerHTML]; } }catch(e){} return []; })()).filter(Boolean).join(' \u00b7 ')+'</span></h2><div class="ioc-noprint" style="display:flex;flex-wrap:wrap;align-items:center;gap:10px;margin-right:52px"><button id="ioc-assess-print" type="button" class="ioc-noprint" style="font-family:PT Sans,sans-serif;font-size:13px;font-weight:700;color:#fff;background:#6e4f1e;border:none;border-radius:20px;padding:9px 18px;cursor:pointer">Save as PDF</button><a id="ioc-assess-invite" href="https://wa.me/?text='+encodeURIComponent(INVITE_TEXT)+'" target="_blank" rel="noopener" aria-label="Invite someone on WhatsApp" title="Invite someone on WhatsApp" style="display:inline-flex;align-items:center;gap:7px;font-family:PT Sans,sans-serif;font-size:13px;font-weight:700;color:#2e4a48;background:#fff;border:1px solid rgba(70,113,111,.45);border-radius:20px;padding:8px 16px;text-decoration:none"><svg viewBox="0 0 24 24" width="17" height="17" fill="#25D366" aria-hidden="true" style="flex:none"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z"></path></svg>Invite someone</a></div></div>';
    html+='<div class="ioc-radars" style="display:grid;grid-template-columns:repeat(3,1fr);gap:18px;margin-bottom:24px">';
    BANDS.forEach(function(b,bi){ var names=bandIslands[bi].map(function(o){return o.name;}); html+='<div style="text-align:center"><div style="font-family:PT Serif,serif;font-weight:700;font-size:15px;color:'+b.color+';margin-bottom:6px">'+b.name+'</div>'+radarSVG(names,b.color)+'</div>'; });
    html+='</div>';
    html+='<div class="ioc-levels" style="display:grid;grid-template-columns:repeat(4,1fr);gap:14px">';
    var LVL=['',['Emerging','0\u20132'],['Developing','2\u20135'],['Effective','5\u201310'],['Influential','10+']];
    var lv2;
    for(lv2=4;lv2>=1;lv2--){ (function(lv){
      var names=Object.keys(levels).filter(function(n){return levels[n]===lv;}).sort();
      html+='<div style="background:rgba(244,238,225,.5);border-radius:12px;padding:14px"><div style="display:flex;align-items:center;gap:7px;margin-bottom:8px"><span style="flex:none;width:12px;height:12px;border-radius:50%;background:rgba(70,113,111,'+(0.2+lv*0.2)+')"></span><span class="ioc-lvhead" style="font-family:PT Sans,sans-serif;font-size:13px;line-height:1.35;color:#6b5d45"><b style="color:#3f3a31">'+LVL[lv][0]+'</b> ('+LVL[lv][1]+' years of practice)</span></div>';
      if(names.length){ html+='<div style="font-size:11.5px;color:#8a7a5f;margin:-2px 0 8px 19px">'+names.length+(names.length===1?' area':' areas')+'</div><div style="display:flex;flex-direction:column;gap:6px">'; names.forEach(function(n){ html+='<div style="font-size:12.5px;color:#3f3a31;display:flex;gap:7px;align-items:baseline"><span style="width:6px;height:6px;border-radius:50%;flex:none;background:'+BANDS[meta[n].band].color+'"></span>'+n+'</div>'; }); html+='</div>'; }
      else { html+='<div style="font-size:12px;color:#9a8d76;font-style:italic">None yet</div>'; }
      html+='</div>';
    })(lv2); }
    html+='</div>';
    html+='<div style="margin-top:22px;padding-top:14px;border-top:1px solid #e4dcc8;text-align:center"><span style="font-family:PT Sans,sans-serif;font-size:11px;color:#8a7a5f">Systems Change Learning Guide \u00b7 '+dstr+' \u00b7 '+rated+' of 21 learning areas rated \u00b7 CC BY-NC-ND 4.0</span></div>';
    html+='</div>';
    var box=document.getElementById('ioc-assess-results'); box.innerHTML=html;
    document.getElementById('ioc-assess-overlay').style.display='block';
    var modal=document.getElementById('ioc-assess-modal'); if(modal) modal.scrollTop=0;
    document.getElementById('ioc-assess-overlay').scrollTop=0;
    if(window.track){ window.track('assessment_complete', {rated: rated}); }
    document.getElementById('ioc-assess-print').addEventListener('click',function(){ if(window.iocLogAction) window.iocLogAction('download','Saved self-assessment PDF'); var old=document.title, nm=''; try{ var w=JSON.parse(localStorage.getItem('ioc-assess-who')||'null'); if(w&&w.n) nm='-'+w.n.trim().replace(/[^A-Za-z0-9]+/g,'-').replace(/^-|-$/g,''); }catch(e){} document.title='Self-Assessment'+nm+'-'+(function(t){ return t.getFullYear()+'-'+('0'+(t.getMonth()+1)).slice(-2)+'-'+('0'+t.getDate()).slice(-2); })(new Date()); var back=function(){ document.title=old; window.removeEventListener('afterprint',back); }; window.addEventListener('afterprint',back); window.print(); setTimeout(back,4000); });
  }
  function init(t){
    var grids=document.querySelectorAll('[data-assess-grid]');
    if(grids.length<3){ if(t<80) return requestAnimationFrame(function(){init(t+1);}); }
    grids.forEach(function(g,bi){ var cells=g.children, rows=(cells.length-6)/6, r, lv;
      for(r=0;r<rows;r++){ var base=6+r*6; var name=cells[base].textContent.trim(); meta[name]={band:bi,order:r}; var lvCells=[];
        for(lv=1;lv<=4;lv++){ (function(cell,nm,lev){ lvCells.push(cell); cell.style.cursor='default'; cell.addEventListener('click',function(){ if(!assessOn) return; setLevel(nm,cellMap[nm],lev); }); })(cells[base+1+lv],name,lv); }
        cellMap[name]=lvCells;
      }
    });
    var btn=document.getElementById('ioc-assess-btn');
    if(location.hash==='#start'){ setTimeout(function(){ btn.click(); btn.scrollIntoView ? window.scrollTo({top:btn.getBoundingClientRect().top+window.scrollY-90,behavior:'smooth'}) : 0; },400); }
    function startAssess(){ assessOn=true;
      if(window.track){ window.track('assessment_start'); }
      repaint(); updateCount();
      btn.style.display='none';
      document.getElementById('ioc-assess-fab').style.display='flex';
      Object.keys(cellMap).forEach(function(n){ cellMap[n].forEach(function(c){ c.style.cursor='pointer'; }); });
    }
    function logStart(name,email){
      try{
        var base=window.NOTION_CONNECTOR_URL; if(!base) return;
        fetch(base.replace(/\/$/,'')+'/log-feedback',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({topic:name,email:email||'',source:'self-assessment',comment:'Started the self-assessment'}),keepalive:true}).catch(function(){});
      }catch(e){}
    }
    function openIntro(){
      if(document.getElementById('ioc-assess-intro')) return;
      var ov=document.createElement('div');
      ov.id='ioc-assess-intro';
      ov.style.cssText='position:fixed;inset:0;z-index:90;background:rgba(40,32,22,.45);display:flex;align-items:center;justify-content:center;padding:18px';
      var inp='width:100%;box-sizing:border-box;font-family:PT Sans,sans-serif;font-size:15px;padding:12px 14px;border:1px solid rgba(120,105,75,.35);border-radius:10px;background:#fffdf8;color:#2E2B26';
      ov.innerHTML='<form style="width:100%;max-width:460px;background:#fbf7ee;border:1px solid rgba(176,130,47,.4);border-radius:18px;padding:26px 26px 22px;box-shadow:0 20px 50px rgba(40,30,15,.25);font-family:PT Sans,sans-serif;display:flex;flex-direction:column;gap:14px">'+
        '<div style="font-family:Newsreader,serif;font-size:26px;line-height:1.15;color:#6e4f1e">Take the self-assessment</div>'+
        '<p style="margin:0;font-size:14.5px;line-height:1.6;color:#5a4a2c">For each area, click the box that fits you, from <b>Emerging</b> to <b>Influential</b>. When you are done, tap <b>Generate my radar</b> to see and download your profile.</p>'+
        '<label style="display:flex;flex-direction:column;gap:6px;font-size:13px;font-weight:700;color:#6e5a36">Name<input name="n" required autocomplete="name" style="'+inp+'"></label>'+
        '<label style="display:flex;flex-direction:column;gap:6px;font-size:13px;font-weight:700;color:#6e5a36">Email<input name="e" type="email" required autocomplete="email" style="'+inp+'"></label>'+
        '<p style="margin:0;font-size:12px;line-height:1.5;color:#8a7a5f">We use this only to follow up about the guide. See our <a href="privacy.html" style="color:#8a6a2f">privacy policy</a>.</p>'+
        '<div style="display:flex;gap:10px;justify-content:flex-end;flex-wrap:wrap">'+
        '<button type="button" data-x="1" style="font-family:PT Sans,sans-serif;font-size:14px;font-weight:700;color:#8a7a5f;background:none;border:none;cursor:pointer;padding:10px 12px">Cancel</button>'+
        '<button type="submit" style="font-family:PT Sans,sans-serif;font-size:15px;font-weight:700;color:#fff;background:linear-gradient(120deg,#7a5a22,#5f4718);border:none;border-radius:24px;padding:12px 22px;cursor:pointer">Start →</button></div></form>';
      document.body.appendChild(ov);
      var f=ov.querySelector('form'); f.n.focus();
      ov.querySelector('[data-x]').onclick=function(){ document.querySelectorAll('#ioc-assess-intro').forEach(function(x){ x.remove(); }); };
      ov.addEventListener('click',function(ev){ if(ev.target===ov) ov.remove(); });
      f.addEventListener('submit',function(ev){ ev.preventDefault(); var n=f.n.value.trim(), e=f.e.value.trim(); if(!n||!e) return;
        try{ localStorage.setItem('ioc-assess-who',JSON.stringify({n:n,e:e})); }catch(err){}
        logStart(n,e); document.querySelectorAll('#ioc-assess-intro').forEach(function(x){ x.remove(); }); startAssess(); });
    }
    function openScale(){
      if(document.getElementById('ioc-scale-pop')) return;
      var link=document.getElementById('ioc-scale-link');
      var rows=[
        ['Emerging','0-2 years','You are starting to notice and try things out, in your own life and close surroundings.'],
        ['Developing','2-5 years','You work with others in a group, team or community, and help them take part.'],
        ['Effective','5-10 years','You bring this into how organisations and cities plan, decide and act.'],
        ['Influential','10+ years','You help whole networks, sectors or regions work differently.']
      ];
      var ov=document.createElement('div');
      ov.id='ioc-scale-pop'; ov.className='ioc-noprint';
      ov.style.cssText='position:fixed;inset:0;z-index:90;background:rgba(40,32,22,.45);display:flex;padding:18px;overflow-y:auto';
      ov.innerHTML='<div role="dialog" aria-modal="true" aria-labelledby="ioc-scale-title" style="position:relative;margin:auto;width:100%;max-width:520px;background:#fbf7ee;border:1px solid rgba(176,130,47,.4);border-radius:18px;padding:26px 26px 22px;box-shadow:0 20px 50px rgba(40,30,15,.25);font-family:PT Sans,sans-serif;display:flex;flex-direction:column;gap:14px">'+
        '<button type="button" data-x="1" aria-label="Close" style="position:absolute;top:14px;right:14px;width:36px;height:36px;border:none;border-radius:50%;background:rgba(60,50,25,.1);color:#4a4230;font-size:20px;line-height:1;cursor:pointer">×</button>'+
        '<div id="ioc-scale-title" style="font-family:Newsreader,serif;font-size:26px;line-height:1.15;color:#6e4f1e;padding-right:44px">'+SCALE_NAME+'</div>'+
        '<p style="margin:0;font-size:14.5px;line-height:1.6;color:#5a4a2c">This scale describes how far your practice reaches in a learning area. Each level goes further: from your own life, to a group, to an organisation, to a whole field.</p>'+
        rows.map(function(r,i){ return '<div style="display:flex;gap:12px;align-items:flex-start"><span style="flex:none;width:36px;height:36px;display:flex;align-items:center;justify-content:center"><span style="width:'+(12+i*8)+'px;height:'+(12+i*8)+'px;border-radius:50%;background:rgba(46,113,111,'+(0.4+i*0.2)+')"></span></span><div><div style="font-size:15px;font-weight:700;color:#26302d">'+r[0]+' <span style="font-weight:400;font-size:13px;color:#6b5d45">· '+r[1]+'</span></div><div style="font-size:14px;line-height:1.5;color:#4a4230">'+r[2]+'</div></div></div>'; }).join('')+
        '<p style="margin:0;padding-top:12px;border-top:1px solid #e4dcc8;font-size:13.5px;line-height:1.55;color:#5a4a2c">The years are a rough guide. Choose the level that sounds most like how you work now, even if your years differ. You may be at different levels in different areas.</p></div>';
      function close(){ ov.remove(); document.removeEventListener('keydown',key); if(link) link.focus(); }
      function key(ev){ if(ev.key==='Escape') close(); if(ev.key==='Tab'){ ev.preventDefault(); x.focus(); } }
      document.body.appendChild(ov);
      var x=ov.querySelector('[data-x]'); x.focus();
      x.addEventListener('click',close);
      ov.addEventListener('click',function(ev){ if(ev.target===ov) close(); });
      document.addEventListener('keydown',key);
    }
    if(btn.__iocBound) return; btn.__iocBound=true;
    var sl=document.getElementById('ioc-scale-link'); if(sl) sl.addEventListener('click',openScale);
    btn.addEventListener('click',function(){ var w=(window.iocVisitor&&window.iocVisitor())||{}; logStart(w.n||'Anonymous visitor',w.e||''); startAssess(); });
    document.getElementById('ioc-assess-gen').addEventListener('click',generate);
    document.getElementById('ioc-assess-close').addEventListener('click',function(){ document.getElementById('ioc-assess-overlay').style.display='none'; });
    document.getElementById('ioc-assess-reset').addEventListener('click',function(){ levels={}; save(); assessOn=false; Object.keys(cellMap).forEach(function(n){ cellMap[n].forEach(function(c){ paint(c,false); c.style.cursor='default'; }); }); document.getElementById('ioc-assess-fab').style.display='none'; document.getElementById('ioc-assess-overlay').style.display='none'; btn.style.display='inline-block'; document.getElementById('ioc-assess-results').innerHTML=''; });
  }
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',function(){init(0);}); else init(0);
})();
