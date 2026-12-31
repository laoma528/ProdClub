// The timeline is illustrative. No forms, clipboard access, account data or order requests.
const trigger = document.querySelector('[data-buy-guide]');
const chapters = [[0,'选报价'],[2.8,'下单'],[9.6,'付款'],[17.2,'交 Session'],[27.8,'开通']];
const duration = 36;
const captions = [
  [0,'在资源大厅选择套餐，这里以 Pro 10x 为例'],
  [2.8,'默认使用支付宝扫码，也可以选择 USDT'],
  [5.8,'填好联系邮箱，付款后可在邮箱中找到订单链接'],
  [7.5,'核对优惠码 NJJU47 和应付金额，再提交订单'],
  [9.6,'用支付宝扫码付款，确认收款后页面会自动跳转'],
  [14.4,'已收到付款，正在生成回执'],
  [17.2,'在同一浏览器登录要开通的 ChatGPT 账号'],
  [19.4,'从订单页打开凭证页面，确认当前登录的账号'],
  [20.8,'Session 是敏感登录凭证，请勿发给他人或客服'],
  [24.3,'确认网站和订单后，按订单页提示提交凭证'],
  [27.8,'正在为自己的账号开通，等待页面自动更新'],
  [31.5,'开通完成，回到 ChatGPT 核对订阅。订单链接可在邮箱查看']
];
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const clamp = x => Math.max(0, Math.min(1, x));
const smooth = x => { x = clamp(x); return x * x * (3 - 2 * x); };
const clock = seconds => '0:' + String(Math.floor(seconds)).padStart(2,'0');

