// The timeline is illustrative. No forms, clipboard access, account data or order requests.
const triggers = document.querySelectorAll('[data-buy-guide]');
const chapters = [[0,'选报价'],[3.4,'下单'],[11.2,'付款'],[18.8,'交 Session'],[30.8,'开通']];
const duration = 39;
const captions = [
  [0,'在资源大厅选择套餐，这里以 Pro 10x 为例'],
  [3.4,'默认使用支付宝扫码，也可以选择 USDT'],
  [6.1,'填好联系邮箱，付款后可在邮箱中找到订单链接'],
  [8.55,'核对优惠码 NJJU47 和应付金额，再提交订单'],
  [11.2,'用支付宝扫码付款，确认收款后页面会自动跳转'],
  [16,'已收到付款，正在生成回执'],
  [18.8,'在同一浏览器登录要开通的 ChatGPT 账号'],
  [20.85,'从订单页打开凭证页面，确认当前登录的账号'],
  [22.4,'Session 是敏感登录凭证，请勿发给他人或客服'],
  [25.9,'确认网站和订单后，按订单页提示提交凭证'],
  [30.8,'正在为自己的账号开通，等待页面自动更新'],
  [34.5,'开通完成，回到 ChatGPT 核对订阅。订单链接可在邮箱查看']
];
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const clamp = x => Math.max(0, Math.min(1, x));
const smooth = x => { x = clamp(x); return x * x * (3 - 2 * x); };
const clock = seconds => '0:' + String(Math.floor(seconds)).padStart(2,'0');

