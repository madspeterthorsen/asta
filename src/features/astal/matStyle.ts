export const matCss = `
@font-face{font-family:aBody;src:url("${require("../../../assets/fonts/ASTA-Body.ttf")}")} 
@font-face{font-family:aHead;src:url("${require("../../../assets/fonts/ASTA-Display.ttf")}")}
@font-face{font-family:aMed;src:url("${require("../../../assets/fonts/ASTA-Medium.ttf")}")}
.matRoot{width:100%;height:100dvh;max-height:100%;margin:auto;container-type:size;max-width:560px}
.mat3,.mat3 *{box-sizing:border-box}
.mat3{--ink:#163e30;--tone:#fcfaf1;--btn:var(--ink);--btnText:var(--tone);--gut:6.7cqw;position:relative;isolation:isolate;width:100%;height:100%;color:var(--ink);background:var(--tone);font:4.35cqw/1.36 aBody,system-ui;letter-spacing:-.08cqw;display:flex;flex-direction:column;overflow:auto;overscroll-behavior:contain;-webkit-tap-highlight-color:transparent;padding:max(1.9cqh,env(safe-area-inset-top),var(--mat-top)) 0 max(3.9cqh,env(safe-area-inset-bottom),calc(var(--mat-bottom) + 10px))}
.mat3 button{color:inherit;cursor:pointer;background:none;padding:0;border:none;font:4.23cqw/1.2 aMed,sans-serif;letter-spacing:-.04cqw;display:flex;align-items:center;justify-content:center;touch-action:manipulation;transition:opacity .15s,transform .15s}
.mat3 button:active{transform:scale(.97)}.mat3 button:focus-visible{outline:3px solid #e89137;outline-offset:3px}
.mat3 button svg,.mat3 .gear svg{height:5.45cqw;width:5.45cqw;flex:none}
.mat3 header button{min-height:44px}.mat3 header{flex:none;padding:0 4cqw;display:grid;grid-template-columns:1fr auto 1fr;align-items:center;height:max(44px,11.5cqw);position:relative;z-index:3}
.mat3 .mini{width:max(44px,11.5cqw);height:max(44px,11.5cqw);border-radius:999px;justify-self:start}
.mat3 .mini:last-child{justify-self:end}
.mat3 .mini.live{background:#0001}
.mat3 .brand{width:18cqw;display:block}
.mat3 .body{flex:1;display:flex;flex-direction:column;margin:0 var(--gut);align-items:stretch}
.mat3 .hero{position:relative;flex:1;min-height:33cqw}
.mat3 .picture{position:absolute;width:100%;height:100%;inset:0;object-fit:cover}
.mat3 h1{font:11.85cqw/1.03 aHead,Georgia,serif;letter-spacing:-.59cqw;margin:0;text-wrap:balance}
.mat3 p{margin:1.75cqh 0 0;text-wrap:pretty;max-width:35em}
.mat3 .gear{display:flex;gap:4.6cqw;align-items:center;font:3.98cqw aMed,sans-serif;letter-spacing:-.09cqw;margin-top:3.4cqh}
.mat3 .gear span{display:flex;align-items:center;gap:1.7cqw}
.mat3 footer{margin-top:4.8cqh;display:flex;flex-direction:column;gap:1.6cqh;position:relative}
.mat3 button.main{background:var(--btn);color:var(--btnText);width:100%;min-height:14.8cqw;padding:0 5.7cqw;border-radius:20cqw;justify-content:space-between;font-size:4.5cqw}
.mat3 .replay{min-height:max(44px,10.8cqw);gap:1.6cqw;font-size:4.05cqw}
.mat3 .replay svg{width:4.4cqw}
.mat3 .movie{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;opacity:0;pointer-events:none}
.mat3.video{background:#151713;overflow:hidden}
.mat3.video .movie{opacity:1;z-index:1}

.mat3.video header,.mat3.cinema header{color:white}
.mat3.video .brand,.mat3.cinema .brand,.mat3.player .brand{filter:invert(1)}
.mat3.video .mini,.mat3.cinema .mini{background:#13211a61;backdrop-filter:blur(16px)}
.mat3 .watch{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;background:linear-gradient(#0006,transparent 23%,transparent 72%,#0007);z-index:2;color:#fff}
.mat3 .loadingPhoto{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:40% 50%;filter:brightness(.72)}
.mat3 .toggle{position:absolute;inset:0;width:100%;height:100%}
.mat3 .toggle span{display:grid;place-items:center;width:18cqw;height:18cqw;border-radius:50%;background:#0007;backdrop-filter:blur(16px)}
.mat3 .toggle svg{width:8cqw;height:8cqw}
.mat3 .watch p{position:absolute;left:6cqw;right:6cqw;bottom:10%;text-align:center;pointer-events:none;text-wrap:balance;text-shadow:0 2px 6px black}
.mat3.cinema{overflow:hidden;--ink:#fffdf1;--tone:#11261b;--btn:#e2f6bb;--btnText:#193222}
.cinema .hero{position:absolute;inset:0;z-index:-1}
.cinema .picture{object-position:40% 50%}
.cinema .hero:after{content:"";position:absolute;inset:0;background:linear-gradient(#13201366,transparent 26%,#14221500 37%,#101a12c9 66%,#101c15fa 94%)}
.mat3.cinema>.body{min-height:0;overflow-y:auto;justify-content:flex-start}
.mat3.cinema>.body>*{flex-shrink:0}
.mat3.cinema>.body>:first-child{margin-top:auto}
.cinema h1{font-size:12.9cqw;letter-spacing:-.7cqw}
.cinema p{width:94%;color:#fffef4eb}
.cinema .gear{margin-top:2.6cqh}
.cinema .gear svg{color:#e2f6bb}
.cinema button.main,.player button.main{justify-content:center;gap:2.7cqw}
.cinema button.main svg,.player button.main svg{order:-1;width:4.7cqw}
.mat3.draw{--tone:#e3eddb;--ink:#153f30;text-align:center}
.draw h1{margin-top:6.7cqh;font-size:12.8cqw}
.draw p{align-self:center;max-width:79cqw;text-wrap:balance;margin-top:2.1cqh}
.draw .hero{margin:1.9cqh -4cqw .6cqh}
.draw .picture{object-fit:contain}
.draw .gear{justify-content:center;gap:6cqw;margin:2.7cqh 0}
.draw footer{margin-top:2.2cqh}
.draw button.main{justify-content:center;gap:3cqw}
.mat3.player{--ink:#f6f7e9;--tone:#123c33;--btn:#e5fe9e;--btnText:#133a30;--gut:7cqw}
.player .hero{width:min(61cqw,29cqh);min-height:0;aspect-ratio:1;flex:none;align-self:center;margin:auto 0;isolation:isolate}
.player .picture{border-radius:100%;object-position:center 55%;box-shadow:0 2.7cqw 6cqw #00150f40}
.player .hero:before,.player .hero:after{content:"";position:absolute;inset:-2.3cqw;border:1px solid #d5efa766;border-radius:50%}
.player .hero:after{inset:-4.7cqw;border-color:#d5efa733}
.player h1{font:600 10.1cqw/1.05 aMed,sans-serif;letter-spacing:-.5cqw}
.player p{color:#d7e6da}
.player .gear{order:3;margin-top:2.4cqh;color:#f5f8e6;font-size:3.9cqw}
.player .gear svg{color:#daf597}
.player .trackIntro{order:4;display:flex;gap:3.7cqw;align-items:center;background:transparent;margin-top:3.7cqh;color:#dfefb3;height:11cqw}
.mat3 .trackIntro svg{box-sizing:content-box;padding:3.1cqw;border:1px solid #dfefb399;border-radius:50%;width:4.6cqw;height:4.6cqw}
.player .wave{flex:1;display:flex;align-items:center;justify-content:space-between;height:8cqw}
.player .wave i{width:.68cqw;background:currentColor;border-radius:3px}
.player footer{order:5}
.mat3.recipe{--tone:#fff9eb;--ink:#392518;--btn:#a83c1e;--btnText:#fff9ef}
.recipe h1{margin:3.2cqh 0 2.9cqh;font-size:12.7cqw}
.recipe .hero{min-height:25cqw}
.recipe .picture{border-radius:2.3cqw;object-position:50% 56%}
.recipe .shine{position:absolute;top:-4cqw;right:-4cqw;width:16cqw;color:#883713}
.recipe p{margin-top:2.9cqh}
.recipe .gear{margin-top:2.9cqh;flex-direction:column;gap:0;align-items:stretch;border-top:1px solid #332a1936}
.recipe .gear span{border-bottom:1px solid #332a1936;min-height:12.3cqw;gap:3.3cqw}
.recipe .gear svg{color:#a83c1e;width:6cqw;height:6cqw}
.recipe footer{margin-top:3.5cqh}
.recipe button.main{border-radius:3cqw}
.mat3.album{--tone:#e1e4ff;--ink:#212454;--btn:#343282;--btnText:#fff;--gut:7cqw;text-align:center}
.album .hero{flex:0 0 auto;height:min(75cqw,36cqh);min-height:0;width:min(78cqw,38cqh);align-self:center;transform:rotate(-5deg);background:#fffdfa;box-shadow:0 1.4cqw 4cqw #34326323;margin:auto 0}
.album .picture{width:92%;height:85%;inset:4% 4% auto;object-position:50% 53%}
.album .hero:before{content:"";width:30cqw;height:7.6cqw;background:#fff1b7ce;position:absolute;top:-3cqw;left:30%;transform:rotate(9deg);z-index:1}
.album .heart{position:absolute;bottom:1%;right:-6%;width:21cqw;transform:rotate(12deg)}
.album h1{font:600 10.9cqw/1.02 aMed,sans-serif;letter-spacing:-.57cqw}
.album p{margin-top:1.8cqh;text-wrap:balance}
.album .gear{justify-content:center;margin-top:2.7cqh}
.album button.main{border-radius:4.4cqw;justify-content:center;gap:3cqw}
.mat3.turn h1{font-size:10.4cqw}
.mat3.turn p{text-wrap:balance}.mat3.turn.cinema .hero:after{background:linear-gradient(#13201366,transparent 25%,#101a12ba 58%,#101c15fa 94%)}.mat3 .watch p{background:#10231bcc;border-radius:16px;padding:10px 12px;width:auto}
.mat3.turn button.main svg{order:initial}
@container(max-aspect-ratio: 1/2){.mat3 .body{padding-bottom:1cqh}}
@container(min-aspect-ratio: 0.55){
.mat3{padding-bottom:max(2.4cqh,var(--mat-bottom))}
.mat3 .hero{min-height:24cqw}
.player .hero,.album .hero{margin:5cqh auto;min-height:0}
.album .hero{width:32cqh;height:30cqh}
.mat3 .body{gap:0}
.mat3 p{font-size:4.1cqw}
.mat3 footer{margin-top:2.8cqh}
.draw h1{margin-top:3cqh}
.recipe .gear span{min-height:10cqw}
.player .trackIntro{margin-top:2.5cqh}
}
@container(min-aspect-ratio: .68){.mat3{--gut:5cqw}.mat3 .body{padding-bottom:4cqh}}
@media(prefers-reduced-motion:no-preference){.mat3.turn .body > :not(.hero){animation:land .38s ease-out both}@keyframes land{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:none}}}

.mat3 .listenBody{justify-content:flex-end}
.mat3 .brief{display:flex;flex-direction:column;align-items:flex-start}
.cinema.listen .hero:after{background:linear-gradient(#13201380,transparent 23%,#0d1f1670 42%,#0d1f16f2 68%,#10231b)}
.mat3 .speechMark{display:flex;gap:3cqw;min-height:14cqw;padding:1.6cqw 4cqw 1.6cqw 1.6cqw;background:#1d382df5;border-radius:20cqw;color:#e4f8bc;border:1px solid #ffffff36;margin-bottom:3cqh}
.mat3 .voiceCircle{display:grid;place-items:center;background:#e4f8bc;color:#142d20;border-radius:100%;height:10cqw;width:10cqw}
.mat3 .pulse{display:flex;align-items:center;gap:3px;height:30px}
.mat3 .pulse i{width:3px;border-radius:4px;background:currentColor;transform:scaleY(.38)}
@media(prefers-reduced-motion:no-preference){
 .mat3 .live .pulse i{animation:astaVoice .62s ease-in-out infinite alternate}
 .mat3 .brief{animation:land .3s ease-out both}
 @keyframes astaVoice{from{transform:scaleY(.26)}to{transform:scaleY(1)}}
}

.mat3 .subtitleSwitch{color:white;background:#14241dbb;padding:12px 16px;border-radius:24px;font-size:13px}
.mat3 .subtitleSwitch[aria-pressed=true]{color:#e4f8bc}
.mat3.leash small{display:block;color:#e4f8bc;font:3.3cqw aMed,sans-serif;letter-spacing:.15cqw;text-transform:uppercase;margin-bottom:1.2cqh}
.mat3.leash .body .replay{width:100%}
.mat3.leash footer{margin-top:2.4cqh}
.mat3.leash .walkTools{display:flex;justify-content:space-evenly;align-items:center}
.mat3.leash .walkTools .replay{width:auto;padding:0 1.5cqw}
.mat3.leash .skipClip{position:absolute;bottom:max(2cqh,var(--mat-bottom));min-height:44px;background:#14241dbb;padding:0 5cqw;border-radius:24px;gap:2cqw}
.mat3.leash .watch p{bottom:max(12%,calc(var(--mat-bottom) + 56px));line-height:1.4;background:#0a1712e6;text-shadow:none}
.mat3.leash .hero:after{background:linear-gradient(#13201366,transparent 23%,#101a12d9 55%,#101c15fa 94%)}
`;
