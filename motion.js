/* Fuzz Studio • local interactive layer. Plain JavaScript; no CDN, framework or tracking. */
(() => {
  'use strict';
  const all = (selector, root=document) => [...root.querySelectorAll(selector)];
  const name = value => '[data-framer-name="'+value+'"]';
  const named = (value, root=document) => all(name(value), root);
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const fine = matchMedia('(hover:hover) and (pointer:fine)');
  const asset = file => new URL((document.body.dataset.root || './')+'assets/'+file,document.baseURI).href;
  const ease = 'cubic-bezier(.22,1,.36,1)';
  const clamp = x => Math.max(0,Math.min(1,x));
  const onChange = (media, cb) => { if(media.addEventListener)media.addEventListener('change',cb); else media.addListener(cb); };
  function json(id, fallback){ try{return JSON.parse(document.getElementById(id)?.textContent||'null') || fallback;}catch{return fallback;} }

  // Entrance parameters are the data in the editable HTML, not baked into a runtime.
  function entrances(){
    const timings = json('fuzz-appear',{}), breaks=json('fuzz-breakpoints',[]);
    const bp=breaks.find(x=>matchMedia(x.mediaQuery).matches)?.hash;
    const showing = new Map();
    const reveal=(el, delay=0, duration=900, curve=ease)=>{
      const from={opacity:el.style.opacity||'.001',transform:el.style.transform||'none'};
      el.style.opacity='1'; el.style.transform='none'; el.style.willChange='auto';
      if(reduce.matches||!el.animate)return;
      const anim=el.animate([from,{opacity:1, transform:'none'}],{duration,delay,easing:curve,fill:'backwards'});
      showing.set(el,anim); anim.onfinish=()=>showing.delete(el);
    };
    for(const el of all('[data-framer-appear-id]')){
      const vars=timings[el.dataset.framerAppearId]; const transition=(vars?.[bp]||vars?.default)?.animate?.transition||{};
      reveal(el,1000*(transition.delay||0),1000*(transition.duration||.65),Array.isArray(transition.ease)?'cubic-bezier('+transition.ease.join(',')+')':ease);
    }
    const candidates=all('[style*="will-change"]').filter(el=>el.style.willChange.includes('transform')&&Number(el.style.opacity)===0&&el.style.opacity!=='');
    // Per-layer [visible fraction, delay seconds, duration seconds] from the public layout.
    const scrollTiming={"framer-1jdz7yn":[0.2,0,0.9],"framer-14rt47y-container":[0.2,0,0.9],"framer-3mx6uo-container":[0.2,0.1,0.9],"framer-1d5ikpu-container":[0.2,0.2,0.9],"framer-1hnqcrv":[0.2,0,0.9],"framer-9y8t9l-container":[0.2,0,0.9],"framer-17re7em-container":[0.2,0.06,0.9],"framer-rz48aa-container":[0.2,0.12,0.9],"framer-1o8h3hx-container":[0.2,0.18,0.9],"framer-1nzydlt":[0.2,0,0.9],"framer-sfyemz-container":[0.2,0,0.9],"framer-yizl3b-container":[0.2,0.08,0.9],"framer-1gpv61y-container":[0.2,0.16,0.9],"framer-19sxqn0-container":[0.2,0.24,0.9],"framer-14hnpsd-container":[0.2,0,0.9],"framer-17bpkqy":[0.2,0.08,0.9],"framer-uedxhv":[0.2,0.16,0.9],"framer-1hsamgo":[0.2,0,0.9],"framer-1nzu4mq":[0.15,0,0.9],"framer-4716gr":[0.2,0,0.9],"framer-bmnf9f-container":[0.2,0,0.9],"framer-1d21e85-container":[0.2,0.06,0.9],"framer-1jxnug-container":[0.2,0.12,0.9],"framer-n6yeb3-container":[0.2,0.18,0.9],"framer-ohnp16-container":[0.2,0,0.9],"framer-1itr0oa":[0.2,0,0.9],"framer-tknq9w":[0.2,0.1,0.9],"framer-1ml49a7":[0.2,0.2,0.9],"framer-d73tbv":[0.2,0,0.8],"framer-pdqbo":[0.2,0.1,0.9],"framer-1y0yym9":[0.2,0.2,0.9],"framer-1cqe0f":[0.2,0,0.9],"framer-i4vhpj-container":[0.2,0,0.9],"framer-1jp8rzk-container":[0.2,0.05,0.9],"framer-1ps09r6-container":[0.2,0.1,0.9],"framer-1t7iskd-container":[0.2,0.15,0.9],"framer-pkjxe-container":[0.2,0.2,0.9],"framer-1g04irw":[0.2,0,0.9],"framer-14fytn9":[0.2,0.1,0.9],"framer-64ca23":[0.3,0,1.1],"framer-u5xvrk":[0.2,0,0.9],"framer-vvlyqv":[0.15,0,0.9],"framer-dq7y3b":[0.1,0.2,1.1],"framer-1vuly5k":[0.05,0,0.9],"framer-129ay0l":[0.2,0,0.9]};
    const spec=el=>scrollTiming[el.classList[0]]||[0,0,.9];
    const observer='IntersectionObserver' in window?new IntersectionObserver(entries=>{
      for(const {isIntersecting,intersectionRatio,target} of entries){
        const [portion,delay,seconds]=spec(target);
        if(!isIntersecting||intersectionRatio+.00001<portion)continue;
        observer.unobserve(target);reveal(target,delay*1000,seconds*1000);
      }
    },{threshold:[0,.05,.1,.15,.2,.3]}):null;
    const settle=()=>{if(!reduce.matches)return; showing.forEach(a=>a.cancel());showing.clear();candidates.forEach(el=>{observer?.unobserve(el);el.style.opacity='1';el.style.transform='none';el.style.willChange='auto';});};
    for(const el of candidates)if(observer&&!reduce.matches)observer.observe(el);else reveal(el);
    onChange(reduce,settle);
  }

  function navigation(){
    for(const nav of all('nav')){
      const button=nav.querySelector(name('Menu Button')), links=nav.querySelector(name('Links')), cta=nav.querySelector(name('CTA'));
      if(!button||!links)continue;
      links.id='fuzz-phone-navigation';button.setAttribute('aria-controls',links.id);
      const use=button.querySelector('use'); const initial=use?.getAttribute('href');
      const set=open=>{
        nav.classList.toggle('framer-v-12c6fow',!open);nav.classList.toggle('framer-v-1oqyste',open);
        nav.toggleAttribute('data-open',open);button.setAttribute('aria-expanded',String(open));button.setAttribute('aria-label',open?'Close menu':'Open menu');
        for(const part of [links,cta])if(part)part.inert=!open;
        if(use){use.style.display=open?'none':'';if(!open&&initial)use.setAttribute('href',initial);}
        button.classList.toggle('fuzz-close',open);
      };
      set(false);button.addEventListener('click',()=>set(!nav.hasAttribute('data-open')));
      nav.addEventListener('keydown',e=>{if(e.key==='Escape'&&nav.hasAttribute('data-open')){set(false);button.focus();}});
      document.addEventListener('pointerdown',e=>{if(nav.hasAttribute('data-open')&&!nav.contains(e.target))set(false);});
      onChange(matchMedia('(max-width:809.98px)'),()=>set(false));
    }
  }

  const answers = json('portfolio-faq-answers', []);
  function questions(){
    all(name('Accordion')+' [data-framer-name="Closed"]').forEach((item,index)=>{
      const row=item.querySelector(name('Question Row')); if(!row||!answers[index])return;
      item.removeAttribute('tabindex');row.tabIndex=0;row.setAttribute('role','button');row.setAttribute('aria-expanded','false');
      const a=document.createElement('div'),p=document.createElement('p');
      a.id='fuzz-answer-'+(index+1);a.className='framer-17jz6cj';a.dataset.framerName='Answer';a.setAttribute('data-framer-component-type','RichTextContainer');
      p.className='framer-text framer-styles-preset-vpfm6s';p.textContent=answers[index];a.append(p);a.hidden=true;row.setAttribute('aria-controls',a.id);item.append(a);
      function toggle(){
        const open=a.hidden;a.hidden=!open;row.setAttribute('aria-expanded',String(open));item.dataset.framerName=open?'Open':'Closed';
        item.classList.toggle('framer-v-1gcduuy',open);item.classList.toggle('framer-v-ncnkmt',!open);
        if(open&&!reduce.matches&&a.animate)a.animate([{opacity:0,transform:'translateY(-5px)'},{opacity:1,transform:'none'}],{duration:300,easing:ease});
      }
      item.addEventListener('click',toggle);row.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();toggle();}});
    });
  }

  function contact(){
    const form=document.querySelector('form[data-framer-name="Form"]');if(!form)return;
    if(form.hasAttribute('onsubmit'))form.removeAttribute('onsubmit');
    const send=form.querySelector(name('Submit Button')),button=send?.querySelector('button');if(!send)return;
    // This form only opens a draft in the visitor's own mail app. It never sends or POSTs.
    function prepare(e){
      e?.preventDefault();if(!form.reportValidity())return;
      const v=Object.fromEntries(new FormData(form));
      const email=form.dataset.recipient;
      if(!email)return;
      const subject='Project enquiry from '+(v.Name||'the portfolio');
      const body=['Name: '+(v.Name||''),'Email: '+(v.Email||''),'',v.Message||''].join('\r\n');
      const mailto='mailto:'+email+'?subject='+encodeURIComponent(subject)+'&body='+encodeURIComponent(body.replace(/\r?\n/g,'\r\n'));
      const plain='To: '+email+'\nSubject: '+subject+'\n\n'+body;
      let panel=form.querySelector('.fuzz-draft');
      if(!panel){panel=document.createElement('div');panel.className='fuzz-draft';form.append(panel);}
      const status=document.createElement('p');status.className='fuzz-draft-status';status.setAttribute('role','status');
      status.textContent='Nothing has been sent. If your email app didn’t open, try again or copy the draft.';
      const actions=document.createElement('div');actions.className='fuzz-draft-actions';
      const link=document.createElement('a');link.textContent='Open email app';link.href=mailto;
      const copy=document.createElement('button');copy.type='button';copy.textContent='Copy draft';copy.className='fuzz-copy-draft';
      actions.append(link,copy);panel.replaceChildren(status,actions);
      copy.addEventListener('click',async()=>{
        try{
          if(!navigator.clipboard?.writeText)throw new Error('Clipboard unavailable');
          await navigator.clipboard.writeText(plain);
          status.textContent='Draft copied. Paste it into your email app. Nothing has been sent.';
        }catch{
          let field=panel.querySelector('.fuzz-draft-text');
          if(!field){field=document.createElement('textarea');field.className='fuzz-draft-text';field.readOnly=true;
            field.setAttribute('aria-label','Email draft to copy');field.rows=5;field.value=plain;panel.append(field);}
          status.textContent='Copy the selected draft into your email app. Nothing has been sent.';
          field.focus();field.select();
        }
      });
      // No async boundary: allow browsers to hand off mailto on this user gesture.
      link.click();
    }
    form.addEventListener('submit',prepare);
    if(!button){
      send.setAttribute('role','button');send.tabIndex=0;
      send.addEventListener('click',prepare);
      send.addEventListener('keydown',e=>{if(!e.repeat&&(e.key==='Enter'||e.key===' '))prepare(e);});
    }
  }

  function hovers(){
    const selectors=['a[data-framer-name="Light"]','a[data-framer-name="Brand"]','[name="Project Card"][data-framer-name="Default"]','.framer-F9AV9','.framer-JJ3Kg','[name="Submit Button"] > [data-framer-name="Default"]'];
    for(const el of all(selectors.join(','))){
      const highlight=()=>el.classList.add('hover'),stop=()=>el.classList.remove('hover');
      el.addEventListener('pointerenter',()=>{if(fine.matches)highlight();});el.addEventListener('pointerleave',stop);
      el.addEventListener('focusin',highlight);el.addEventListener('focusout',stop);
    }
  }


  function counters(){
    if(reduce.matches||!window.IntersectionObserver)return;
    const sections=all(name('Stats Grid')+' '+name('Number')+' p');
    for(const num of sections){
      const original=num.textContent.trim(),parts=/^(\D*)(\d+)(.*)$/.exec(original);if(!parts)continue;
      const counter=value=>String(value).padStart(parts[2].length,'0');
      num.textContent=parts[1]+counter(0)+parts[3];const end=Number(parts[2]);let frame=0;
      const ob=new IntersectionObserver(entries=>{
        if(!entries.some(e=>e.isIntersecting))return;ob.disconnect();let start=performance.now();
        const step=now=>{const t=clamp((now-start)/1800);num.textContent=parts[1]+counter(Math.round(end*(1-Math.pow(1-t,4))))+parts[3];if(t<1)frame=requestAnimationFrame(step);};
        frame=requestAnimationFrame(step);
      },{rootMargin:'0px 0px -20% 0px'});ob.observe(num);
      onChange(reduce,()=>{if(reduce.matches){ob.disconnect();cancelAnimationFrame(frame);num.textContent=original;}});
    }
  }

  function marquees(){
    for(const wrap of named('Marquee')){
      const list=wrap.querySelector('ul');if(!list)continue;
      const items=[...list.children];if(!items.length)continue;
      list.style.cssText+=';opacity:1;transform:none;width:max-content;max-width:none;flex:none;';
      let animation;let hover=false;let visible=true;
      const apply=()=>{if(!animation)return;if(reduce.matches||!visible||document.hidden)animation.pause();else {animation.play();animation.playbackRate=hover?.4:1;}};
      const build=()=>{
        const first=items[0].getBoundingClientRect(),last=items.at(-1).getBoundingClientRect(),gap=parseFloat(getComputedStyle(list).columnGap)||0;
        const width=last.right-first.left+gap;if(width<1)return;
        list.querySelectorAll('[data-fuzz-copy]').forEach(x=>x.remove());
        // Fill an ultrawide viewport as well as an entire cycle before wrapping.
        const copies=Math.ceil(wrap.clientWidth/width)+1;
        for(let i=0;i<copies;i++)for(const it of items){const x=it.cloneNode(true);x.dataset.fuzzCopy='';x.setAttribute('aria-hidden','true');x.removeAttribute('aria-posinset');x.querySelectorAll('[id]').forEach(n=>n.removeAttribute('id'));list.append(x);}
        const progress=animation?((Number(animation.currentTime)||0)%(width/60*1000)):0;animation?.cancel();
        if(list.animate){animation=list.animate([{transform:'translateX(0)'},{transform:'translateX(-'+width+'px)'}],{duration:width/60*1000,easing:'linear',iterations:Infinity});animation.currentTime=progress;apply();}
      };
      let pending=false;const rebuild=()=>{if(!pending){pending=true;requestAnimationFrame(()=>{pending=false;build();});}};
      new ResizeObserver(rebuild).observe(wrap);document.fonts?.ready.then(rebuild);
      new IntersectionObserver(entries=>{visible=entries[0]?.isIntersecting;apply();}).observe(wrap);
      wrap.addEventListener('pointerenter',()=>{hover=fine.matches;apply();});wrap.addEventListener('pointerleave',()=>{hover=false;apply();});
      document.addEventListener('visibilitychange',apply);onChange(reduce,apply);rebuild();
    }
  }

  function mascot(){
    const layers=all(name('Character')+' [role="img"]'); if(!layers.length)return;
    const desktopClip='video/WAElBrpnOHU8JzYNAst729fFfCc.mp4',smallClip='video/C5AbW6QsqcglscUhJxDXmMv0.mp4',greeting='video/QPsWzdMUawBddE4hfDIvnVvHpw.mp4';
    const soundKey='fuzz-studio-sound';let sound=false;try{sound=localStorage.getItem(soundKey)==='on';}catch{}
    const button=document.querySelector(name('Sound Toggle')+' button');
    const updateButton=()=>{if(!button)return;button.setAttribute('aria-pressed',String(sound));button.title=sound?'Turn sound off':'Turn sound on';const label=button.querySelector('span:last-child');if(label)label.textContent=sound?'Sound on':'Sound off';
      const svg=button.querySelector('svg');if(svg)svg.innerHTML=sound?'<path d="M11 5 6 9H3v6h3l5 4V5z"/><path d="M15.5 8.5a5 5 0 0 1 0 7m2.8-9.8a9 9 0 0 1 0 12.6"/>':'<path d="M11 5 6 9H3v6h3l5 4V5z"/><path d="m16 9 6 6m0-6-6 6"/>';};
    let instance;
    if(button){updateButton();button.addEventListener('click',()=>{sound=!sound;try{localStorage.setItem(soundKey,sound?'on':'off');}catch{}updateButton();instance?.setSound(sound);});}
    function instanceFor(layer){
      const holder=layer.querySelector('canvas')?.parentElement,canvas=holder?.querySelector('canvas'),poster=holder?.querySelector('img'),scrub=holder?.querySelector('video');
      if(!canvas||!poster||!scrub)return;
      const idle=scrub.cloneNode(false);idle.classList.add('fuzz-greeting');idle.removeAttribute('src');idle.muted=!sound;holder.append(idle);
      const desktop=matchMedia('(min-width:1200px)').matches;
      let ready=false,visible=true,idlePlaying=false,seekingFrame=0,clock=performance.now(),lastTouch=0,lastX=null,nextIdle=4000,dirty=false,sweeping=fine.matches?false:true;
      const signal=new AbortController();const on=(target,type,callback,opts={})=>target.addEventListener(type,callback,{...opts,signal:signal.signal});
      const ctx=canvas.getContext('2d',{alpha:false});scrub.muted=true;scrub.preload='auto';scrub.playsInline=true;idle.preload='auto';idle.playsInline=true;
      let value=.5,goal=.5;
      const absoluteX=x=>{const rest=clamp(2/Math.max(.05,scrub.duration-.04));return x<.5?2*x*rest:rest+(2*x-1)*(1-rest);};
      const draw=()=>{if(!visible||reduce.matches||scrub.readyState<2||scrub.seeking)return;
        if(canvas.width!==scrub.videoWidth||canvas.height!==scrub.videoHeight){canvas.width=scrub.videoWidth;canvas.height=scrub.videoHeight;holder.style.aspectRatio=String(scrub.videoWidth/scrub.videoHeight);}
        try{ctx.drawImage(scrub,0,0,canvas.width,canvas.height);canvas.style.visibility='visible';poster.style.opacity='0';}catch{/* Keep poster when the decoder isn't available. */}
      };
      const goFrame=now=>{seekingFrame=0;if(!ready||!visible||document.hidden||idlePlaying||reduce.matches)return;
        if(!fine.matches&&now-lastTouch>2200)sweeping=true;
        if(sweeping)goal=absoluteX(.5+.42*Math.sin(now/2000*Math.PI*2));
        value+=.53*(goal-value);if(Math.abs(value-goal)<.0008)value=goal;
        const t=clamp(value)*Math.max(0,scrub.duration-.04)+.0015;
        if(!scrub.seeking&&Math.abs(t-scrub.currentTime)>1/90){scrub.currentTime=t;dirty=true;}
        if(sweeping||Math.abs(value-goal)>.0008)schedule();
      };
      const schedule=()=>{if(!seekingFrame)seekingFrame=requestAnimationFrame(goFrame);};
      const stopGreeting=()=>{if(!idlePlaying)return;idlePlaying=false;idle.style.opacity='0';idle.muted=true;idle.pause();idle.currentTime=0;};
      const activity=e=>{clock=performance.now();nextIdle=4000;lastTouch=clock;stopGreeting();sweeping=false;lastX=clamp(e.clientX/Math.max(1,innerWidth));if(ready)goal=absoluteX(lastX);schedule();};
      on(window,'pointermove',activity,{passive:true});on(window,'pointerdown',activity,{passive:true});
      on(document,'mouseout',e=>{if(!e.relatedTarget){lastX=null;if(ready)goal=absoluteX(.5);schedule();}});
      on(scrub,'loadeddata',()=>{ready=Number.isFinite(scrub.duration)&&scrub.duration>0;if(!ready)return;goal=value=absoluteX(lastX??.5);scrub.currentTime=Math.min(2,scrub.duration-.04);schedule();});
      on(scrub,'seeked',()=>{draw();if(dirty){dirty=false;schedule();}});
      on(idle,'playing',()=>{if(idlePlaying)idle.style.opacity='1';});
      on(idle,'ended',()=>{stopGreeting();clock=performance.now();nextIdle=12000;if(ready){goal=absoluteX(lastX??.5);schedule();}});
      const load=()=>{if(reduce.matches)return;if(!scrub.src)scrub.src=asset(desktop?desktopClip:smallClip);if(!idle.src)idle.src=asset(greeting);};load();
      const watch=setInterval(()=>{
        if(!ready||!visible||document.hidden||reduce.matches||!idle.src)return;
        if(!fine.matches&&!idlePlaying&&performance.now()-lastTouch>2200&&!sweeping){sweeping=true;schedule();}
        if(idlePlaying||performance.now()-clock<nextIdle||idle.readyState<2)return;
        idlePlaying=true;idle.muted=!sound;idle.currentTime=0;
        idle.play().catch(()=>{if(!idlePlaying)return;idle.muted=true;idle.play().catch(()=>{stopGreeting();clock=performance.now();nextIdle=12000;});});
      },200);
      const ob=new IntersectionObserver(entries=>{visible=!!entries[0]?.isIntersecting;
        if(!visible){stopGreeting();}else{clock=performance.now();schedule();}
      });ob.observe(layer);
      on(document,'visibilitychange',()=>{if(document.hidden)stopGreeting();else{clock=performance.now();schedule();}});
      return {setSound(v){idle.muted=!v;},destroy(){clearInterval(watch);cancelAnimationFrame(seekingFrame);ob.disconnect();signal.abort();stopGreeting();scrub.pause();scrub.removeAttribute('src');scrub.load();idle.removeAttribute('src');idle.load();idle.remove();poster.style.opacity='1';canvas.style.visibility='hidden';}};
    }
    let prev;const refresh=()=>{const layer=reduce.matches?null:layers.find(x=>x.getClientRects().length);if(layer===prev)return;instance?.destroy();instance=null;prev=layer;if(layer)instance=instanceFor(layer);};
    onChange(reduce,refresh);onChange(matchMedia('(min-width:1200px)'),()=>requestAnimationFrame(refresh));onChange(matchMedia('(min-width:810px)'),()=>requestAnimationFrame(refresh));
    refresh();
  }


  function cursor(){
    const mask='images/8PuI9h3xlaIsUjSedISxKKb3do.png';
    const texture='images/RZCL95h0NV8JO62PU3Sng9AAe5I.png';
    const nativeClass='fuzz-custom-cursor';
    const root=document.documentElement;
    const modes={'hp1ega':'view','g830xg':'smile','1bgci5i':'hop','9vfqah':'question','apsavi':'light'};
    const face=document.createElement('div');
    face.className='fuzz-cursor';face.hidden=true;face.setAttribute('aria-hidden','true');
    face.innerHTML='<span class="fuzz-face"><i></i><i></i><b></b></span><span class="fuzz-view">View</span>';
    document.body.append(face);
    const shape=face.querySelector('.fuzz-face');
    let pointer=null, available=false, loading=false, frame=0;
    function hide(){
      if(frame)cancelAnimationFrame(frame);
      frame=0;face.hidden=true;face.classList.remove('pressed');root.classList.remove(nativeClass);
    }
    function clear(){pointer=null;hide();}
    function draw(){
      frame=0;
      if(!pointer||!available||!fine.matches||reduce.matches||document.hidden){hide();return;}
      const {x,y}=pointer, target=document.elementFromPoint(x,y);
      if(!target||target.closest('input,textarea,select,[contenteditable]:not([contenteditable="false"])')){hide();return;}
      face.dataset.mode=modes[target.closest('[data-framer-cursor]')?.dataset.framerCursor]||'default';
      face.style.transform='translate3d('+x+'px,'+y+'px,0)';
      face.hidden=false;
      root.classList.add(nativeClass);
    }
    function schedule(){if(!frame)frame=requestAnimationFrame(draw);}
    function prepare(){
      if(!fine.matches||reduce.matches||loading||available)return;
      const style=getComputedStyle(shape);
      if(style.pointerEvents!=='none'||!style.maskImage?.includes('8PuI9h3xlaIsUjSedISxKKb3do.png'))return;
      loading=true;
      const ready=file=>new Promise((resolve,reject)=>{
        const img=new Image();img.onload=()=>img.naturalWidth?resolve():reject();img.onerror=reject;img.src=asset(file);
      });
      Promise.all([ready(mask),ready(texture)]).then(()=>{available=true;schedule();},hide);
    }
    document.addEventListener('pointermove',e=>{
      if(e.pointerType==='touch'||!fine.matches||reduce.matches){clear();return;}
      pointer={x:e.clientX,y:e.clientY};prepare();schedule();
    },{passive:true});
    document.addEventListener('pointerdown',e=>{if(e.pointerType!=='touch'&&!face.hidden)face.classList.add('pressed');},{passive:true});
    window.addEventListener('pointerup',()=>face.classList.remove('pressed'));
    window.addEventListener('pointercancel',clear);window.addEventListener('blur',clear);
    document.addEventListener('pointerout',e=>{if(!e.relatedTarget)clear();});
    document.addEventListener('visibilitychange',()=>{if(document.hidden)clear();});
    window.addEventListener('scroll',()=>{if(pointer&&available)schedule();},{passive:true,capture:true});
    onChange(reduce,clear);onChange(fine,clear);
    prepare();
  }
  // The local HTML remains readable even when an optional enhancement is unsupported.
  for(const init of [entrances,navigation,questions,contact,hovers,counters,marquees,mascot,cursor]) {
    try{init();}catch(error){console.warn('Fuzz enhancement unavailable: '+init.name,error);}
  }
})();