function makePlayer() {
  let trigger;
  const host = document.createElement('div');
  const root = host.attachShadow({mode:'open'});
  root.innerHTML = `<style>
*{box-sizing:border-box}
[hidden]{display:none!important}
dialog{padding:0;border:0;max-width:none;max-height:none;width:100%;height:100%;background:transparent;color:white;font:14px/1.5 "Microsoft YaHei UI",system-ui,sans-serif;overflow:hidden;overscroll-behavior:contain}
dialog[open]{display:grid;place-items:center}
dialog::backdrop{background:rgb(6 9 8 / .93)}
.sr{position:absolute;clip-path:inset(50%);width:1px;height:1px;overflow:hidden}
button{border:0;cursor:pointer;color:inherit;background:transparent;font:inherit}
button:focus-visible{outline:2px solid #93f2cd;outline-offset:2px}
.close{position:absolute;z-index:2;top:max(16px,env(safe-area-inset-top));right:16px;width:40px;height:40px;background:#ffffff15;border-radius:50%;font:26px Arial;color:#ddd}
.player{display:flex;align-items:center;flex-direction:column;width:100%;min-width:0}
.screen{position:relative;overflow:hidden;border-radius:16px;background:#f5f5f5;color:#101c16;user-select:none;cursor:pointer}
.stage{position:absolute;top:0;left:0;transform-origin:0 0;width:1280px;height:720px;line-height:1.55;font-size:14px;pointer-events:none}
.caption{display:grid;place-items:center;height:52px;padding:0 15px;max-width:100%;text-align:center;font-size:15px;font-weight:500}
.dock,.chapters{display:flex;align-items:center}
.dock{width:min(704px,95%);padding:8px;gap:14px;border-radius:40px;background:#ffffff0e;font-size:12px;color:#b9c2bf}
.toggle{background:#ffffff24;color:white;font-weight:600;border-radius:25px;height:38px;min-width:56px}
.close:hover,.toggle:hover{background:#ffffff42}
.chapters{flex:1;gap:5px}
.chapters button{flex:1;padding:5px 0;text-align:left;white-space:nowrap;color:#b6beba}
.chapters button:hover,.chapters [aria-current]{color:white}
.chapters [aria-current]{font-weight:bold}
.chapters button:before{content:"";display:block;border-radius:4px;height:4px;margin-bottom:4px;background:linear-gradient(to right,#88deba var(--played),#ffffff1a var(--played))}
.time{font-variant-numeric:tabular-nums;margin-right:8px}
.time span{color:white}
.stage{isolation:isolate}
.scene,.lens,.page{position:absolute;inset:0;width:100%;height:100%}
.lens{transform-origin:0 0}
.scene{isolation:isolate;background:#f5f5f5}
.scene.leaving{z-index:1}
.loader{position:absolute;inset:0;display:grid;place-items:center;background:#f5f5f5;color:#365043}
.overlay{position:absolute;pointer-events:none}
.brand{left:782px;top:149px;width:145px;filter:drop-shadow(0 12px 16px #122e2226)}
.ring{border-radius:16px;box-shadow:0 0 0 2px #177347,0 9px 30px #0941251c}
.pointer{top:0;left:0;width:15px;height:15px;margin:-7.5px;will-change:transform}
.pointer:before{content:"";position:absolute;inset:0;border-radius:50%;background:#0c1811;box-shadow:0 1px 6px #0005;border:2px solid white;transform:scale(var(--press))}
.pointer:after{content:"";position:absolute;inset:-20px;border:2px solid #248350;border-radius:50%;transform:scale(var(--pulse));opacity:var(--fade)}
.email{background:white;color:#121c17;display:flex;align-items:center;padding-left:12px;border-radius:11px;border:1.5px solid #22804e;font-size:14px}
.email:after{content:"";height:16px;border-right:1px solid #20633b;opacity:var(--blink)}
.coupon{color:#12693d;font-size:13px;background:white;line-height:22px;font-weight:600}
.scan{border:2px solid #2885ff;border-radius:18px}
.beam{height:2px;background:#2284ff;box-shadow:0 -6px 18px 3px #2284ff50}
.approved{display:grid;place-items:center;width:56px;height:56px;border-radius:50%;background:#0e2019;color:white;font:32px system-ui;box-shadow:0 0 0 5px #fff5}
.paper{background:#fff}
.selected{background:repeating-linear-gradient(to bottom,rgba(46,142,90,.21) 0 14px,transparent 14px 17px);mix-blend-mode:multiply}
.key{left:50%;bottom:48px;transform:translateX(-50%);padding:13px 18px;text-align:center;background:white;color:#1c2723;font-size:14px;box-shadow:0 4px 30px #09171224;border-radius:18px;white-space:nowrap}
.focus{border-radius:7px;box-shadow:0 0 0 2px #15835390;background:#288d5712}
.loading-ring{border-radius:50%;border:2px solid #12743820;border-top-color:#158850}
.glint{overflow:hidden;border-radius:23px}
.glint:before{content:"";display:block;width:100%;height:100%;background:linear-gradient(115deg,transparent 30%,#ffffff07 39%,#ffffff38 48%,transparent 56%);transform:translateX(var(--sweep))}
.screen{background:#f5f5f5}
.note{font-size:11px;color:#c4c9c6;margin:7px 0 0;text-align:center}
.mobile .stage{width:390px;height:680px}
.mobile .screen{border-radius:25px}
.mobile .caption{height:62px;font-size:14px;line-height:1.55}
.mobile .time,.mobile .chapters span,.mobile .brand{display:none}
.mobile .dock{font-size:11px;gap:7px;width:min(94%,380px)}
.mobile .chapters button{text-align:center}
.mobile .toggle{min-width:44px;padding:3px}
.mobile .key{bottom:66px}
.mobile .key.pasting{left:auto;right:48px;bottom:133px;transform:none;padding:7px 13px}
.mobile .close{top:10px;right:10px}
.mobile .player{padding-top:24px}
.mobile .note{font-size:10px}
.mobile .selected{background-size:100% 16px}
@media(max-width:365px){.mobile .dock{font-size:10px;padding:6px}.mobile .toggle{min-width:38px}}
@media(max-height:520px){.caption{height:32px;font-size:12px}.dock{padding:3px}.close{top:6px;right:6px}.note{font-size:10px;margin-top:2px}}
@media(prefers-reduced-motion:no-preference){
 dialog[open] .player{animation:enter .28s ease-out}
 @keyframes enter{from{opacity:0;transform:translateY(12px) scale(.96)}}
}

.scroll-edge{background:linear-gradient(#f5f5f5 0%,#f5f5f5ef 15%,transparent)}
.mobile .email{font-size:16px}
.mobile .caption{text-wrap:balance}
.mobile .loader{font-size:16px}
.mobile .note{margin-top:10px}
@media(prefers-reduced-motion:no-preference){
 .key{animation:rise .16s ease-out}
 .chapters button{transition:color .24s ease}
 @keyframes rise{from{opacity:0;translate:0 7px}}
}

.brand{background:center/contain no-repeat url(/assets/prodclub-logo.svg)}
.busy{background:#0d2016;color:white;border-radius:50px;display:grid;place-items:center;font-weight:600}
.pointer{z-index:2}
.loader{z-index:4}
.scan{mask:none;clip-path:polygon(0 0,12% 0,12% 26%,88% 26%,88% 0,100% 0,100% 12%,90% 12%,90% 88%,100% 88%,100% 100%,88% 100%,88% 77%,12% 77%,12% 100%,0 100%,0 88%,9% 88%,9% 12%,0 12%)}
.stage{overflow:hidden}

</style>
<dialog aria-labelledby="guide-title" aria-describedby="guide-note">
  <h2 class="sr" id="guide-title">购买流程演示</h2>
  <p class="sr" id="guide-note">全程 ${duration} 秒，可用左右方向键快进和快退，空格键暂停或继续，Esc 退出。</p>
  <button class="close" aria-label="关闭" autofocus>×</button>
  <div class="player">
    <div class="screen" aria-hidden="true">
      <div class="stage">
        <div class="loader">正在加载演示…</div>
      </div>
    </div>
    <div class="caption" aria-live="polite"></div>
    <div class="dock">
      <button class="toggle">暂停</button>
      <div class="chapters"></div>
      <div class="time"><span>0:00</span> / ${clock(duration)}</div>
    </div>
    <div class="note">流程演示 · 2026-12-31 价格示例 · 请勿扫码付款</div>
  </div>
</dialog>
`;
  document.body.append(host);
  const $ = selector => root.querySelector(selector);
  const dialog = $('dialog');
  const screen = $('.screen');
  const toggle = $('.toggle');
  let mobile, frame = 0, playing = false, time = 0, origin = 0, oldOverflow, oldGutter;
  const buttons = chapters.map(([start,label],i) => {
    const button = document.createElement('button');
    button.innerHTML = '<span>' + (i+1) + ' </span>' + label;
    button.setAttribute('aria-label','从「' + label + '」开始看');
    button.addEventListener('click', () => {
      seek(start);
      if (!playing && !reduced.matches) setPlaying(true);
    });
    $('.chapters').append(button);
    return button;
  });
  const text = (sel,value) => {
    const node = $(sel);
    if (node.textContent !== value) node.textContent = value;
  };
  // Use the two native demo viewports. All positions are in screenshot CSS pixels.
  const stage = $('.stage');
  const loader = $('.loader');
  const images = new Map();
  const layouts = {
    desktop: [[0,'offers'],[3.4,'order']],
    mobile: [[0,'offers'],[3.4,'detail'],[5.05,'order']]
  };
  const shared=[[11.2,'pay'],[16,'receipt'],[18.8,'login'],[21.9,'sample'],[25.9,'paste'],
    [27.55,'account'],[30.8,'working'],[34.5,'pass']];
  for(const layout of Object.values(layouts)) layout.push(...shared);
  const overlays = new Map();
  let visiblePage, scene, lens, outgoing, camera, travel, blocked = false;
  const motion = (t,start,length) => smooth((t-start)/length);
  const track = () => mobile ? layouts.mobile : layouts.desktop;
  function getPage(name) {
    const key = (mobile ? 'm-' : 'd-') + name;
    if (!images.has(key)) {
      const img = new Image();
      img.alt = '';
      img.className = 'page';
      img.onload = async () => {
        // Decode ahead of the cut so a new full-size frame is ready to composite.
        try { await img.decode(); } catch { /* naturalWidth handles broken images */ }
        if (dialog.open && blocked) render(time);
      };
      img.onerror = () => {
        if (dialog.open && blocked) render(time);
      };
      images.set(key,img);
      img.src = '/assets/guide/'+key+'.webp?v=0d2be0528c14';
    }
    return images.get(key);
  }

  function fit() {
    const w = dialog.clientWidth, h = dialog.clientHeight;
    mobile = w < 720 && h > w;
    dialog.classList.toggle('mobile',mobile);
    const width=mobile?390:1280, height=mobile?680:720;
    const spare=mobile?189:(h<=520?103:204);
    const scale=Math.max(.1,Math.min((w-(mobile?40:82))/width,(h-spare)/height,1.55));
    screen.style.width=width*scale+'px';
    screen.style.height=height*scale+'px';
    stage.style.transform='scale('+scale+')';
    render(time);
  }

  function clearTransition() {
    if (!outgoing) return;
    outgoing.getAnimations({subtree:true}).forEach(a=>a.cancel());
    outgoing.remove();
    outgoing=null;
  }

  // Keep the entire outgoing page (including its highlights) above an opaque next
  // page. Fading just the top layer avoids flashing the stage between screenshots.
  function showPage(img,chapter) {
    clearTransition();
    const previous=scene;
    const blend=previous && !reduced.matches &&
      visiblePage.naturalWidth===img.naturalWidth;
    travel?.pause();
    travel=null;
    camera?.pause();
    camera=null;
    visiblePage?.classList.remove('current');
    visiblePage=img;
    img.classList.add('current');
    scene=document.createElement('div');
    scene.className='scene';
    lens=document.createElement('div');
    lens.className='lens';
    lens.append(img);
    scene.append(lens);
    stage.insertBefore(scene,loader);
    overlays.clear();
    if(!blend) { previous?.remove(); return; }
    outgoing=previous;
    outgoing.classList.add('leaving');
    const duration=chapter?460:300;
    const fade=outgoing.animate([{opacity:1},{opacity:0}],
      {duration,easing:'cubic-bezier(.42,0,.22,1)',fill:'forwards'});
    fade.onfinish=()=>{ if(outgoing===previous) clearTransition(); };
    if(chapter) scene.animate([{transform:'translateY(9px)'},{transform:'translateY(0)'}],
      {duration:540,easing:'cubic-bezier(.22,.68,.24,1)'});
  }

  // Missing frames stop the clock instead of displaying a caption over the wrong scene.
  function present(t) {
    const scenes=track();
    let i=0;
    while (i+1<scenes.length && t>=scenes[i+1][0]) i++;
    const [start,name]=scenes[i];
    const img=getPage(name);
    if (!img.complete || !img.naturalWidth) {
      cancelAnimationFrame(frame);
      blocked=true;
      loader.hidden=!!visiblePage && !img.complete;
      text('.loader',img.complete?'画面加载失败，请重试或选择其他章节':'正在加载演示…');
      if (img.complete) {
        blocked=false;
        images.delete((mobile?'m-':'d-')+name);
        img.remove();
        setPlaying(false);
        toggle.textContent='重试';
      }
      return;
    }
    if (!playing && toggle.textContent!=='播放') toggle.textContent='播放';
    if (blocked) {
      blocked=false;
      origin=performance.now()-time*1000;
      if (playing) { cancelAnimationFrame(frame); frame=requestAnimationFrame(tick); }
    }
    loader.hidden=true;
    if (visiblePage!==img) {
      showPage(img,chapters.some(([at])=>at===start));
      // Load only the next two scenes, and only after the viewer has opened the dialog.
      for(const entry of scenes.slice(i+1,i+3)) getPage(entry[1]);
    }
    return [name,t-start];
  }

  function layer(name, rect, value='') {
    let el=overlays.get(name);
    if (!el) {
      el=document.createElement('div');
      el.className='overlay '+name;
      // Keyboard hints stay pinned to the screen while the page moves.
      (name==='key'?scene:lens).append(el);
      overlays.set(name,el);
    }
    el.used=true;
    if (el.hidden) el.hidden=false;
    if(el.textContent!==value) el.textContent=value;
    const [x,y,w,h]=rect;
    el.style.left=x==null?'':x+'px';
    el.style.top=y==null?'':y+'px';
    if(w) el.style.width=w+'px';
    if(h) el.style.height=h+'px';
    return el.style;
  }

  // Each shot is [time, zoom, anchorX, anchorY] in the original screenshot.
  // Hold still while reading or typing. The account reveal keeps the paste framing.
  const submitShot=[[25.9,1],[26.88,1.18,168,579],[27.88,1.18,168,579],
    [29.32,1.18,1120,579],[30,1.18,1120,579],[30.8,1]];
  const submitPhone=[[25.9,1],[26.88,1.08,195,635],[27.88,1.08,195,635],
    [29.32,1.08,195,665],[30,1.08,195,665],[30.8,1]];
  const shots={
    desktop:{
      offers:[[.62,1],[2.08,1.12,350,670],[2.7,1.12,350,670],[3.4,1]],
      order:[[4.5,1],[6.18,1.28,1240,610],[9.17,1.28,1240,610],
        [10.1,1.28,1240,698],[10.48,1.28,1240,698],[11.2,1]],
      login:[[19.32,1],[20.6,1.2,155,328],[21.32,1.2,155,328],[21.9,1]],
      sample:[[22.3,1],[23.7,1.105,639,330],[25.07,1.105,639,330],[25.9,1]],
      paste:submitShot,account:submitShot
    },
    mobile:{
      offers:[[.62,1],[2.08,1.065,370,370],[2.7,1.065,370,370],[3.4,1]],
      order:[[5.34,1],[6.33,1.1,195,610],[10.48,1.1,195,610],[11.2,1]],
      login:[[19.32,1],[20.6,1.09,215,328],[21.32,1.09,215,328],[21.9,1]],
      sample:[[22.3,1],[23.7,1.045,195,330],[25.07,1.045,195,330],[25.9,1]],
      paste:submitPhone,account:submitPhone
    }
  };
  function playTrack(el,frames,start,end,t) {
    const animation=el.animate(frames,{duration:(end-start)*1000,delay:start*1000,fill:'both'});
    // Keep an initial hold intact even when opened from cache or resumed early.
    if(playing) animation.startTime=document.timeline.currentTime-t*1000;
    else { animation.pause(); animation.currentTime=t*1000; }
    return animation;
  }
  function frameShot(name,t) {
    const shot=shots[mobile?'mobile':'desktop'][name];
    if(!shot || reduced.matches || camera) return;
    const start=shot[0][0], end=shot.at(-1)[0];
    const frames=shot.map(([at,z,x=0,y=0])=>({
      offset:(at-start)/(end-start),easing:'cubic-bezier(.4,0,.22,1)',
      transform:'translate3d('+((1-z)*x)+'px,'+((1-z)*y)+'px,0) scale('+z+')'
    }));
    camera=playTrack(lens,frames,start,end,t);
  }

  // Each stop has a time, a target and an optional signed bend in pixels.
  // Sample the arc once, then let the compositor move the cursor between frames.
  function cursorPath(keys) {
    const frames=[];
    const start=keys[0][0], span=keys.at(-1)[0]-start;
    for(let i=1;i<keys.length;i++) {
      const [a,x,y]=keys[i-1], [b,u,v,bend=0]=keys[i];
      const dx=u-x, dy=v-y, distance=Math.hypot(dx,dy);
      const steps=distance?32:1;
      for(let j=i===1?0:1;j<=steps;j++) {
        const p=j/steps;
        // Longer reaches peak earlier and have a longer, flatter final approach.
        const reach=clamp(distance/430);
        const f=smooth(p+(.22+.28*reach)*p*(1-p));
        const arc=4*f*(1-f)*(1.24-.48*f)*bend/(distance||1);
        const left=x+dx*f-dy*arc, top=y+dy*f+dx*arc;
        frames.push({offset:clamp((a+(b-a)*p-start)/span),
          transform:'translate3d('+left+'px,'+top+'px,0)'});
      }
    }
    return frames;
  }

  function pointer(t,keys,taps) {
    const start=keys[0][0], end=keys.at(-1)[0];
    if(reduced.matches || t<start || t>=end) return;
    const style=layer('pointer',[]);
    if(!travel) {
      travel=playTrack(overlays.get('pointer'),cursorPath(keys),start,end,t);
    }
    const age=Math.min(...taps.filter(n=>n<=t).map(n=>t-n));
    style.opacity=motion(t,start,.22)*smooth((end-t)/.32);
    style.setProperty('--press',1-.16*Math.sin(Math.PI*clamp(age/.22)));
    style.setProperty('--pulse',1-(1-clamp(age/.48))**2);
    style.setProperty('--fade',1-smooth(age/.48));
  }

  function animate(name,t,age) {
    const box=(desk,phone)=>mobile?phone:desk;
    const soft=reduced.matches;
    frameShot(name,t);
    if(name==='offers') {
      if(!mobile) layer('brand',[775,150,142,142]);
      else layer('scroll-edge',[0,63,390,40]);
      const rect=box([339,450,294,134],[203,251,171,193]);
      layer('ring',rect).opacity=motion(t,1.45,.64);
      pointer(t,box([[.45,887,670],[2.04,469,514,32],[2.35,463,516],[3.15,463,516]],
        [[.48,195,530],[2.03,285,354,17],[2.35,288,350],[3.15,288,350]]),[2.58]);
    }
    if(name==='detail') pointer(t,[[3.63,240,476],[4.41,299,643,-15],[5.05,299,643]],[4.63]);
    if(name==='order') {
      if(t>=6.5) {
        const typed=[6.71,6.8,6.9,7.1,7.27,7.36,7.46,7.6,7.68,7.76,7.85,8.01,8.14,8.21,8.3];
        const value='you@example.com'.slice(0,typed.filter(at=>t>=at).length);
        const email=layer('email',box([876,477,347,44],[37,441,316,44]),value);
        email.setProperty('--blink',t<8.32 || (t<9.08 && Math.sin(t*8)>.1)?1:0);
      }
      if(t>=9.1) layer('coupon',box([1136,448,88,22],[263,412,91,22]),'✓ NJJU47');
      if(t>=10.47) layer('busy',box([877,568,345,42],[38,533,314,45]),'提交中…');
      pointer(t,box([[4.28,963,265],[6.21,1071,499,24],[6.77,1071,499],[7.32,1096,512,3],
        [8.29,1096,512],[8.87,1162,466,-9],[9.29,1162,466],[10.16,994,589,-18],[11.08,994,589]],
        [[5.23,112,267],[6.26,214,464,18],[6.77,214,464],[7.32,232,477,3],
        [8.29,232,477],[8.87,293,429,-9],[9.29,293,429],[10.16,139,556,-15],[11.08,139,556]]),[6.5,9.08,10.42]);
    }
    if(name==='pay') {
      const [x,y,size]=box([209,305,239],[96,179,198]);
      if(age>=1.4){
        const outline=layer('scan',[x-9,y-9,size+18,size+18]);
        outline.opacity=motion(age,1.4,.2);
        outline.transform='scale('+(1+.09*(1-motion(age,1.4,.4)))+')';
        if(age<3.8&&!soft) layer('beam',[x,y+size*motion(age,1.4,2.4),size]);
        if(age>=3.8) layer('approved',[x+size/2-28,y+size/2-28],'✓').transform='scale('+motion(age,3.8,.22)+')';
      }
    }
    if(name==='receipt' && !soft) {
      const rect=box([291,290,349,281],[28,156,334,240]);
      const f=motion(age,0,1.45);
      layer('paper',rect).clipPath='inset('+(100*f)+'% 0 0)';
    }
    if(name==='login'){
      if(t>=20.45) layer('focus',box([237,308,289,35],[67,284,285,52])).opacity=motion(t,20.45,.28);
      pointer(t,box([[19.53,430,228],[20.71,346,326,13],[21.86,346,326]],
        [[19.53,154,235],[20.71,172,311,-8],[21.86,172,311]]),[21.17]);
    }
    if(name==='sample' && t>=23.7) {
      const lines=layer('selected',box([100,109,1078,500],[15,68,360,545]));
      lines.clipPath='inset(0 0 '+(100-100*motion(t,23.7,.42))+'% 0)';
      layer('key',[null,null],t<24.88?(mobile?'全选':'Ctrl / ⌘ + A　全选'):(mobile?'已复制':'Ctrl / ⌘ + C　复制'));
    }
    if(name==='paste' || name==='account') {
      if(t>27.05 && t<27.55) {
        layer('key',[null,null],mobile?'粘贴':'Ctrl / ⌘ + V　粘贴');
        overlays.get('key').classList.add('pasting');
      }
      pointer(t,box([[26,346,365],[26.8,327,492,12],[27.95,327,492],
        [29.36,882,491,-37],[29.62,889,495],[30.56,889,495]],
        [[26,171,357],[26.8,159,501,10],[28.35,159,501],[29.45,137,630,-11],[30.56,137,630]]),[26.99,29.86]);
      if(t>=29.92) layer('busy',box([804,474,278,42],[38,608,314,43]),'正在提交…');
    }
    if(name==='working' && !soft) {
      const spin=layer('loading-ring',box([591,189,98,98],[145,225,100,100]));
      spin.transform='rotate('+(age*185)+'deg)';
    }
    if(name==='pass' && !soft) {
      const shine=layer('glint',box([276,217,392,247],[38,185,314,196]));
      shine.setProperty('--sweep',(-100+200*motion(age,.18,1.55))+'%');
    }
  }

  function render(t) {
    const scene=present(t);
    const chapter=chapters.filter(c=>t>=c[0]).length-1;
    buttons.forEach((btn,i)=>{
      const start=chapters[i][0], end=chapters[i+1]?.[0] ?? duration;
      btn.style.setProperty('--played',100*clamp((t-start)/(end-start))+'%');
      if(i===chapter) { if(!btn.hasAttribute('aria-current')) btn.setAttribute('aria-current','step'); }
      else btn.removeAttribute('aria-current');
    });
    text('.time span',clock(t));
    if (!scene) {
      if(!loader.hidden) text('.caption','');
      return;
    }
    const caption=captions[captions.filter(c=>t>=c[0]).length-1][1];
    if($('.caption').textContent!==caption) {
      text('.caption',caption);
      if(!reduced.matches) $('.caption').animate(
        [{opacity:0,transform:'translateY(3px)'},{opacity:1,transform:'translateY(0)'}],
        {duration:260,easing:'ease-out'});
    }
    for(const el of overlays.values()) el.used=false;
    animate(scene[0],t,scene[1]);
    if(travel && !overlays.get('pointer').used) {
      travel.cancel();
      travel=null;
    }
    for(const el of overlays.values()) if(!el.used && !el.hidden) el.hidden=true;
  }


  function tick(now) {
    if (!playing) return;
    time = Math.max(0,now-origin)/1000 % duration;
    render(time);
    if (!blocked && playing) frame=requestAnimationFrame(tick);
  }
  function seek(seconds) {
    camera?.cancel();
    camera=null;
    travel?.cancel();
    travel=null;
    time=Math.max(0,Math.min(duration-.01,seconds));
    origin=performance.now()-time*1000;
    render(time);
  }
  function setPlaying(value) {
    cancelAnimationFrame(frame);
    playing=value;
    for(const animation of [camera,travel]) {
      if(!animation) continue;
      if(value) animation.startTime=document.timeline.currentTime-time*1000;
      else { animation.pause(); animation.currentTime=time*1000; }
    }
    toggle.textContent=value?'暂停':'播放';
    if(value) {
      if (!loader.hidden) blocked=true;
      origin=performance.now()-time*1000;
      if (blocked) render(time);
      else frame=requestAnimationFrame(tick);
    }
  }
  screen.addEventListener('click',()=>setPlaying(!playing));
  toggle.addEventListener('click',()=>setPlaying(!playing));
  $('.close').addEventListener('click',()=>dialog.close());
  dialog.addEventListener('click',e=>{if(e.target===dialog || e.target===$('.player')) dialog.close()});
  dialog.addEventListener('keydown',e=>{
    if (e.key==='ArrowRight'||e.key==='ArrowLeft') {
      e.preventDefault();seek(time+(e.key==='ArrowLeft'?-3:3));
    } else if(e.code==='Space') {
      e.preventDefault();if(!e.repeat) setPlaying(!playing);
    }
  });
  function visibility(){ if(document.hidden) setPlaying(false); }
  dialog.addEventListener('close',()=>{
    setPlaying(false);
    clearTransition();
    camera?.cancel();
    camera=null;
    travel?.cancel();
    travel=null;
    scene?.remove();
    lens=scene=visiblePage=null;
    overlays.clear();
    blocked=false;
    window.removeEventListener('resize',fit);
    document.removeEventListener('visibilitychange',visibility);
    document.documentElement.style.overflow=oldOverflow;
    document.documentElement.style.scrollbarGutter=oldGutter;
    trigger.setAttribute('aria-expanded','false');
    const returnTo = trigger.getClientRects().length ? trigger : document.querySelector('.site-header .menu');
    returnTo?.focus({preventScroll:true});
  });
  return opener => {
    trigger=opener;
    oldOverflow=document.documentElement.style.overflow;
    oldGutter=document.documentElement.style.scrollbarGutter;
    // Keep the layout width stable while the modal locks page scrolling.
    if (window.innerWidth > document.documentElement.clientWidth) {
      document.documentElement.style.scrollbarGutter='stable';
    }
    document.documentElement.style.overflow='hidden';
    trigger.setAttribute('aria-expanded','true');
    dialog.showModal();
    time=0;
    fit();
    window.addEventListener('resize',fit);
    document.addEventListener('visibilitychange',visibility);
    setPlaying(!reduced.matches);
  };
}

if(typeof HTMLDialogElement!=='undefined') {
  let open;
  triggers.forEach(trigger => {
    if (trigger.matches('a')) {
      trigger.setAttribute('role', 'button');
      trigger.addEventListener('keydown', event => {
        if (event.key === ' ') {
          event.preventDefault();
          trigger.click();
        }
      });
    }
    trigger.addEventListener('click', event => {
      open ??= makePlayer();
      open(trigger);
      event.preventDefault();
    });
  });
}