function makePlayer() {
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
.bar,.line,.ways,.flow,.steps,.perks,.address{display:flex;align-items:center;justify-content:space-between}
.bar{height:64px;padding:0 32px;gap:21px;border-bottom:1px solid #0001;font-size:13px}
.bar img,.slip img,.pass img{width:25px;vertical-align:middle}
.spacer{flex:1}
.nav,.tools,.ways,.paid,.pill,.tag,.well,.perks,.nav-m{background:#ecf2ee;border-radius:36px;padding:6px 12px}
.nav b,.ways b,.pill{display:inline-block;background:white;border-radius:32px;padding:8px 16px}
.nav-m{display:none}
.viewport{height:calc(100% - 64px);overflow:hidden}
.track>div{position:absolute;top:64px}
.checkout{left:32px;right:32px}
.crumb{padding:20px 0;color:#68766e}
.split{display:grid;grid-template-columns:2fr 1fr;gap:20px}
.card,.sheet{background:white;border-radius:20px;overflow:hidden}
.card{padding:24px;height:534px}
.large{font-size:41px;line-height:1.25;letter-spacing:-1.6px}
em{font-style:normal;color:#777}
p{margin:10px 0}
.book{float:right;background:linear-gradient(110deg,#e7ece8,white 48%,#ccc 50%,white 55%,#ecf1ef);border-radius:6px;box-shadow:0 4px 4px #0002;padding:21px 12px;font-size:20px;font-weight:bold;transform:rotate(4deg);border-bottom:3px solid #1e5036}
.facts{display:grid;grid-template-columns:126px 1fr;border-top:1px solid #0001;padding:12px 0}
.facts b{margin-top:10px}
.warn{color:#8a5100}
i,.paid,.flow,.slip center{font-style:normal;color:#0a703b}
.perks,.well{border-radius:12px;background:#f6f7f6;padding:12px 20px;margin:12px 0}
.perks{text-align:center;font-size:13px}
.flow{border-top:1px solid #0001;margin-top:10px;padding-top:18px}
.sum{font:bold 40px/1.25 system-ui;letter-spacing:-2px}
.sum small{font-size:20px;letter-spacing:0}
.ways{margin:22px 0;padding:5px}
.ways>*{width:50%;text-align:center;font-weight:bold}
u{background:#1677ff;color:white;border-radius:5px;padding:1px 4px;text-decoration:none}
.line{min-height:36px}
.paybox .well{margin-bottom:20px}
.paybox .well .line+.line,aside .line+.line{border-top:1px solid #0001}
.field{border:1px solid #d7ddd9;border-radius:12px;padding:9px 12px;min-height:43px}
.focus{outline:2px solid #418e60;background:#f9fdfb}
.hint,.watermark,small,.order-info p{font-size:12px;color:#57635f}
.hint{margin:6px 0}
.action{margin:17px 0 8px;border-radius:25px;text-align:center;background:#101c16;color:white;font-weight:600;padding:11px}
.order{width:944px;left:168px;top:84px!important}
.order-info{height:90px}
.steps{height:62px;gap:12px;padding:0 10px}
.steps span{display:grid;place-items:center;height:30px;width:30px;border-radius:50%;background:#e6eae7}
.steps .current{background:#096a36;color:white}
.steps .past{background:#e2f1e8;color:#176642}
.steps hr{flex:1;border:0;border-top:1px solid #c4d7ca;margin:0 24px}
.sheet{display:grid;grid-template-columns:65% 35%;min-height:382px}
.left{display:grid;align-items:center}
aside{background:#f9faf9;padding:24px}
aside .line{min-height:46px}
aside .line:first-child{padding-bottom:19px}
aside strong{font-size:19px}
#status,#timer,#coupon{color:#14623b;font-size:13px}
.payment{display:grid;grid-template-columns:250px 1fr;align-items:center;gap:31px;padding:36px}
.code{position:relative;border-radius:16px;border:1.5px solid #0b7946;padding:19px;background:white}
.code canvas{display:block;width:100%}
.code b,.scan,.pointer,.tip{position:absolute}
.code b{top:50%;left:50%;transform:translate(-50%,-50%);padding:8px;background:#10251c;color:white;border-radius:10px}
.scan{left:0;right:0;height:3px;background:#3584ff;box-shadow:0 -14px 32px #328cff}
.slip{width:282px;padding:18px;border:1px solid #0001;box-shadow:0 7px 24px #0001;border-radius:10px;margin:auto;text-align:left;transform:rotate(-2deg)}
.slip .sum{border-bottom:1px dashed #ccd4ce;margin-bottom:8px}
.slip center{font-size:18px;border:2px solid;border-radius:8px;width:120px;margin:10px auto 0;transform:rotate(-8deg)}
.receipt,.done,.working{text-align:center}
.session{padding:34px;font-size:15px}
.session p{margin:17px 0}
.session .pill{background:#f6f7f6;margin:8px 0 0 22px}
#paste{height:110px;overflow:hidden;word-break:break-all;background:#f8f9f8;color:#5a665d;margin:6px 0}
#activate{background:#127c43}
#activate.dim{opacity:.45}
.browser{position:absolute;inset:50px 75px 65px;border-radius:17px;background:#fff;box-shadow:0 15px 64px #112c231e;overflow:hidden;transform-origin:45% 40%}
.address{background:#f2f4f3;height:48px;padding:0 17px;color:#809488}
.address b{width:74%;margin:auto;background:white;border-radius:7px;text-align:center;padding:4px;color:#263d31}
.sample{height:calc(100% - 48px);margin:16px 24px;word-break:break-all;line-height:1.35;mask-image:linear-gradient(black 72%,transparent 100%)}
.sample.marked span{background:#b3d6ff}
.toast,.tip{position:absolute;background:#101c16;color:white;border-radius:24px;padding:7px 14px;font-weight:bold;box-shadow:0 2px 10px #0002}
.toast{top:60px;right:18px}
.working{padding:78px 0}
.working .large{font-size:27px;margin:15px 0}
.working .pill{margin:6px 0 15px;box-shadow:0 4px 18px #0001}
.spin{font:86px/1 system-ui;color:#12733f;text-shadow:0 0 18px #35996a50}
.pass{width:410px;text-align:left;margin:30px auto 22px;padding:18px 24px;border-radius:26px;background:linear-gradient(115deg,#152231,#1b2230);color:white;position:relative;overflow:hidden;box-shadow:0 8px 24px #17223226}
.pass .line:first-child{margin-bottom:52px;font-size:20px}
.pass .line b{border-radius:20px;background:#dfe6ed;color:#161d28;padding:3px 10px;font-size:12px}
.pass img{filter:brightness(0) invert(1)}
.pass small{letter-spacing:2px;color:#dae0ec}
.pass .large{font-weight:bold}
.pass-mark{position:absolute;right:-18px;top:38px;color:#ffffff12;font:190px/1 system-ui}
.black{background:#101c16;color:white}
.pointer{width:15px;height:15px;border-radius:50%;background:#0b1912;box-shadow:0 1px 8px #0006;border:2px solid white;transform:translate(-50%,-50%)}
.pointer:after{content:"";position:absolute;inset:-22px;border-radius:50%;border:3px solid #147447;transform:scale(var(--pulse));opacity:var(--fade)}
.watermark{bottom:6px;right:15px;position:absolute;font-size:11px}
@media(max-height:520px){.caption{height:33px;font-size:12px}.dock{padding:3px}.close{top:6px;right:6px}}
@media(prefers-reduced-motion:no-preference){dialog[open] .player{animation:enter .32s ease-out}@keyframes enter{from{opacity:0;transform:translateY(14px) scale(.94)}}}


@media(prefers-reduced-motion:no-preference){
  .stage .order:not([hidden]),.stage .checkout:not([hidden]),.stage .done:not([hidden]),.stage .session:not([hidden]){animation:arrive .28s ease-out}
  @keyframes arrive{from{opacity:.5;filter:blur(2px)}}
}

.hall{height:656px;padding:20px 40px 0;color:#101c16;font:14px/1.4 "Microsoft YaHei UI",sans-serif}
.hall-hero{position:relative;height:278px;background:radial-gradient(ellipse 280px 230px at 68% 50%,#cee4d9,transparent),radial-gradient(ellipse 250px 150px at 35% 71%,#e9f1ed,transparent),white;border-radius:20px;padding:32px 44px;overflow:hidden}
.hall-hero:after{content:"";position:absolute;left:718px;top:46px;width:178px;height:178px;transform:rotate(-10deg);background:url(/assets/prodclub-logo.svg) center/contain no-repeat;filter:drop-shadow(6px 13px 12px #0b43272b)}
.hall-title{font-size:48px;font-weight:500;line-height:1.18;letter-spacing:-2px}
.hall-title span{color:#145b34}
.hall-desc{margin:16px 0 22px;font-size:15px;color:#44554f}
.hall-watch{display:inline-block;border-radius:25px;padding:13px 17px;background:#eff4f1;font-size:13px}
.hall-brand{position:absolute;right:34px;top:84px;font:500 40px/1.25 Arial;letter-spacing:-1.7px;text-align:center}
.hall-brand small{display:block;font-size:14px;letter-spacing:1px;color:#45584c;margin-top:23px}
.hall-brand small+small{font-size:9px;margin-top:6px}
.hall-head{display:flex;align-items:baseline;height:88px;padding-top:36px;font-size:13px;color:#4d5f56;gap:12px}
.hall-head span{font-size:24px;color:#101c16}
.hall-head div{margin-left:auto;padding-right:12px;font-size:14px}
.hall-grid{display:grid;grid-template-columns:repeat(4,1fr);gap:14px}
.hall-card{height:133px;position:relative;background:white;padding:13px 17px;border-radius:17px;font-size:13px}
.hall-card strong{display:block;font:bold 18px/24px Arial;margin-bottom:26px}
.hall-card strong:before{content:"❉";margin-right:8px;color:#39403c}
.hall-card strong:after{content:"▤  可开发票";float:right;font:12px/24px "Microsoft YaHei UI";color:#53625a}
.hall-card em{font-style:normal;color:#787d7a}
.hall-card b,.hall-code b{font:bold 24px/1.8 Arial}
.hall-card small,.hall-code small{font-size:12px}
.hall-doc,.hall-book,.hall-pc,.hall-pic{position:absolute;right:22px;bottom:23px;width:92px;height:62px;filter:drop-shadow(0 3px 1px #143c251a)}
.hall-doc{width:79px;font:bold 9px/13px Arial;border:1px solid #cedad6;color:#1d6457;padding:6px;background:#fafcfb;box-shadow:-5px 3px #eff1f0,-10px 5px #dfe6e3}
.hall-book{display:flex;bottom:20px;width:98px}
.hall-book span{width:50%;display:grid;place-items:center;font:bold 15px Arial;background:linear-gradient(90deg,#fff,#e5ebe7);border:1px solid #a5afa9;border-bottom:3px solid #6c7c74;transform:skewY(4deg);border-radius:5px 5px 0 3px}
.hall-book span+span{transform:skewY(-4deg);background:linear-gradient(90deg,#e5ebe7,#fff)}
.hall-book:after{content:"";position:absolute;right:15px;bottom:-5px;background:#246c50;width:6px;height:12px}
.hall-pc{font:8px/11px monospace;padding:6px;border:3px solid #63726d;border-radius:5px;background:#fff;color:#344867}
.hall-pc:after{content:"";position:absolute;bottom:-10px;left:-9px;width:104px;height:8px;background:#b3bfba;border-bottom:2px solid #76857e;border-radius:2px 2px 6px 6px}
.hall-pic{transform:rotate(-3deg);background:#f5f8f7;padding:5px;font:bold 7px Arial}
.hall-pic:before{content:"";display:block;height:38px;background:linear-gradient(35deg,#2d5049 32%,transparent 33%),linear-gradient(135deg,transparent 45%,#234f4c 46% 60%,#93aaa7 61% 72%,#446a62 73%),#ccdcde;margin-bottom:6px}
.hall-bottom{display:grid;grid-template-columns:593px auto;gap:32px;margin-top:27px}
.hall-code{height:86px;background:white;border-radius:17px;display:flex;align-items:center;font-size:16px;font-weight:bold;padding:0 20px;gap:9px}
.hall-code div{margin-left:32px;font:13px/1.4 Arial}
.hall-code span{margin-left:auto;font-size:13px}
.hall-steps{display:flex;align-items:flex-end;justify-content:space-between;position:relative;padding-bottom:5px;line-height:1.65}
.hall-steps strong{position:absolute;top:6px}
.hall-steps div{position:relative;padding-left:33px}
.hall-steps i{position:absolute;left:0;top:0;display:grid;place-items:center;background:#e9f1eb;color:#116837;font:12px Arial;width:26px;height:26px;border-radius:100%}
.mobile .stage{width:360px;height:628px;font-size:13px}
.mobile .screen{border-radius:26px}
.mobile .caption{height:70px;font-size:13px}
.mobile .time,.mobile .nav,.mobile .bar img,.mobile .tools,.mobile .details,.mobile .crumb,.mobile .hall-bottom,.mobile .hall-brand,.mobile .chapters span{display:none}
.mobile .nav-m{display:block}
.mobile .dock{font-size:11px;gap:7px;width:min(95%,380px)}
.mobile .chapters button{text-align:center}
.mobile .toggle{min-width:44px;padding:3px}
.mobile .bar{padding:0 12px;gap:5px}
.mobile .hall{padding:14px}
.mobile .hall-hero{padding:16px;height:155px}
.mobile .hall-hero:after{width:66px;height:66px;left:248px;top:19px}
.mobile .hall-title{font-size:23px}
.mobile .hall-desc{font-size:10px;margin:10px 0}
.mobile .hall-watch{padding:5px 10px}
.mobile .hall-head{height:50px;margin:0;font-size:11px;align-items:center}
.mobile .hall-head span{font-size:18px}
.mobile .hall-grid{grid-template-columns:1fr 1fr;gap:9px}
.mobile .hall-card{padding:12px 7px;height:143px}
.mobile .hall-card strong{font-size:14px}
.mobile .hall-card>div:nth-child(2){margin:55px 0 0}
.mobile .hall-card>div:last-child{transform:scale(.55);transform-origin:top right;right:5px;top:37px}
.mobile .checkout,.mobile .order{left:14px;right:14px;width:auto}
.mobile .checkout{top:82px}
.mobile .split,.mobile .sheet,.mobile .payment{display:block}
.mobile .card{padding:18px;height:auto}
.mobile .steps{padding:0 6px;gap:6px;font-size:12px}
.mobile .steps span{height:24px;width:24px}
.mobile .steps hr{margin:0 1px}
.mobile .order-info{height:154px}
.mobile .order-info .line{display:block}
.mobile .order-info .line span{display:block;margin-bottom:12px}
.mobile .payment{padding:18px}
.mobile .code{width:184px;margin:0 auto 8px}
.mobile .payment p{margin:4px 0}
.mobile aside{padding:12px}
.mobile .receipt{padding:18px 0}
.mobile .session{padding:16px;font-size:13px}
.mobile .session .pill{margin:8px 0;padding:6px}
.mobile .session p{margin:10px 0}
.mobile #paste{height:84px}
.mobile .session-mode aside .line,.mobile .session-mode aside p{display:none}
.mobile #activate{margin:0}
.mobile .browser{inset:67px 7px 24px}
.mobile .sample{margin:12px;font-size:12px}
.mobile .address{padding:0 6px;font-size:11px}
.mobile .address b{width:80%}
.mobile .pass{width:298px;padding:14px}
.mobile .pass .line:first-child{margin-bottom:26px}
.mobile .working{padding:40px 0}
.mobile .watermark{background:#f5f5f5e6;border-radius:8px;padding:0 6px;font-size:10px}
.mobile .tip{font-size:11px}
.mobile .slip .line{min-height:26px}
.mobile .flow{display:none}

.mobile .hall-hero:after{left:243px;width:62px;height:62px}
.mobile .hall-card strong{margin:0}
.mobile .hall-card>div:nth-child(2){margin-top:37px}
.mobile .hall-card>div:last-child{top:30px}
.mobile .receipt p{display:none}
.mobile .order:has(.receipt:not([hidden])) .order-info p{display:none}
.mobile .order:has(.receipt:not([hidden])) .order-info{height:86px}
.mobile .steps{height:52px}
.mobile .order{top:72px!important}
.mobile .tip{transform:translateY(-6px)}
.mobile .stage .sheet{min-height:auto}
.mobile .order-info{height:144px}
.mobile .watermark{bottom:2px}
.mobile .session{padding:14px}
.mobile .code{width:166px}
.mobile .close{top:8px;right:10px}
.mobile .player{padding-top:14px}
.mobile .hall-head{gap:8px}
.mobile .chapters{gap:3px}
.mobile .dock{gap:6px}
@media(max-width:365px){.mobile .dock{font-size:10px;padding:6px}.mobile .toggle{min-width:38px}}
@media(max-height:399px){.caption{height:30px;font-size:11px}.dock{height:43px}.close{width:32px;height:32px}}

.mobile .payment-extra,.mobile .receipt-mode aside,.mobile .complete-mode aside .line:not(:first-child),.mobile .complete-mode aside p{display:none}
.mobile .complete-mode aside .line:first-child{padding-bottom:0}
.mobile .order .receipt{padding:28px 0}
.mobile .hall-hero:after{left:230px;top:13px}
.mobile .hall-desc{font-size:9px}
.mobile .order .payment{padding:15px}
.mobile .order .payment .sum{font-size:33px}
.mobile .pass-mark{right:-38px;top:34px}
.pass-mark{width:160px;height:160px;right:-12px;top:45px;background:center/contain no-repeat url(/assets/prodclub-logo.svg);filter:brightness(0) invert(1);opacity:.08}
.mobile .payment:not([hidden]){padding-bottom:34px}.mobile .sheet:has(.payment:not([hidden])) aside{display:none}.mobile .order .code{width:182px}

.mobile .hall-head{padding-top:0}.mobile .hall-head div,.mobile .hall-card strong:after{display:none}

</style>
<dialog aria-labelledby="guide-title" aria-describedby="guide-note">
  <h2 class="sr" id="guide-title">购买流程演示</h2>
  <p class="sr" id="guide-note">全程 36 秒，可用左右方向键快进和快退，空格键暂停或继续，Esc 退出。</p>
  <button class="close" aria-label="关闭" autofocus>×</button>
  <div class="player">
    <div class="screen" aria-hidden="true">
      <div class="stage">
        <div class="bar"><img src="/assets/prodclub-logo.svg" alt=""><span class="nav"><b>▦　资源</b>　ϟ 检测　 ◔ AI 雷达　</span><span class="nav-m">返回　 <strong>ChatGPT Pro 10x</strong></span><span class="spacer"></span><span>☏　客服　　◉　帮助</span><span class="tools">　│　 文　中　　☼　☾</span></div>
        <div class="viewport"><div class="track">
          <div class="hall">
  <div class="hall-hero">
    <div class="hall-title">你的 ChatGPT<br><span>AI</span> 订阅服务</div>
    <div class="hall-desc">不换号、不共享，提交登录凭据自动开通 · 服务费 ¥0</div>
    <div class="hall-watch">看看怎么买　0:36</div>
    <div class="hall-brand">ProdClub<small>A more open future</small><small>BY PEOPLE · FOR EVERYONE</small></div>
  </div>
  <div class="hall-head"><span>资源大厅</span>8 条报价 <div>❉　ChatGPT　　 ✦　Gemini</div></div>
  <div class="hall-grid">
    <div class="hall-card"><strong>ChatGPT Plus</strong><div>¥ <b>168</b> / 月</div><small>1 个月</small><div class="hall-doc">P　ProdClub <br>──────<br>──────<br>　　✓</div></div>
    <div class="hall-card" id="offer"><strong>ChatGPT Pro <em>10x</em></strong><div>¥ <b>800</b> / 月</div><small>1 个月</small><div class="hall-book"><span>Prod</span><span>Club</span></div></div>
    <div class="hall-card"><strong>ChatGPT Pro <em>20x</em></strong><div>¥ <b>1,588</b> / 月</div><small>1 个月</small><div class="hall-pc">1　prodclub()<br>2　　Pro 20x<br>3　　deploy()<br>4　　　　✓</div></div>
    <div class="hall-card"><strong>ChatGPT Pro <em>50x</em></strong><div>¥ <b>4,300</b> / 月</div><small>1 个月</small><div class="hall-pic">ProdClub Weekly　　50X</div></div>
  </div>
  <div class="hall-bottom">
    <div class="hall-code">◉　 GPT 接码 <small>US</small><div>OpenAI　+1 917 ••• ••<br>Your verification code is ••••••</div><span>¥ <b>25</b> / 次</span></div>
    <div class="hall-steps"><strong>怎么买</strong><div><i>01</i>下单<br>不用注册，留个邮箱</div><div><i>02</i>付款<br>支付宝或 USDT</div><div><i>03</i>自动交付<br>开通、收码都在订单页</div></div>
  </div>
</div>

          <div class="checkout">
            <div class="crumb">资源大厅　 /　 ChatGPT Pro 10x</div>
            <div class="split">
              <div class="details card">
                <div class="book">Prod │ Club</div>
                <div class="large">◎ ChatGPT <strong>Pro <em>10x</em></strong></div>
                <p>1 个月　·　自有账号开通　 <span class="tag">官方 $100/月</span>　 <i>●</i> 可购买</p>
                <div class="facts"><b>买家须知</b><div><p class="warn">ⓘ　已有订阅？升级前请核对原订阅的地区和付款方式。</p><p>✓　升级差价以订单页面实际核算为准，确认后再付款。</p><p>✓　提交凭证后自动开通，完成后回到原账号查看订阅状态。</p><p>✓　iOS 订阅用户请先查看账号检测结果。</p></div></div>
                <div class="facts"><b>售后条款</b><div><p class="warn">ⓘ　付款前，请阅读当前商品的服务条件和售后说明。</p><div class="perks"><span>♡　30 天售后<br>出现问题找客服</span><span>▤　可开发票<br>查看开票说明</span><span>☏　联系客服<br>订单有疑问</span></div><center>—　来 ProdClub，享受专业的 AI 订阅体验　—</center></div></div>
                <div class="flow">◎ 扫码付款　 ───────　▤ 交 Session　 ───────　ϟ 自动开通</div>
              </div>
              <div class="card paybox">
                应付金额<div class="sum"><small>¥</small>800.00 <small>/ 月</small></div>
                <div class="ways"><b><u>支</u> 支付宝</b><span><i>₮</i> USDT　<i>−50</i></span></div>
                <div class="well"><div class="line">开通方式<b>自有账号开通</b></div><div class="line">结算方式<b>支付宝扫码付款</b></div></div>
                <div class="line">联系邮箱<span id="coupon">有优惠码？</span></div>
                <div class="field" id="email"></div>
                <p class="hint">订单链接会发到这里，请填写自己的邮箱</p>
                <div class="action" id="submit">提交订单</div>
                <center class="hint">提交前请核对商品、金额与服务条款</center>
              </div>
            </div>
          </div>
          <div class="order">
            <div class="order-info">
              <div class="line"><span>订单号　po_demo_Pro10x　 ⧉</span><span><b class="pill">↗　复制订单链接</b>　<b class="pill">☏　联系客服</b></span></div>
              <p>付款后，订单链接会发到联系邮箱。换设备时也可以通过邮件打开订单，请妥善保管链接。</p>
            </div>
            <div class="steps"><span>¥</span> 付款 <small id="timer"></small><hr><span>▤</span> 交 Session <hr><span>ϟ</span> <strong id="step-end">开通</strong></div>
            <div class="sheet">
              <div class="left">
                <div class="payment">
                  <div class="code"><canvas width="210" height="210"></canvas><div class="scan"></div><b>演示</b></div>
                  <div>应付金额<div class="sum"><small>¥</small>800.00</div><p><u>支</u>　用支付宝扫码付款</p><div class="payment-extra">付款链接<p class="well">qr.example.com/demo　 ⧉</p><p class="hint">●　付款后自动确认，无需额外操作</p></div></div>
                </div>
                <div class="receipt">
                  <div class="slip"><div><img src="/assets/prodclub-logo.svg" alt=""> ProdClub</div><br>实付金额<div class="sum">¥800.00</div><div class="line">商品<b>Pro 10x · 1 个月</b></div><div class="line">支付方式<b>支付宝</b></div><div class="line">订单号<b>po_demo_Pro10x</b></div><center>✓　已收款</center></div>
                  <p>◌　正在进入下一步，请稍等片刻。</p>
                </div>
                <div class="session">
                  <b class="paid">✓　已收到付款 ¥800.00</b>
                  <p>接下来提交你的 ChatGPT 登录凭证，自动开通到当前账号。</p>
                  <div id="login">①　先确认浏览器里已登录要充值的 ChatGPT 账号。</div>
                  <div class="pill" id="session-link">chatgpt.com/api/auth/session　 ⧉　复制</div>
                  <p>②　将页面内容复制到订单页。凭证敏感，请确认网站和订单归属。</p>
                  Session 内容<div class="field" id="paste"></div>
                  <div class="hint">♡　本演示不读取、保存或接收任何登录凭证。</div>
                </div>
                <div class="done">
                  <div class="pass"><div class="line"><span><img src="/assets/prodclub-logo.svg" alt=""> ProdClub</span><b>✓ 已开通</b></div><div class="pass-mark"></div><small>MEMBER PASS</small><div class="large">Pro 10x</div>ChatGPT · 1 个月<div class="line">you@example.com <small>已开通</small></div></div>
                  <div><b class="pill black">保存会员卡</b>　<b class="pill">↗　复制订单链接</b></div>
                  <p class="hint">回到 ChatGPT 查看订阅状态。</p>
                </div>
              </div>
              <aside>
                <div class="line"><strong>◎　Pro 10x<br><small>ChatGPT · 1 个月</small></strong><span id="status"></span></div>
                <div class="line">开通方式<b>自动账号开通</b></div>
                <div class="line">下单时间<b class="date"></b></div>
                <div class="line">售后<b>开通后 30 天内</b></div>
                <div class="line">合计<strong>¥800.00</strong></div>
                <div class="action" id="activate">提交并开通</div>
                <p class="hint" id="help"></p>
              </aside>
            </div>
            <div class="working"><div class="spin">✳</div><div class="large">正在为你的账号开通</div><span class="pill">✧　Activating…</span><p>开通后会自动显示结果，无需刷新页面。</p></div>
          </div>
        </div></div>
        <div class="browser">
          <div class="address"><span>●　●　●</span><b>▢　chatgpt.com/api/auth/session</b></div>
          <div class="sample"></div>
          <div class="toast">ⓘ　示例数据，请勿分享真实凭证</div>
        </div>
        <div class="pointer"></div><div class="tip"></div>
        <div class="watermark">演示 · 2026-12-31 价格示例</div>
      </div>
    </div>
    <div class="caption" aria-live="polite"></div>
    <div class="dock">
      <button class="toggle">暂停</button>
      <div class="chapters"></div>
      <div class="time"><span>0:00</span> / 0:36</div>
    </div>
  </div>
</dialog>
`;
  document.body.append(host);
  const $ = selector => root.querySelector(selector);
  const dialog = $('dialog');
  const screen = $('.screen');
  const toggle = $('.toggle');
  let mobile, frame = 0, playing = false, time = 0, origin = 0, lastScene, oldOverflow;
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
  const show = (sel,visible) => {
    const el = $(sel);
    if (el.hidden === visible) el.hidden = !visible;
  };
  // Decorative mosaic only. No encoded data or real payment destination.
  const ctx = $('canvas').getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#102018';
    for(let i=0; i<900; i++) {
      if ((i*37 ^ (i>>2)*23 ^ (i*i>>3)) % 13 < 6) ctx.fillRect(i%30*7,Math.floor(i/30)*7,7,7);
    }
  }
  const sample = document.createElement('span');
  sample.textContent = 'DEMO ONLY · 示例凭证 · 请勿分享真实登录信息　' +
    Array.from({length:240},(_,i)=>'〔sample '+(i+1)+'〕 ······ demo_account ······ ').join('');
  $('.sample').append(sample);

  function fit() {
    const w = dialog.clientWidth, h = dialog.clientHeight;
    mobile = w < 720 && h > w;
    keys=[];
    dialog.classList.toggle('mobile', mobile);
    const scale = mobile ? Math.min((w-32)/360, (h-184)/628) :
      Math.min((w-80)/1280, (h-(h<=520?90:194))/720, 1.55);
    const zoom = Math.max(.1, scale);
    screen.style.width = (mobile?360:1280)*zoom+'px';
    screen.style.height = (mobile?628:720)*zoom+'px';
    $('.stage').style.transform = 'scale('+zoom+')';
    if (!playing) render(time);
  }

  // Cache target centres in stage coordinates so zoom and mobile reflow never
  // separate the cursor from the simulated controls.
  let keys = [];
  function targets(scene) {
    const stage = $('.stage').getBoundingClientRect();
    const scale = stage.width / (mobile ? 360 : 1280);
    function at(t, selector, fx=.5, fy=.5) {
      const r = $(selector).getBoundingClientRect();
      return [t, (r.left-stage.left+r.width*fx)/scale, (r.top-stage.top+r.height*fy)/scale];
    }
    if(scene==='hall') return [
      at(0,'#offer',-.25,1.35),at(1.65,'#offer',.42,.52),at(2.8,'#offer',.42,.52)
    ];
    if(scene==='checkout') return [
      at(2.8,'.ways',.75,.85), at(4,'.ways',.25), at(5.68,'#email',.36),
      at(7.5,'#email',.36),at(8.12,'#coupon'),at(8.95,'#submit'),at(9.6,'#submit')
    ];
    if(scene==='session') return [
      at(17.2,'#login'),at(19.32,'#session-link',.86),at(20.2,'#session-link',.86),
      at(24.3,'#paste',.3),at(25.3,'#paste',.3),at(26.9,'#activate'),at(27.8,'#activate')
    ];
    return [];
  }
  function movePointer(t) {
    const visible = keys.length > 0 && !(t>=20.2 && t<24.3) && !reduced.matches;
    show('.pointer',visible);
    if (!visible) return;
    const i=keys.findIndex(k=>k[0]>t);
    if (i<1) return;
    const [a,x,y]=keys[i-1], [b,u,v]=keys[i];
    const f=smooth((t-a)/(b-a));
    const style=$('.pointer').style;
    style.left=x+(u-x)*f+'px';
    style.top=y+(v-y)*f+'px';
    const age=Math.min(...[2.22,5.66,8.13,8.98,19.35,24.9,26.95].filter(n=>t>=n).map(n=>t-n));
    style.setProperty('--pulse',clamp(age/.42));
    style.setProperty('--fade',1-clamp(age/.42));
  }

  function render(t) {
    const chapter=chapters.filter(c=>t>=c[0]).length-1;
    buttons.forEach((btn,i)=>{
      const start=chapters[i][0], end=chapters[i+1]?.[0] ?? duration;
      btn.style.setProperty('--played',100*clamp((t-start)/(end-start))+'%');
      if(i===chapter) btn.setAttribute('aria-current','step');
      else btn.removeAttribute('aria-current');
    });
    text('.time span',clock(t));
    text('.caption',captions[captions.filter(c=>t>=c[0]).length-1][1]);
    const scene = ['hall','checkout',t<14.4?'payment':'receipt','session',t<31.5?'working':'done'][chapter];
    const working=scene==='working', done=scene==='done', session=scene==='session';
    if (scene!==lastScene) {
      for (const name of ['hall','checkout','payment','receipt','session','working','done']) show('.'+name,name===scene);
      show('.order',chapter>=2);
      show('.order-info',!session && !done);
      show('.sheet',!working);
      show('.steps',!working);
      show('#activate',session);
      $('.sheet').classList.toggle('session-mode',session);
      $('.sheet').classList.toggle('receipt-mode',scene==='receipt');
      $('.sheet').classList.toggle('complete-mode',done);
      const step=chapter-2;
      $('.steps').querySelectorAll('span').forEach((el,i)=>{
        el.className=i<step?'past':i===step?'current':'';
        el.textContent=i<step || done?'✓':['¥','▤','ϟ'][i];
      });
      text('#step-end',done?'已开通':'开通');
      text('#status',done?'● 已完成':scene==='payment'?'◷ 待付款':'◉ 待开通');
      text('#help',done?'开通成功。需要帮助时请通过订单联系客服。':session?'请确认当前账号后再提交。':'请保留订单链接，付款完成后无需再次支付。');
      keys=[];
      lastScene=scene;
    }

    $('#offer').style.boxShadow=t>1.5&&t<2.8?'0 0 0 2px #288855,0 10px 26px #143a2714':'';
    $('#offer').style.transform='scale('+(1-.035*Math.max(0,1-Math.abs(t-2.32)*7))+')';
    if(scene==='checkout'){
      const email='you@example.com'.slice(0,Math.floor(clamp((t-5.82)/1.49)*15));
      text('#email',email || 'name@example.com');
      $('#email').style.color=email?'#101c16':'#747f76';
      $('#email').classList.toggle('focus',t>=5.65 && t<7.95);
      text('#coupon',t<8?'有优惠码？':'✓ NJJU47');
      text('#submit',t>=9?'提交中…':'提交订单');
    }
    text('#timer',scene==='payment'?'剩 19:'+(59-Math.floor(t-9.6)):'✓');
    if(scene==='payment'){
      show('.scan',t>=11 && t<13.4);
      $('.scan').style.top=(5+90*clamp((t-11)/2.4))+'%';
      text('.code b',t<13.4?'演示':'✓');
      $('.code b').style.background=t<13.4?'#10251c':'#086b38';
    }
    if(scene==='receipt') {
      const reveal=smooth((t-14.4)/1.25);
      $('.slip').style.clipPath='inset(0 0 '+(100-100*reveal)+'% 0)';
      $('.slip').style.transform='translateY('+((1-reveal)*-28)+'px) rotate(-2deg)';
    }
    const browser=t>=20.2 && t<24.3;
    show('.browser',browser);
    show('.tip',session && t<19.35);
    if (browser) {
      const zoom = smooth((t-20.2)/.32) * smooth((24.3-t)/.25);
      $('.browser').style.transform='scale('+(.92+.08*zoom)+')';
      $('.browser').style.opacity=zoom;
    }
    if(session){
      text('.tip','先登录 ChatGPT，再打开凭证页面');
      $('.tip').style.cssText=mobile?'left:25px;top:114px':'left:204px;top:121px';
      $('#login').style.background=t<19.35?'#ebe3d6':'';
      $('.sample').classList.toggle('marked',t>=22.4);
      text('.toast',t<22.4?'ⓘ　示例数据，请勿分享真实凭证':t<23.35?'全选　Ctrl / ⌘ + A':'已复制　Ctrl / ⌘ + C');
      text('#paste',t>=25?'【演示数据】 ··········································································································':'等待粘贴…');
      $('#activate').classList.toggle('dim',t<25);
      text('#activate',t<27?'提交并开通':'提交中…');
    }
    if(working) {
      $('.spin').style.transform='rotate('+((t-27.8)*120)+'deg)';
      $('.stage').style.boxShadow='inset 0 0 65px hsl('+((t-27.8)*95+130)+' 70% 70% / .25)';
    } else $('.stage').style.boxShadow='';
    if(done) $('.pass-mark').style.transform='rotate('+((t-31.5)*9)+'deg)';
    if (keys.length===0 && ['hall','checkout','session'].includes(scene)) keys=targets(scene);
    movePointer(t);
    if(done) $('.pass').style.transform='translateY('+(1-smooth((t-31.5)/.55))*32+'px)';
  }

  function tick(now) {
    if (!playing) return;
    time = Math.max(0,now-origin)/1000 % duration;
    render(time);
    frame=requestAnimationFrame(tick);
  }
  function seek(seconds) {
    time=Math.max(0,Math.min(duration-.01,seconds));
    origin=performance.now()-time*1000;
    render(time);
  }
  function setPlaying(value) {
    cancelAnimationFrame(frame);
    playing=value;
    toggle.textContent=value?'暂停':'播放';
    if(value) {
      origin=performance.now()-time*1000;
      frame=requestAnimationFrame(tick);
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
    window.removeEventListener('resize',fit);
    document.removeEventListener('visibilitychange',visibility);
    document.documentElement.style.overflow=oldOverflow;
    trigger.setAttribute('aria-expanded','false');
    trigger.focus({preventScroll:true});
  });
  return () => {
    oldOverflow=document.documentElement.style.overflow;
    document.documentElement.style.overflow='hidden';
    trigger.setAttribute('aria-expanded','true');
    dialog.showModal();
    text('.date',new Date().toLocaleString('zh-CN',{month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit'}));
    fit();
    window.addEventListener('resize',fit);
    document.addEventListener('visibilitychange',visibility);
    seek(0);
    setPlaying(!reduced.matches);
  };
}

if(trigger && typeof HTMLDialogElement!=='undefined') {
  let open;
  trigger.addEventListener('click',()=>{
    open ??= makePlayer();
    open();
  });
}
