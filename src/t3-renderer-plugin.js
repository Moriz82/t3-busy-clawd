(()=>{class Z{constructor(){this.ctx=null}ensureCtx(){if(typeof window>"u")return null;let t=window.AudioContext||window.webkitAudioContext;if(!t)return null;if(!this.ctx)try{this.ctx=new t}catch{return null}if(this.ctx.state==="suspended")this.ctx.resume().catch(()=>{});return this.ctx}tone(t,s,a,i,n="triangle",e=null){let o=this.ensureCtx();if(!o)return;let c=o.currentTime+s,r=o.createOscillator(),l=o.createGain();if(r.type=n,r.frequency.setValueAtTime(t,c),e)r.frequency.exponentialRampToValueAtTime(e,c+a);l.gain.setValueAtTime(0.0001,c),l.gain.linearRampToValueAtTime(Math.max(0.01,Math.min(0.4,i*0.25)),c+0.012),l.gain.exponentialRampToValueAtTime(0.0001,c+a),r.connect(l),l.connect(o.destination),r.start(c),r.stop(c+a+0.02)}play(t,s){if(!s?.effects?.sound)return;let a=Number(s.effects.soundVolume??0.25);this.playForced(t,a)}playForced(t,s=0.25){try{if(t==="done")this.tone(523.25,0,0.09,s,"triangle"),this.tone(659.25,0.08,0.09,s,"triangle"),this.tone(783.99,0.16,0.16,s,"triangle");else if(t==="spawn")this.tone(440,0,0.07,s*0.85,"sine",660);else if(t==="approval")this.tone(659.25,0,0.1,s,"sine"),this.tone(523.25,0.11,0.14,s,"sine");else if(t==="pet")this.tone(740,0,0.06,s*0.9,"triangle",988),this.tone(988,0.06,0.08,s*0.8,"triangle",1175);else if(t==="hyperspace")this.tone(220,0,0.26,s*0.7,"sawtooth",880)}catch{}}}var bt=["Clauding...","Megacooking...","Orchestrating...","Reticulating...","Synthesizing...","Percolating...","Spelunking...","Architecting...","Choreographing...","Noodling...","Concocting...","Pondering...","Tinkering...","Crunching...","Weaving...","Hyperspacing...","Scheming...","Wrangling...","Simmering...","Manifesting...","Delegating...","Calibrating...","Unravelling...","Juggling...","Refactoring...","Shipping...","Quantumizing...","Marinating...","Compiling...","Beaming...","Brewing...","Vibing..."];function D(t){if(typeof t!=="number"||!Number.isFinite(t)||t<0)return null;if(t>=1e6)return`${(t/1e6).toFixed(2).replace(/\.?0+$/,"")}M`;if(t>=1000)return`${(t/1000).toFixed(t>=1e5?0:1).replace(/\.0$/,"")}k`;return String(Math.round(t))}function gt(t,s){if(!t||!Number.isFinite(t))return"";let a=Math.max(0,Math.floor((s-t)/1000)),i=Math.floor(a/60),n=a%60;return i>0?`${i}:${String(n).padStart(2,"0")}`:`${n}s`}function xt(t){let s=Array.isArray(t?.customQuips)?t.customQuips.map((a)=>String(a??"").trim()).filter(Boolean):[];if(t?.excludeDefaults)return s.length>0?s:["Working..."];return[...s,...bt]}class tt{constructor(){this.el=null,this.dotEl=null,this.quipEl=null,this.tokEl=null,this.timeEl=null,this.placement=null,this.mountHost=null,this.quipIndex=0,this.lastRotateAt=0,this.localWorkStart=null,this.wasWorking=!1}ensureElement(){if(this.el)return this.el;let t=document.createElement("div");t.className="t3bc-ticker",t.setAttribute("data-t3bc-ticker","true");let s=document.createElement("span");s.className="t3bc-ticker-dot";let a=document.createElement("span");a.className="t3bc-ticker-quip",a.textContent="Ready";let i=document.createElement("span");i.className="t3bc-ticker-sep",i.textContent="·";let n=document.createElement("span");n.className="t3bc-ticker-tokens";let e=document.createElement("span");return e.className="t3bc-ticker-time",t.append(s,a,i,n,e),this.el=t,this.dotEl=s,this.quipEl=a,this.sepEl=i,this.tokEl=n,this.timeEl=e,t}unmount(){if(this.el&&this.el.parentNode)this.el.parentNode.removeChild(this.el);this.mountHost=null,this.placement=null}ensureMounted(t,s,a,i){let n=this.ensureElement();if(!t||!a||i==="hidden")return this.unmount(),!1;let e=i==="bottom-bar"?"below-bar":i;if(n.dataset.placement=e,e==="top-left"||e==="below-bar"){let o=s||a.parentElement;if(!o)return!1;if(this.el.parentNode!==o||this.placement!==e){if(e==="below-bar")o.appendChild(n);else o.appendChild(n);this.mountHost=o,this.placement=e}return!0}if(e==="floating-hud"){if(this.el.parentNode!==t||this.placement!==e)t.appendChild(n),this.mountHost=t,this.placement=e;return!0}return!1}update({pane:t,composerAnchor:s,composerForm:a,config:i,state:n,nowMs:e}){let o=i?.ticker||{},c=o.enabled===!1?"hidden":o.placement||"top-left";if(c==="hidden"||!t||!a){this.unmount();return}if(!this.ensureMounted(t,s,a,c))return;let r=Boolean(n.working),l=Date.now();if(r&&!this.wasWorking){let x=n.startedAt?Date.parse(n.startedAt):NaN;this.localWorkStart=Number.isFinite(x)?x:l,this.lastRotateAt=0}else if(r&&n.startedAt){let x=Date.parse(n.startedAt);if(Number.isFinite(x))this.localWorkStart=x}else if(!r)this.localWorkStart=null;this.wasWorking=r;let u=xt(o),g=Math.max(1500,(Number(o.rotateSec)||4.5)*1000);if(r&&e-this.lastRotateAt>=g)if(this.lastRotateAt=e,u.length>1)this.quipIndex=(this.quipIndex+1)%u.length;else this.quipIndex=0;let m=u[this.quipIndex%u.length]||"Clauding...",h=this.el;if(h.dataset.working=r?"1":"0",h.dataset.hyperspace=n.hyperspaceActive?"1":"0",h.dataset.scene=n.scene||"idle",r)if(n.scene==="shielded")this.quipEl.textContent="Awaiting input...";else if(n.scene==="stuck")this.quipEl.textContent="Retrying...";else this.quipEl.textContent=m;else if(n.celebrating)this.quipEl.textContent="Cooked!";else this.quipEl.textContent="Idle";let p="",f=[n.toolLabel||(r?m:"Ready")],b=n.tokens||{};if(o.showTokens!==!1){let x=D(b.inputTokens),w=D(b.outputTokens),C=D(b.usedTokens),S=D(b.maxTokens);if(x&&w){if(p=`↓${x} ↑${w}`,f.push(`Input: ${b.inputTokens.toLocaleString()} tokens`),typeof b.cachedInputTokens==="number"&&b.cachedInputTokens>0)f.push(`Cached: ${b.cachedInputTokens.toLocaleString()} tokens`);f.push(`Output: ${b.outputTokens.toLocaleString()} tokens`)}else if(C&&S){let E=b.maxTokens>0?Math.round(b.usedTokens/b.maxTokens*100):0;p=`${C}/${S} (${E}%)`,f.push(`Context: ${b.usedTokens.toLocaleString()} / ${b.maxTokens.toLocaleString()} (${E}%)`)}else if(C)p=`${C} tok`,f.push(`Tokens: ${b.usedTokens.toLocaleString()}`)}if(p)this.tokEl.textContent=p,this.tokEl.style.display="",this.sepEl.style.display="";else this.tokEl.textContent="",this.tokEl.style.display="none",this.sepEl.style.display="none";if(o.showElapsed!==!1&&r&&this.localWorkStart){let x=gt(this.localWorkStart,l);this.timeEl.textContent=x,this.timeEl.style.display=x?"":"none"}else this.timeEl.textContent="",this.timeEl.style.display="none";if(n.activeSubagentCount>0)f.push(`Active subagents: ${n.activeSubagentCount}`);h.title=f.join(`
`)}}class et{constructor({sound:t,onOpenSettings:s,onToggleHyperspacePreview:a}){this.sound=t,this.onOpenSettings=s,this.onToggleHyperspacePreview=a,this.hostEl=null,this.wrapEl=null,this.canvas=null,this.ctx=null,this.hitEl=null,this.badgeEl=null,this.tooltipEl=null,this.startedAt=performance.now(),this.lastFrameAt=0,this.lastThreadId=null,this.arrival=null,this.activeIdle=null,this.nextIdleAt=performance.now()+4500,this.thinkStartMs=null,this.activeSilly=null,this.nextSillyAt=0,this.planes=[],this.helperReads=new Map,this.lastPlaneAt=0,this.lastSubCount=0,this.wasWorking=!1,this.workBeganAt=0,this.celebrateUntil=0,this.celebrateCheer=0,this.petUntil=0,this.petCount=0,this.particles=[],this.hoverVisible=!1,this.hoverHideTimer=null,this.lastTooltipUpdate=0,this.lastSparkAt=0}getEngine(){return typeof window<"u"?window.__T3BC_ENGINE__:null}triggerArrival(t,s){let a=this.getEngine();if(!a||!a.ARRIVALS?.length)return;if(s?.effects?.idleLife===!1)return;let i=Math.floor(Math.random()*a.ARRIVALS.length);this.arrival={which:i,startMs:t}}spawnParticles(t,s,a,i=14){let n={confetti:["#d97757","#a855f7","#38bdf8","#00ff66","#fbbf24","#f472b6","#ffffff"],pet:["#fb7185","#f472b6","#fde047","#f9a8d4","#ffffff"],spark:["#38bdf8","#c084fc","#fde047","#00ff66","#ffffff"]},e=n[t]||n.spark;for(let o=0;o<i;o++){let c=t==="spark"?-Math.PI*(0.25+Math.random()*0.5):-Math.PI*(0.1+Math.random()*0.8),r=t==="confetti"?1.4+Math.random()*2.8:t==="pet"?0.7+Math.random()*1.4:0.9+Math.random()*1.6;this.particles.push({x:s+(Math.random()-0.5)*20,y:a+(Math.random()-0.5)*8,vx:Math.cos(c)*r,vy:Math.sin(c)*r-(t==="confetti"?1:0.4),color:e[o%e.length],size:t==="confetti"?3:t==="pet"?4:2,life:0,maxLife:t==="confetti"?42+Math.random()*24:t==="pet"?34+Math.random()*16:16+Math.random()*10,kind:t})}}launchPaperPlane(t,s,a){let i=this.getEngine();if(!i||s<=0)return;let n=Math.floor(Math.random()*s),e=i.computerAt(a||0),o=i.thrownFrom?i.thrownFrom(e.place,!1):[16,26],c=i.fliesFor?i.fliesFor(n):7.5+n*1.2;this.planes.push({to:n+1,place:n,startMs:t,flies:c,from:o,isDiving:!1})}ensureMounted(t,s){if(!t)return this.unmount(),!1;if(!this.wrapEl){let i=document.createElement("div");i.className="t3bc-live-stage",i.setAttribute("data-t3bc-stage","true");let n=document.createElement("canvas");n.className="t3bc-live-canvas";let e=document.createElement("button");e.type="button",e.className="t3bc-clawd-hit",e.setAttribute("aria-label","Pet Busy Clawd or view live status");let o=document.createElement("div");o.className="t3bc-overflow-badge",o.style.display="none";let c=document.createElement("div");c.className="t3bc-hover-card",c.style.display="none",e.addEventListener("click",(u)=>{if(u.preventDefault(),u.stopPropagation(),this.latestConfig?.effects?.interactive===!1)return;let g=performance.now();this.petCount++,this.petUntil=g+1800,this.celebrateCheer=this.petCount%4;let m=this.canvas?this.canvas.width:128;if(this.spawnParticles("pet",m-42,42,12),this.sound)this.sound.play("pet",this.latestConfig)});let r=()=>{if(this.latestConfig?.effects?.interactive===!1)return;if(this.hoverHideTimer)clearTimeout(this.hoverHideTimer);this.hoverVisible=!0,c.style.display="block",this.renderTooltip(this.latestState,this.latestConfig)},l=()=>{if(this.hoverHideTimer)clearTimeout(this.hoverHideTimer);this.hoverHideTimer=setTimeout(()=>{this.hoverVisible=!1,c.style.display="none"},220)};e.addEventListener("mouseenter",r),e.addEventListener("mouseleave",l),c.addEventListener("mouseenter",r),c.addEventListener("mouseleave",l),i.append(o,n,e,c),this.wrapEl=i,this.canvas=n,this.ctx=n.getContext("2d"),this.hitEl=e,this.badgeEl=o,this.tooltipEl=c}if(this.wrapEl.parentNode!==t){if(getComputedStyle(t).position==="static")t.style.position="relative";t.appendChild(this.wrapEl),this.hostEl=t,this.triggerArrival(performance.now(),s)}let a=s?.position||"right";return this.wrapEl.dataset.position=a,!0}unmount(){if(this.wrapEl&&this.wrapEl.parentNode)this.wrapEl.parentNode.removeChild(this.wrapEl);this.hostEl=null}renderTooltip(t,s){if(!this.tooltipEl||!this.hoverVisible||!t)return;let a=t.tokens||{},i=D(a.inputTokens),n=D(a.outputTokens),e=D(a.usedTokens),o=D(a.maxTokens),c=i&&n?`↓ ${i} in · ↑ ${n} out`:e&&o?`${e} / ${o} ctx`:e?`${e} tokens`:"No token data yet",r=Array.isArray(t.activeSubagents)?t.activeSubagents:[],l=Boolean(s?.hyperspace?.previewMode);this.tooltipEl.textContent="";let u=document.createElement("div");u.className="t3bc-hc-head";let g=document.createElement("strong");g.textContent=t.working?t.toolLabel||"Working":"Busy Clawd";let m=document.createElement("span");m.className="t3bc-hc-tag",m.textContent=t.scene||"idle",u.append(g,m);let h=document.createElement("div");if(h.className="t3bc-hc-meta",h.textContent=`${c} · ${r.length} active subagent${r.length===1?"":"s"}`,this.tooltipEl.append(u,h),r.length>0){let w=document.createElement("div");w.className="t3bc-hc-subs";for(let C of r.slice(0,5)){let S=document.createElement("div");S.className="t3bc-hc-sub";let E=document.createElement("span");E.className=`t3bc-hc-dot is-${C.status||"running"}`;let O=document.createElement("span");O.textContent=C.title||C.id,S.append(E,O),w.appendChild(S)}if(r.length>5){let C=document.createElement("div");C.className="t3bc-hc-more",C.textContent=`+${r.length-5} more running`,w.appendChild(C)}this.tooltipEl.appendChild(w)}let p=document.createElement("div");p.className="t3bc-hc-actions";let f=document.createElement("button");f.type="button",f.className="t3bc-hc-btn",f.textContent="Pet",f.addEventListener("click",(w)=>{w.stopPropagation(),this.hitEl?.click()});let b=document.createElement("button");b.type="button",b.className=`t3bc-hc-btn${l?" is-on":""}`,b.textContent=l?"Hyperspace: On":"Preview Hyperspace",b.addEventListener("click",(w)=>{w.stopPropagation(),this.onToggleHyperspacePreview?.()});let x=document.createElement("button");x.type="button",x.className="t3bc-hc-btn is-primary",x.textContent="Settings",x.addEventListener("click",(w)=>{w.stopPropagation(),this.hoverVisible=!1,this.tooltipEl.style.display="none",this.onOpenSettings?.()}),p.append(f,b,x),this.tooltipEl.appendChild(p)}resolveOutfit(t,s){let a={...t?.him||{}},i=Array.isArray(t?.minis)?[0,1,2,3,4].map((n)=>({...t.minis[n]||{}})):[{},{},{},{},{}];return s.everyoneFrom?s.everyoneFrom({him:a,minis:i}):{him:a,minis:i}}update({composerAnchor:t,config:s,state:a,nowMs:i,reducedMotion:n}){this.latestConfig=s,this.latestState=a;let e=this.getEngine();if(!e||!t||s?.effects?.enabled===!1){this.unmount();return}if(!this.ensureMounted(t,s))return;if(a.threadId&&this.lastThreadId&&a.threadId!==this.lastThreadId)this.triggerArrival(i,s);if(a.threadId)this.lastThreadId=a.threadId;let o=s.effects||{},c=Boolean(a.working),r=Math.max(0,Number(a.activeSubagentCount)||0);if(c&&!this.wasWorking)this.workBeganAt=i,this.activeIdle=null,this.arrival=null;else if(!c&&this.wasWorking){let y=i-this.workBeganAt;if(o.celebrations!==!1&&y>1200){this.celebrateUntil=i+3400,this.celebrateCheer=Math.floor(Math.random()*(e.CHEER?.turns?.length||1));let v=this.canvas?this.canvas.width:128;if(this.spawnParticles("confetti",v-44,34,24),this.sound)this.sound.play("done",s)}}this.wasWorking=c;let l=s.showMinis===!1?0:Math.max(1,Math.min(4,Number(s.maxMinis)||4)),u=s.overflowMode||"swarm",g=u==="badge"?Math.min(1,l):l,m=Math.min(g,r),h=r>g&&g>0;if(r>this.lastSubCount&&r>0){if(o.paperPlanes!==!1&&m>0)this.launchPaperPlane(i,m,s.computer);if(this.sound)this.sound.play("spawn",s)}if(this.lastSubCount=r,o.paperPlanes!==!1&&m>0&&(c||a.hyperspaceActive)&&i-this.lastPlaneAt>(a.hyperspaceActive?2800:5200))this.lastPlaneAt=i,this.launchPaperPlane(i,m,s.computer);let p=c||this.particles.length>0||this.planes.length>0||this.arrival!==null||i<this.celebrateUntil||i<this.petUntil,f=n?250:p?33:80;if(i-this.lastFrameAt<f)return;if(this.lastFrameAt=i,this.hoverVisible&&i-this.lastTooltipUpdate>700)this.lastTooltipUpdate=i,this.renderTooltip(a,s);let b=Math.max(50,Math.min(200,Number(s.size)||100))/100,w=Boolean(t.closest("[data-side-chat-pane]"))?0.78:1,C=e.WIDTH+m*e.HELPER_WIDTH,S=e.HEIGHT,E=2,O=Math.round(C*4/3*b*w),k=Math.round(S*4/3*b*w),M=26,R=C*E,I=(S+M)*E;if(this.canvas.width!==R||this.canvas.height!==I)this.canvas.width=R,this.canvas.height=I;let B=Math.round(k*((S+M)/S));this.canvas.style.width=`${O}px`,this.canvas.style.height=`${B}px`;let U=Math.round(e.WIDTH*4/3*b*w);if(this.hitEl.style.width=`${U}px`,this.hitEl.style.height=`${k}px`,this.hitEl.style.pointerEvents=o.interactive===!1?"none":"auto",h){let y=r-g;this.badgeEl.textContent=u==="badge"?`×${r}`:`+${y} (${r})`,this.badgeEl.style.display="inline-flex"}else this.badgeEl.style.display="none";let X=o.intensityScaling!==!1?1+(a.activityIntensity||0)*0.45:1,V=(i-this.startedAt)/100*X,N=Math.floor(V),G=Number.isInteger(Number(s.computer))?Math.max(0,Math.min(e.COMPUTERS-1,Number(s.computer))):0,j=this.resolveOutfit(s,e),z=[],Q=[],W=100;for(let y=0;y<m;y++){let v=this.helperReads.get(y),T;if(v){let A=(i-v.startMs)/100,_=e.READS?.[v.how]??13;if(A<_)T={how:v.how,age:A,t:A};else this.helperReads.delete(y)}if(z.push({id:y+1,look:y,wears:j.minis[y]||{},age:40+N+y*7,place:y,isBlinking:(N+y*19)%74===0,...T?{reads:T}:{}}),h&&u!=="badge"){let A=y<2?[0,1]:[y%2];for(let _ of A)Q.push({id:W++,of:y+1,age:20+N+W*5,seat:_,isBlinking:(N+W*11)%63===0})}}let J=[];for(let y of this.planes){let v=(i-y.startMs)/100,T=e.landsAt?e.landsAt(y):4+y.flies;if(v>=T){if(y.place<m&&!this.helperReads.has(y.place))this.helperReads.set(y.place,{how:"page",startMs:i})}else J.push({...y,t:v})}this.planes=this.planes.filter((y)=>{let v=(i-y.startMs)/100,T=e.landsAt?e.landsAt(y):4+y.flies;return v<T});let P=a.scene||"idle",K=i<this.celebrateUntil||i<this.petUntil,st=h&&u==="swarm"&&e.swarmOf?e.swarmOf(0,r,N):void 0,ct={helpers:z,tiny:Q,room:m,most:e.MOST_HELPERS,...st?{swarm:st}:{}},H={outfit:j.him,...J.length>0?{planes:J}:{}},F=P,q,Y,dt=N%62===0;if(this.arrival&&!c&&!K){let y=e.ARRIVALS[this.arrival.which],v=(i-this.arrival.startMs)/33.3;if(y&&v<y.lasts)F="idle",H.arriving={which:this.arrival.which,t:v};else this.arrival=null}else if(K&&!c)F="done",H.cheer=this.celebrateCheer;else if(P==="think"){if(!this.thinkStartMs)this.thinkStartMs=i,this.nextSillyAt=i+4500+Math.random()*4000;if(o.idleLife!==!1&&e.SILLIES?.length){if(!this.activeSilly&&i>=this.nextSillyAt)this.activeSilly={which:Math.floor(Math.random()*e.SILLIES.length),startMs:i};if(this.activeSilly){let y=e.SILLIES[this.activeSilly.which],v=(i-this.activeSilly.startMs)/100;if(y&&v<y.lasts)H.silly={which:this.activeSilly.which,t:v,into:1};else this.activeSilly=null,this.nextSillyAt=i+6000+Math.random()*5000}}q={act:"code",t:18},H.aloft=1}else if(this.thinkStartMs=null,this.activeSilly=null,P==="idle"){let y=s.idle&&s.idle!=="default"?s.idle:null;if(y==="none"||y==="stand")Y=void 0;else if(y){let v=e.IDLES.findIndex((T)=>T.id===y);if(v>=0){let T=e.IDLES[v];Y={which:v,t:Math.floor(V)%T.lasts,into:1,free:0}}}else if(o.idleLife!==!1&&e.IDLES?.length){if(!this.activeIdle&&i>=this.nextIdleAt)this.activeIdle={which:Math.floor(Math.random()*e.IDLES.length),startMs:i};if(this.activeIdle){let v=e.IDLES[this.activeIdle.which],T=(i-this.activeIdle.startMs)/100;if(v&&T<v.lasts)Y={which:this.activeIdle.which,t:T,into:1,free:0};else this.activeIdle=null,this.nextIdleAt=i+3200+Math.random()*4800}}}else if(P==="swarm")F="team",q={act:"team",t:N};else if(P==="plan")F="think",q={act:"plan",t:N},H.aloft=0;else if(P==="shielded")q={act:"shield",t:N,before:{act:"command",t:16}};else if(P==="compact")H.press={n:1,p:N%e.ROUND,up:1,sat:1};else if(P==="sleep")H.cap=1,H.aloft=1;else if(P==="mouse")q={act:"mouse",t:N,way:0},H.mouse=0;else if(["command","code","read","web","reply","team","stuck"].includes(P))q={act:P,t:N};if(o.intensityScaling!==!1&&c&&["command","code","reply","team","swarm"].includes(P)&&i-this.lastSparkAt>Math.max(180,750-(a.activityIntensity||0.3)*520))this.lastSparkAt=i,this.spawnParticles("spark",R-34,I-22,2+Math.round((a.activityIntensity||0)*3));let ht=e.frame(F,K?Math.floor((i-(this.celebrateUntil>i?this.celebrateUntil-3400:this.petUntil-1800))/95)%16:N,G,q,ct,0,Y,dt,H),L=this.ctx;L.clearRect(0,0,R,I);let nt=s.fx||"none",pt=M*E,ut=nt==="hacked"&&N%47===0;for(let[y,v,T,A,_]of ht){let mt=e.remapSpriteColor?e.remapSpriteColor(_,nt):_,ot=Math.round(y*E),ft=Math.round(v*E)+pt;if(ut&&v>=14&&v<=24)ot+=4;L.fillStyle=mt,L.fillRect(ot,ft,Math.max(1,Math.round(T*E)),Math.max(1,Math.round(A*E)))}if(this.particles.length>0){let y=[];for(let v of this.particles){if(v.life++,v.x+=v.vx,v.y+=v.vy,v.vy+=v.kind==="pet"?-0.025:0.085,v.life>=v.maxLife)continue;y.push(v);let T=Math.max(0,1-v.life/v.maxLife);if(L.globalAlpha=T,L.fillStyle=v.color,v.kind==="pet"){let A=Math.round(v.x),_=Math.round(v.y);L.fillRect(A-3,_-2,2,2),L.fillRect(A+1,_-2,2,2),L.fillRect(A-4,_,8,2),L.fillRect(A-2,_+2,4,2),L.fillRect(A-1,_+4,2,1)}else L.fillRect(Math.round(v.x),Math.round(v.y),v.size,v.size)}L.globalAlpha=1,this.particles=y}}}var vt=[{id:"sim-arch",title:"Architect",status:"running",model:"opus",progress:"Designing state graph"},{id:"sim-code",title:"Code Writer",status:"running",model:"sonnet",progress:"Patching renderer"},{id:"sim-test",title:"Test Runner",status:"running",model:"codex",progress:"Verifying Chromium DOM"},{id:"sim-sec",title:"Sec Auditor",status:"waiting",model:"gemini",progress:"Scanning diffs"},{id:"sim-ui",title:"FX Painter",status:"running",model:"neon",progress:"Tuning warp shaders"}];function rt(t,s=18){let a=String(t||"Agent").replace(/\s+/g," ").trim();return a.length>s?a.slice(0,s-1)+"…":a}class at{constructor(){this.pane=null,this.composerAnchor=null,this.bgCanvas=null,this.bgCtx=null,this.stars=[],this.rainCanvas=null,this.rainCtx=null,this.rainDrops=[],this.lastRainTick=0,this.panelEl=null,this.panelStyle=null,this.panelCollapsed=!1,this.stageCanvas=null,this.stageCtx=null,this.railArcCanvas=null,this.railArcCtx=null,this.railNodesEl=null,this.railHeaderEl=null,this.stageStars=[],this.pulses=[],this.seenInteractionIds=new Set,this.lastSynthPulseAt=0,this.lastRenderKey=""}initStars(t=130){let s=[];for(let a=0;a<t;a++)s.push({x:(Math.random()-0.5)*2,y:(Math.random()-0.5)*2,z:Math.random(),hue:Math.random()<0.72?275+Math.random()*30:Math.random()<0.5?310+Math.random()*20:195+Math.random()*20,size:0.8+Math.random()*1.6});return s}ensureBgCanvas(t){if(!t)return null;if(!this.bgCanvas){let s=document.createElement("canvas");s.className="t3bc-hyperspace-bg",s.setAttribute("aria-hidden","true"),this.bgCanvas=s,this.bgCtx=s.getContext("2d"),this.stars=this.initStars(140)}if(this.bgCanvas.parentNode!==t){if(getComputedStyle(t).position==="static")t.style.position="relative";t.prepend(this.bgCanvas)}return this.bgCanvas}removeBgCanvas(){if(this.bgCanvas&&this.bgCanvas.parentNode)this.bgCanvas.parentNode.removeChild(this.bgCanvas)}ensureRainCanvas(t){if(!t)return null;if(!this.rainCanvas){let s=document.createElement("canvas");s.className="t3bc-matrix-rain-bg",s.setAttribute("aria-hidden","true"),this.rainCanvas=s,this.rainCtx=s.getContext("2d")}if(this.rainCanvas.parentNode!==t){if(getComputedStyle(t).position==="static")t.style.position="relative";t.prepend(this.rainCanvas)}return this.rainCanvas}removeRainCanvas(){if(this.rainCanvas&&this.rainCanvas.parentNode)this.rainCanvas.parentNode.removeChild(this.rainCanvas)}removePanel(){if(this.panelEl&&this.panelEl.parentNode)this.panelEl.parentNode.removeChild(this.panelEl);this.panelEl=null,this.panelStyle=null,this.stageCanvas=null,this.stageCtx=null,this.railArcCanvas=null,this.railArcCtx=null,this.railNodesEl=null,this.railHeaderEl=null,this.lastRenderKey=""}ensurePanel(t,s){if(!t||s==="off")return this.removePanel(),null;if(this.panelEl&&this.panelStyle===s&&this.panelEl.parentNode===t)return this.panelEl;this.removePanel();let a=document.createElement("div");if(a.className=`t3bc-hyper-panel t3bc-hyper-${s}`,a.setAttribute("data-t3bc-hyperspace",s),s==="backdrop-rail"){let i=document.createElement("canvas");i.className="t3bc-hyper-arc-canvas";let n=document.createElement("div");n.className="t3bc-hyper-rail-inner";let e=document.createElement("div");e.className="t3bc-hyper-rail-head";let o=document.createElement("span");o.className="t3bc-hyper-badge",o.textContent="ULTRACODE";let c=document.createElement("button");c.type="button",c.className="t3bc-hyper-collapse",c.title="Collapse / expand hyperspace rail",c.textContent=this.panelCollapsed?"+":"−",c.addEventListener("click",(l)=>{l.stopPropagation(),this.panelCollapsed=!this.panelCollapsed,c.textContent=this.panelCollapsed?"+":"−",a.dataset.collapsed=this.panelCollapsed?"1":"0"}),e.append(o,c);let r=document.createElement("div");r.className="t3bc-hyper-rail-nodes",n.append(e,r),a.append(i,n),a.dataset.collapsed=this.panelCollapsed?"1":"0",this.railArcCanvas=i,this.railArcCtx=i.getContext("2d"),this.railNodesEl=r,this.railHeaderEl=o}else if(s==="stage"){let i=document.createElement("canvas");i.className="t3bc-hyper-stage-canvas";let n=document.createElement("div");n.className="t3bc-hyper-stage-top";let e=document.createElement("span");e.className="t3bc-hyper-badge",e.textContent="ULTRACODE HYPERSPACE";let o=document.createElement("button");o.type="button",o.className="t3bc-hyper-collapse",o.textContent=this.panelCollapsed?"Expand":"Hide",o.addEventListener("click",(c)=>{c.stopPropagation(),this.panelCollapsed=!this.panelCollapsed,o.textContent=this.panelCollapsed?"Expand":"Hide",a.dataset.collapsed=this.panelCollapsed?"1":"0"}),n.append(e,o),a.append(i,n),a.dataset.collapsed=this.panelCollapsed?"1":"0",this.stageCanvas=i,this.stageCtx=i.getContext("2d"),this.railHeaderEl=e,this.stageStars=this.initStars(95)}else if(s==="ribbon"){let i=document.createElement("canvas");i.className="t3bc-hyper-ribbon-canvas",a.append(i),this.stageCanvas=i,this.stageCtx=i.getContext("2d"),this.stageStars=this.initStars(55)}return t.prepend(a),this.panelEl=a,this.panelStyle=s,a}buildAgentNodes(t,s){let a=[];if(a.push({id:"coordinator",title:"Clawd Lead",status:t.working||s?"running":"idle",isLead:!0}),Array.isArray(t.workflows)&&t.workflows.length>0){for(let n of t.workflows)for(let e of n.steps||[])if(e.status==="running"||e.status==="waiting"||e.status==="pending")a.push({id:e.threadId||e.name,title:rt(e.name,16),status:e.status,detail:e.said||e.detail||n.title})}let i=new Set(a.map((n)=>n.id));for(let n of t.activeSubagents||[]){if(i.has(n.id))continue;i.add(n.id),a.push({id:n.id,title:rt(n.title,16),status:n.status||"running",model:n.model,detail:n.progress})}if(a.length===1&&(s||t.ultracodeDomActive))for(let n of vt)a.push({...n});return a.slice(0,10)}ingestInteractions(t,s,a,i){let n=new Map;t.forEach((o,c)=>n.set(o.id,c));for(let o of s.interactions||[]){if(this.seenInteractionIds.has(o.id))continue;if(this.seenInteractionIds.add(o.id),this.seenInteractionIds.size>200){let l=this.seenInteractionIds.values().next().value;this.seenInteractionIds.delete(l)}let c=n.has(o.from)?n.get(o.from):0,r=n.has(o.to)?n.get(o.to):t.length>1?1+this.pulses.length%(t.length-1):0;if(c!==r)this.pulses.push({fromIdx:c,toIdx:r,startMs:a,durMs:1100+Math.random()*500,color:o.kind==="mail"||o.kind==="message"?"#38bdf8":o.kind==="waiting"?"#f472b6":"#c084fc",label:o.label||""})}let e=Math.max(420,1300-(s.activityIntensity||0.4)*700);if(i&&t.length>1&&a-this.lastSynthPulseAt>e){this.lastSynthPulseAt=a;let o=Math.random()<0.38,c=1+Math.floor(Math.random()*(t.length-1)),r=t.length>2&&Math.random()<0.25,l=o?c:0,u=o?0:c;if(r)l=c,u=1+c%(t.length-1);this.pulses.push({fromIdx:l,toIdx:u,startMs:a,durMs:950+Math.random()*450,color:r?"#38bdf8":o?"#f0abfc":"#a855f7"})}this.pulses=this.pulses.filter((o)=>a-o.startMs<o.durMs)}renderStarfield(t,s,a,i,n,e,o,c=!1){t.clearRect(0,0,s,a);let r=s*0.5,l=c?a*0.85:a*0.46,u=t.createRadialGradient(r,l,4,r,l,Math.max(s,a)*0.72);u.addColorStop(0,`rgba(168, 85, 247, ${(0.22*e).toFixed(3)})`),u.addColorStop(0.42,`rgba(109, 40, 217, ${(0.14*e).toFixed(3)})`),u.addColorStop(0.75,`rgba(59, 7, 100, ${(0.08*e).toFixed(3)})`),u.addColorStop(1,"rgba(10, 4, 24, 0)"),t.fillStyle=u,t.fillRect(0,0,s,a);let g=0.5+0.5*Math.sin(o*0.0014),m=t.createRadialGradient(r+Math.cos(o*0.0005)*s*0.16,l+Math.sin(o*0.0007)*a*0.12,0,r,l,Math.max(s,a)*0.45);m.addColorStop(0,`rgba(232, 121, 249, ${(0.09*e*(0.7+g*0.4)).toFixed(3)})`),m.addColorStop(1,"rgba(124, 58, 237, 0)"),t.fillStyle=m,t.fillRect(0,0,s,a);let h=0.0095*n;t.lineCap="round";for(let p of i){let f=p.z;if(p.z-=h,p.z<=0.02){p.x=(Math.random()-0.5)*2,p.y=(Math.random()-0.5)*2,p.z=1;continue}let b=r+p.x/p.z*(s*0.44),x=l+p.y/p.z*(a*0.44),w=r+p.x/Math.min(1,f+h*1.8)*(s*0.44),C=l+p.y/Math.min(1,f+h*1.8)*(a*0.44);if(b<-40||b>s+40||x<-40||x>a+40){p.z=1;continue}let S=Math.min(1,(1-p.z)*1.25)*e*0.85;t.strokeStyle=`hsla(${p.hue}, 92%, 76%, ${S.toFixed(3)})`,t.lineWidth=Math.max(0.7,(1-p.z)*p.size*1.65),t.beginPath(),t.moveTo(w,C),t.lineTo(b,x),t.stroke()}}renderRailNodesAndArcs(t,s,a,i){if(!this.railNodesEl||!this.railArcCanvas||!this.railArcCtx)return;let n=t.map((h)=>`${h.id}:${h.title}:${h.status}`).join("|"),e=Math.max(t.length-1,a.activeSubagentCount||0);if(this.railHeaderEl)this.railHeaderEl.textContent=a.workflows?.length>0?`WORKFLOW · ${e} COOKING`:`ULTRACODE · ${e} AGENT${e===1?"":"S"}`;if(n!==this.lastRenderKey){this.lastRenderKey=n,this.railNodesEl.textContent="";for(let h of t){let p=document.createElement("div");p.className=`t3bc-hyper-node${h.isLead?" is-lead":""} is-${h.status}`,p.dataset.nodeId=h.id;let f=document.createElement("span");f.className="t3bc-hyper-node-dot";let b=document.createElement("span");if(b.className="t3bc-hyper-node-label",b.textContent=h.title,p.append(f,b),h.detail)p.title=`${h.title}: ${h.detail}`;this.railNodesEl.appendChild(p)}}let o=this.panelEl.getBoundingClientRect(),c=Math.max(1,Math.round(o.width)),r=Math.max(1,Math.round(o.height)),l=Math.min(2,window.devicePixelRatio||1);if(this.railArcCanvas.width!==Math.round(c*l)||this.railArcCanvas.height!==Math.round(r*l))this.railArcCanvas.width=Math.round(c*l),this.railArcCanvas.height=Math.round(r*l);let u=this.railArcCtx;if(u.setTransform(l,0,0,l,0,0),u.clearRect(0,0,c,r),this.panelCollapsed||s.showInteractions===!1)return;let m=Array.from(this.railNodesEl.children).map((h)=>{let p=h.getBoundingClientRect();return{x:p.left-o.left+p.width*0.5,y:p.top-o.top+p.height*0.5}});for(let h of this.pulses){let p=m[h.fromIdx],f=m[h.toIdx];if(!p||!f)continue;let b=Math.min(1,(i-h.startMs)/h.durMs),x=(p.x+f.x)*0.5,w=Math.min(24,Math.max(12,Math.abs(f.x-p.x)*0.16)),C=Math.min(p.y,f.y)-w;u.strokeStyle=h.color,u.globalAlpha=Math.sin(b*Math.PI)*0.85,u.lineWidth=2,u.shadowColor=h.color,u.shadowBlur=6,u.beginPath(),u.moveTo(p.x,p.y),u.quadraticCurveTo(x,C,f.x,f.y),u.stroke();let S=1-b,E=S*S*p.x+2*S*b*x+b*b*f.x,O=S*S*p.y+2*S*b*C+b*b*f.y;u.globalAlpha=Math.min(1,Math.sin(b*Math.PI)*1.5),u.fillStyle="#ffffff",u.shadowColor=h.color,u.shadowBlur=10,u.beginPath(),u.arc(E,O,3,0,Math.PI*2),u.fill(),u.shadowBlur=0,u.globalAlpha=1}}renderStage(t,s,a,i,n){if(!this.stageCanvas||!this.stageCtx||this.panelCollapsed)return;let e=this.stageCanvas.getBoundingClientRect(),o=Math.max(1,Math.round(e.width)),c=Math.max(1,Math.round(e.height)),r=Math.min(2,window.devicePixelRatio||1);if(this.stageCanvas.width!==Math.round(o*r)||this.stageCanvas.height!==Math.round(c*r))this.stageCanvas.width=Math.round(o*r),this.stageCanvas.height=Math.round(c*r);let l=this.stageCtx;if(l.setTransform(r,0,0,r,0,0),this.renderStarfield(l,o,c,this.stageStars,i,Math.min(1,(s.opacity??0.72)+0.18),n),this.railHeaderEl){let g=Math.max(t.length-1,a.activeSubagentCount||0);this.railHeaderEl.textContent=`ULTRACODE HYPERSPACE · ${g} AGENT${g===1?"":"S"} MEGACOOKING`}let u=t.map((g,m)=>{if(m===0)return{x:Math.min(92,o*0.14),y:c*0.58};let h=Math.max(1,t.length-1),p=h===1?0.5:(m-1)/(h-1),f=o*0.28+p*(o*0.64),b=Math.sin(n*0.003+m*1.4)*5,x=c*(m%2===1?0.44:0.72)+b;return{x:f,y:x}});if(s.showInteractions!==!1){let g=u[0];l.strokeStyle="rgba(192, 132, 252, 0.22)",l.lineWidth=1;for(let m=1;m<u.length;m++){let h=u[m];l.beginPath(),l.moveTo(g.x,g.y),l.quadraticCurveTo((g.x+h.x)*0.5,Math.min(g.y,h.y)-14,h.x,h.y),l.stroke()}for(let m of this.pulses){let h=u[m.fromIdx],p=u[m.toIdx];if(!h||!p)continue;let f=Math.min(1,(n-m.startMs)/m.durMs),b=(h.x+p.x)*0.5,x=Math.min(h.y,p.y)-22;l.strokeStyle=m.color,l.globalAlpha=Math.sin(f*Math.PI)*0.75,l.lineWidth=2,l.beginPath(),l.moveTo(h.x,h.y),l.quadraticCurveTo(b,x,p.x,p.y),l.stroke();let w=1-f,C=w*w*h.x+2*w*f*b+f*f*p.x,S=w*w*h.y+2*w*f*x+f*f*p.y;l.globalAlpha=1,l.fillStyle="#ffffff",l.shadowColor=m.color,l.shadowBlur=10,l.beginPath(),l.arc(C,S,3.2,0,Math.PI*2),l.fill(),l.shadowBlur=0}}l.font="600 10px ui-monospace, SFMono-Regular, Menlo, monospace",l.textAlign="center";for(let g=0;g<t.length;g++){let m=t[g],{x:h,y:p}=u[g],f=Math.sin(n*0.008+g*1.7)*2,b=m.isLead?"#c084fc":m.status==="waiting"?"#f472b6":"#38bdf8";l.fillStyle=b,l.globalAlpha=0.24,l.beginPath(),l.arc(h,p+f,m.isLead?16:12,0,Math.PI*2),l.fill(),l.globalAlpha=1;let x=m.isLead?16:12,w=m.isLead?10:8;l.fillStyle="#d97757",l.fillRect(Math.round(h-x/2),Math.round(p-w/2+f-2),x,w),l.fillRect(Math.round(h-x/2+1),Math.round(p+w/2+f-2),2,3),l.fillRect(Math.round(h+x/2-3),Math.round(p+w/2+f-2),2,3),l.fillStyle="#140c1f",l.fillRect(Math.round(h-x/4-1),Math.round(p-2+f),2,2),l.fillRect(Math.round(h+x/4-1),Math.round(p-2+f),2,2),l.fillStyle="rgba(15, 8, 30, 0.85)";let C=Math.min(110,l.measureText(m.title).width+10);l.fillRect(Math.round(h-C/2),Math.round(p+11),Math.round(C),14),l.fillStyle="#f3e8ff",l.fillText(m.title,h,p+21)}}renderRibbon(t,s,a){if(!this.stageCanvas||!this.stageCtx)return;let i=this.stageCanvas.getBoundingClientRect(),n=Math.max(1,Math.round(i.width)),e=Math.max(1,Math.round(i.height)),o=Math.min(2,window.devicePixelRatio||1);if(this.stageCanvas.width!==Math.round(n*o)||this.stageCanvas.height!==Math.round(e*o))this.stageCanvas.width=Math.round(n*o),this.stageCanvas.height=Math.round(e*o);let c=this.stageCtx;if(c.setTransform(o,0,0,o,0,0),this.renderStarfield(c,n,e,this.stageStars,s*1.15,Math.min(1,(t.opacity??0.72)+0.15),a,!0),t.showInteractions!==!1)for(let r=0;r<4;r++){let l=(a*0.0009+r*0.27)%1,u=n-28-r*36,g=u-44,m=(u+g)*0.5,h=1-l,p=h*h*u+2*h*l*m+l*l*g,f=h*h*(e-6)+2*h*l*6+l*l*(e-6);c.fillStyle=r%2===0?"#e879f9":"#38bdf8",c.shadowColor=c.fillStyle,c.shadowBlur=7,c.beginPath(),c.arc(p,f,2.2,0,Math.PI*2),c.fill(),c.shadowBlur=0}}renderMatrixRain(t,s,a){let i=this.ensureRainCanvas(t);if(!i||!this.rainCtx)return;if(a-this.lastRainTick<55)return;this.lastRainTick=a;let n=t.getBoundingClientRect(),e=Math.max(1,Math.round(n.width)),o=Math.max(1,Math.round(n.height)),c=this.rainCtx,r=18,l=()=>{c.fillStyle="rgba(0, 0, 0, 0.11)",c.fillRect(0,0,e,o),c.font="13px ui-monospace, SFMono-Regular, Menlo, monospace";for(let u=0;u<this.rainDrops.length;u++){let g=this.rainDrops[u],m="01アイウエオカキクケコサシスセソタチツテトナニヌネノハヒフヘホマミムメモヤユヨラリルレロワヲンABCDEF0123456789"[Math.floor(Math.random()*64)],h=u*r+3,p=g.y;if(c.fillStyle=`rgba(180, 255, 200, ${Math.min(0.95,s*1.8).toFixed(3)})`,c.fillText(m,h,p),c.fillStyle=`rgba(0, 255, 102, ${Math.min(0.85,s*1.15).toFixed(3)})`,c.fillText("01アイウエオカキクケコサシスセソタチツテトナニヌネノハヒフヘホマミムメモヤユヨラリルレロワヲンABCDEF0123456789"[Math.floor(Math.random()*64)],h,p-14),g.y+=g.speed,g.y>o+30&&Math.random()>0.94)g.y=-20,g.speed=5+Math.random()*8}};if(i.width!==e||i.height!==o){i.width=e,i.height=o;let u=Math.ceil(e/r);this.rainDrops=Array.from({length:u},()=>({y:Math.random()*o,speed:5+Math.random()*8}));for(let g=0;g<14;g++)l();return}l()}update({pane:t,composerAnchor:s,config:a,state:i,nowMs:n,reducedMotion:e}){this.pane=t,this.composerAnchor=s;let o=a?.hyperspace||{},c=a?.effects||{},r=o.style||"backdrop-rail",l=Boolean(i.hyperspaceActive)&&r!=="off"&&!e,u=c.matrixRain||"auto";if(!e&&!l&&(u==="on"||u==="auto"&&Boolean(i.isMatrixTheme))&&t)this.renderMatrixRain(t,Number(c.matrixRainOpacity??0.24),n);else this.removeRainCanvas();if(!l||!t){this.removeBgCanvas(),this.removePanel();return}let m=Number(o.warpSpeed??1),h=c.intensityScaling!==!1?1+(i.activityIntensity||0)*1.35:1,p=m*h,f=Number(o.opacity??0.72);if(r==="backdrop-rail"){let x=this.ensureBgCanvas(t);if(x&&this.bgCtx){let w=t.getBoundingClientRect(),C=Math.max(1,Math.round(w.width)),S=Math.max(1,Math.round(w.height)),E=Math.min(1.5,window.devicePixelRatio||1);if(x.width!==Math.round(C*E)||x.height!==Math.round(S*E))x.width=Math.round(C*E),x.height=Math.round(S*E);this.bgCtx.setTransform(E,0,0,E,0,0),this.renderStarfield(this.bgCtx,C,S,this.stars,p,f,n)}}else this.removeBgCanvas();this.ensurePanel(s,r);let b=this.buildAgentNodes(i,Boolean(o.previewMode));if(this.ingestInteractions(b,i,n,!0),r==="backdrop-rail")this.renderRailNodesAndArcs(b,o,i,n);else if(r==="stage")this.renderStage(b,o,i,p,n);else if(r==="ribbon")this.renderRibbon(o,p,n)}destroy(){this.removeBgCanvas(),this.removeRainCanvas(),this.removePanel()}}function d(t,s={},a=[]){let i=document.createElement(t);for(let[n,e]of Object.entries(s)){if(e===void 0||e===null)continue;if(n==="className")i.className=e;else if(n==="text")i.textContent=e;else if(n==="html")i.innerHTML=e;else if(n.startsWith("on")&&typeof e==="function")i.addEventListener(n.slice(2).toLowerCase(),e);else if(n==="checked"||n==="disabled"||n==="value")i[n]=e;else i.setAttribute(n,String(e))}for(let n of Array.isArray(a)?a:[a]){if(n===null||n===void 0||n===!1)continue;i.appendChild(typeof n==="string"?document.createTextNode(n):n)}return i}class it{constructor({bridgeUrl:t,getConfig:s,setConfig:a,getCatalog:i,getState:n,sound:e}){this.bridgeUrl=t,this.getConfig=s,this.setConfig=a,this.getCatalog=i,this.getState=n,this.sound=e,this.navBtn=null,this.panelEl=null,this.hiddenSibling=null,this.active=!1,this.subtab="wardrobe",this.wardrobeSlot="hat",this.saveTimer=null,this.toastMsg="",this.toastTimer=null,this.previewCanvas=null,this.previewRaf=null,this.pluginStatus=null}openNativeTab(){if(!location.pathname.startsWith("/settings")){let t=document.querySelector('a[href*="/settings"]')||document.querySelector('button[aria-label*="Settings" i]')||document.querySelector('button[title*="Settings" i]');if(t){t.click(),setTimeout(()=>this.activateTab(),280);return}history.pushState({},"","/settings/appearance"),window.dispatchEvent(new PopStateEvent("popstate")),setTimeout(()=>this.activateTab(),280);return}this.activateTab()}scanAndMount(){if(!location.pathname.startsWith("/settings")){if(this.active)this.deactivateTab();return}let t=document.querySelector('[data-settings-section="/settings/appearance"]');if(!t)return;let s=t.parentElement?.parentElement||t.parentElement;if(!s)return;if(!document.querySelector('[data-t3bc-settings-nav="true"]')){let a=document.createElement(t.parentElement?.tagName==="LI"?"li":"div");a.className=t.parentElement?.className||"",a.setAttribute("data-t3bc-settings-nav-item","true");let i=document.createElement("button");if(i.type="button",i.className=t.className,i.setAttribute("data-t3bc-settings-nav","true"),i.setAttribute("data-settings-section","/settings/busy-clawd"),i.innerHTML='<svg viewBox="0 0 16 16" class="size-4 shrink-0" aria-hidden="true"><rect x="2" y="4" width="12" height="8" rx="1" fill="#d97757"/><rect x="0" y="7" width="2" height="3" fill="#d97757"/><rect x="14" y="7" width="2" height="3" fill="#d97757"/><rect x="3" y="12" width="2" height="2" fill="#bf5f3e"/><rect x="6" y="12" width="2" height="2" fill="#bf5f3e"/><rect x="9" y="12" width="2" height="2" fill="#bf5f3e"/><rect x="11" y="12" width="2" height="2" fill="#bf5f3e"/><rect x="4" y="6" width="2" height="2" fill="#18181b"/><rect x="10" y="6" width="2" height="2" fill="#18181b"/></svg><span class="truncate">Busy Clawd</span>',i.addEventListener("click",(e)=>{e.preventDefault(),e.stopPropagation(),this.activateTab()}),a.appendChild(i),t.parentElement&&t.parentElement.parentNode===s)t.parentElement.insertAdjacentElement("afterend",a);else s.appendChild(a);this.navBtn=i;let n=t.closest("nav");if(n&&!n.dataset.t3bcHooked)n.dataset.t3bcHooked="1",n.addEventListener("click",(e)=>{let o=e.target instanceof Element?e.target.closest("[data-settings-section]"):null;if(o&&o.getAttribute("data-settings-section")!=="/settings/busy-clawd")this.deactivateTab()})}if(this.active&&(!this.panelEl||!this.panelEl.isConnected))this.activateTab()}findSettingsContentHost(){let t=document.querySelector('nav [data-settings-section="/settings/appearance"]')?.closest("nav");if(!t)return null;let s=t.parentElement;if(!s)return null;let a=Array.from(s.children).find((n)=>n!==t);if(!a)return null;let i=Array.from(a.children).find((n)=>n.tagName!=="HEADER");return{contentCol:a,header:a.querySelector("header"),bodyWrap:i}}activateTab(){let t=this.findSettingsContentHost();if(!t||!t.bodyWrap)return;this.active=!0;let s=document.querySelector('nav [data-settings-section="/settings/appearance"]')?.closest("nav");if(s)for(let i of s.querySelectorAll("[data-settings-section]"))if(i.getAttribute("data-settings-section")==="/settings/busy-clawd")i.setAttribute("aria-current","page"),i.setAttribute("data-active","true");else i.removeAttribute("aria-current"),i.removeAttribute("data-active");let a=t.header?.querySelector('[aria-current="page"], .truncate');if(a){if(!a.dataset.t3bcOrigText)a.dataset.t3bcOrigText=a.textContent;a.textContent="Busy Clawd"}for(let i of Array.from(t.bodyWrap.children))if(i.id!=="t3bc-native-settings-panel")i.dataset.t3bcPrevDisplay=i.style.display||"",i.style.display="none",this.hiddenSibling=i;if(!this.panelEl||!this.panelEl.isConnected)this.panelEl=document.createElement("div"),this.panelEl.id="t3bc-native-settings-panel",this.panelEl.className="t3bc-ns-root",t.bodyWrap.appendChild(this.panelEl);this.panelEl.style.display="flex",this.refreshPluginStatus(),this.renderPanel()}deactivateTab(){if(this.active=!1,this.previewRaf)cancelAnimationFrame(this.previewRaf),this.previewRaf=null;if(this.panelEl)this.panelEl.style.display="none";let t=this.findSettingsContentHost();if(t?.bodyWrap){for(let i of Array.from(t.bodyWrap.children))if(i.id!=="t3bc-native-settings-panel")i.style.display=i.dataset.t3bcPrevDisplay||""}let s=t?.header?.querySelector("[data-t3bc-orig-text]");if(s)s.textContent=s.dataset.t3bcOrigText,delete s.dataset.t3bcOrigText;let a=document.querySelector('[data-t3bc-settings-nav="true"]');if(a)a.removeAttribute("aria-current"),a.removeAttribute("data-active")}showToast(t){this.toastMsg=t;let s=this.panelEl?.querySelector(".t3bc-ns-toast");if(s)s.textContent=t,s.classList.add("is-show");if(this.toastTimer)clearTimeout(this.toastTimer);this.toastTimer=setTimeout(()=>{this.toastMsg="";let a=this.panelEl?.querySelector(".t3bc-ns-toast");if(a)a.classList.remove("is-show")},2400)}async refreshPluginStatus(){try{let t=await fetch(`${this.bridgeUrl}/api/plugin-status`);if(t.ok){if(this.pluginStatus=await t.json(),this.active&&this.subtab==="plugin")this.renderPanel()}}catch{}}commitConfig(t,{immediate:s=!1,rerender:a=!0}={}){let i=structuredClone(this.getConfig());if(t(i),this.setConfig(i),a&&this.active)this.renderPanel();let n=async()=>{try{await fetch(`${this.bridgeUrl}/api/config`,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(this.getConfig())})}catch{}};if(this.saveTimer)clearTimeout(this.saveTimer);if(s)n();else this.saveTimer=setTimeout(n,140)}async applyColorThemeAndLook(t){let a=this.getCatalog()?.crews?.find((n)=>n.id===t.crew);this.commitConfig((n)=>{n.base=t.base,n.crew=t.crew||"",n.fx=t.fx||"none",n.him=a?{...a.him}:{},n.minis=a?a.minis.map((e)=>({...e})):[{},{},{},{},{}]},{immediate:!0,rerender:!0});let i=t.id==="default"?"t3-code":t.themeId;this.showToast(`Switching T3 color theme to "${i}"...`);try{if((await fetch(`${this.bridgeUrl}/api/activate-theme`,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({themeId:i,preset:t.id})})).ok)this.showToast(`Applied "${t.name.replace(/^Busy Clawd:\s*/i,"")}" color theme + look!`);else this.showToast("Updated Clawd outfit live")}catch{this.showToast("Updated Clawd outfit live")}}startPreviewLoop(t){if(this.previewRaf)cancelAnimationFrame(this.previewRaf);this.previewCanvas=t;let s=t.getContext("2d"),a=0,i=(n)=>{if(!this.active||!t.isConnected)return;if(n-a>=65){a=n;let e=window.__T3BC_ENGINE__,o=this.getConfig();if(e&&s){let c=e.everyoneFrom({him:o.him||{},minis:o.minis||[{},{},{},{},{}]}),r=Math.floor(n/120),l=[0,1].map((h)=>({id:h+1,look:h,wears:c.minis[h]||{},age:40+r+h*7,place:h})),u=e.frame("command",r,Number(o.computer)||0,{act:"command",t:r},{helpers:l,room:2,most:e.MOST_HELPERS},0,void 0,r%40===0,{outfit:c.him}),g=e.WIDTH+2*e.HELPER_WIDTH,m=2;if(t.width!==g*2||t.height!==e.HEIGHT*2)t.width=g*2,t.height=e.HEIGHT*2;s.clearRect(0,0,t.width,t.height);for(let[h,p,f,b,x]of u)s.fillStyle=e.remapSpriteColor?e.remapSpriteColor(x,o.fx||"none"):x,s.fillRect(Math.round(h*2),Math.round(p*2),Math.max(1,Math.round(f*2)),Math.max(1,Math.round(b*2)))}}this.previewRaf=requestAnimationFrame(i)};this.previewRaf=requestAnimationFrame(i)}renderToggleRow(t,s,a,i){let n=d("input",{type:"checkbox",checked:Boolean(a),onChange:(e)=>i(e.target.checked)});return d("label",{className:"t3bc-ns-row"},[d("div",{className:"t3bc-ns-row-text"},[d("div",{className:"t3bc-ns-row-title",text:t}),s?d("div",{className:"t3bc-ns-row-desc",text:s}):null]),d("span",{className:"t3bc-ns-switch"},[n,d("span",{className:"t3bc-ns-slider"})])])}renderSegment(t,s,a){return d("div",{className:"t3bc-ns-seg"},t.map((i)=>d("button",{type:"button",className:`t3bc-ns-seg-btn${s===i.id?" is-active":""}`,text:i.label,onClick:()=>a(i.id)})))}renderWardrobeTab(t,s){let a=d("div",{className:"t3bc-ns-stack"}),i=d("canvas",{className:"t3bc-ns-preview-canvas"}),n=d("div",{className:"t3bc-ns-card t3bc-ns-preview-card"},[d("div",{className:"t3bc-ns-preview-info"},[d("div",{className:"t3bc-ns-card-title",text:"Live Plugin Renderer (100% Theme-Independent)"}),d("div",{className:"t3bc-ns-row-desc",text:"Clawd renders directly via the Busy Clawd plugin on ANY T3 Code theme without modifying or hooking into your active theme. All outfit edits apply live."}),d("div",{className:"t3bc-ns-btn-row"},[d("button",{type:"button",className:"t3bc-ns-btn",text:"Use Stock T3 Code Theme",onClick:async()=>{if((await fetch(`${this.bridgeUrl}/api/activate-theme`,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({themeId:"t3-code"})})).ok)this.showToast("Switched to stock T3 Code theme (Clawd keeps rendering via plugin!)")}}),d("button",{type:"button",className:"t3bc-ns-btn",text:"Clear Outfit",onClick:()=>this.commitConfig((r)=>{r.him={},r.crew=""},{immediate:!0})})])]),i]);a.appendChild(n),this.startPreviewLoop(i);let e=s?.presets||[];a.appendChild(d("div",{className:"t3bc-ns-card"},[d("div",{className:"t3bc-ns-card-title",text:"Optional T3 Color Themes + Matching Crew (No Theme Hacks)"}),d("div",{className:"t3bc-ns-row-desc",text:"Switch T3 Code to a pure color palette (Matrix, Blue Team, Red Team, Hacked, or Stock) and dress Clawd to match, or keep any T3 theme you already use."}),d("div",{className:"t3bc-ns-preset-grid"},e.map((r)=>d("button",{type:"button",className:`t3bc-ns-preset${t.base===r.base?" is-active":""}`,onClick:()=>this.applyColorThemeAndLook(r)},[d("span",{className:`t3bc-ns-swatch is-${r.id}`}),d("div",{},[d("div",{className:"t3bc-ns-preset-name",text:r.id==="default"?"Stock T3 Code":r.name.replace("Busy Clawd: ","")}),d("div",{className:"t3bc-ns-preset-meta",text:r.id==="matrix"?"Terracotta Clawd · Matrix Coat + Shades":`Pure color · FX: ${r.fx}`})])])))]));let o=[{id:"hat",label:`Hats (${s?.hat?.length||0})`},{id:"clothes",label:`Clothes (${s?.clothes?.length||0})`},{id:"accessory",label:`Accessories (${s?.accessory?.length||0})`},{id:"crews",label:`Crews (${s?.crews?.length||0})`}],c=d("div",{className:"t3bc-ns-chip-grid"});if(this.wardrobeSlot==="crews")for(let r of s?.crews||[])c.appendChild(d("button",{type:"button",className:`t3bc-ns-chip${t.crew===r.id?" is-active":""}`,text:r.name,onClick:()=>this.commitConfig((l)=>{l.crew=r.id,l.him={...r.him},l.minis=r.minis.map((u)=>({...u}))},{immediate:!0})}));else{let r=this.wardrobeSlot;c.appendChild(d("button",{type:"button",className:`t3bc-ns-chip${!t.him?.[r]?" is-active":""}`,text:"None",onClick:()=>this.commitConfig((l)=>{delete l.him[r],l.crew=""},{immediate:!0})}));for(let l of s?.[r]||[])c.appendChild(d("button",{type:"button",className:`t3bc-ns-chip${t.him?.[r]===l.id?" is-active":""}`,text:l.name,onClick:()=>this.commitConfig((u)=>{u.him[r]=l.id,u.crew=""},{immediate:!0})}))}return a.appendChild(d("div",{className:"t3bc-ns-card"},[d("div",{className:"t3bc-ns-card-title",text:"Wardrobe & Outfits"}),this.renderSegment(o,this.wardrobeSlot,(r)=>{this.wardrobeSlot=r,this.renderPanel()}),c])),a.appendChild(d("div",{className:"t3bc-ns-card"},[d("div",{className:"t3bc-ns-card-title",text:"Clawd Placement, Size & Desk"}),d("div",{className:"t3bc-ns-field"},[d("span",{className:"t3bc-ns-label",text:"Composer position"}),this.renderSegment([{id:"right",label:"Right"},{id:"center",label:"Center"},{id:"left",label:"Left"}],t.position||"right",(r)=>this.commitConfig((l)=>{l.position=r},{immediate:!0}))]),d("div",{className:"t3bc-ns-field"},[d("span",{className:"t3bc-ns-label",text:`Scale: ${t.size||100}%`}),d("input",{type:"range",min:"60",max:"160",step:"5",value:String(t.size||100),onInput:(r)=>this.commitConfig((l)=>{l.size=Number(r.target.value)},{rerender:!1}),onChange:(r)=>this.commitConfig((l)=>{l.size=Number(r.target.value)},{immediate:!0})})]),d("div",{className:"t3bc-ns-field"},[d("span",{className:"t3bc-ns-label",text:"Sprite color FX"}),this.renderSegment([{id:"none",label:"Natural (Terracotta)"},{id:"blue-team",label:"Blue Team"},{id:"red-team",label:"Red Team"},{id:"hacked",label:"Hacked Glitch"}],t.fx||"none",(r)=>this.commitConfig((l)=>{l.fx=r},{immediate:!0}))]),d("div",{className:"t3bc-ns-field"},[d("span",{className:"t3bc-ns-label",text:"Desk / Computer"}),this.renderSegment((s?.computers||[]).map((r)=>({id:r.id,label:r.name})),Number(t.computer)||0,(r)=>this.commitConfig((l)=>{l.computer=r},{immediate:!0}))])])),a}renderTickerTab(t,s){let a=t.ticker||{},i=d("div",{className:"t3bc-ns-stack"});i.appendChild(d("div",{className:"t3bc-ns-card"},[d("div",{className:"t3bc-ns-card-title",text:"Status Ticker & Token Counter"}),this.renderToggleRow("Enable status ticker","Shows Claude-style live status quips and token usage on all T3 Code themes.",a.enabled!==!1,(c)=>this.commitConfig((r)=>{r.ticker.enabled=c},{immediate:!0})),d("div",{className:"t3bc-ns-field"},[d("span",{className:"t3bc-ns-label",text:"Ticker placement (always outside the composer box)"}),this.renderSegment([{id:"top-left",label:"Top-Left Rim (Default)"},{id:"below-bar",label:"Below Composer (Left)"},{id:"floating-hud",label:"Floating HUD"},{id:"hidden",label:"Hidden"}],a.placement==="bottom-bar"?"below-bar":a.placement||"top-left",(c)=>this.commitConfig((r)=>{r.ticker.placement=c},{immediate:!0}))]),this.renderToggleRow("Show live tokens in / out","Displays ↓ in · ↑ out token counts (or context used / max when providers omit split counts).",a.showTokens!==!1,(c)=>this.commitConfig((r)=>{r.ticker.showTokens=c},{immediate:!0})),this.renderToggleRow("Show elapsed turn timer","Displays a live ticking duration clock while an agent turn is active.",a.showElapsed!==!1,(c)=>this.commitConfig((r)=>{r.ticker.showElapsed=c},{immediate:!0})),d("div",{className:"t3bc-ns-field"},[d("span",{className:"t3bc-ns-label",text:`Quip rotation speed: ${Number(a.rotateSec??4.5).toFixed(1)}s`}),d("input",{type:"range",min:"1.5",max:"15",step:"0.5",value:String(a.rotateSec??4.5),onChange:(c)=>this.commitConfig((r)=>{r.ticker.rotateSec=Number(c.target.value)},{immediate:!0})})])]));let n=d("input",{type:"text",className:"t3bc-ns-input",placeholder:'Add a custom quip (e.g. "Megacooking...", "Pwn-compiling...")'}),e=()=>{let c=n.value.trim();if(!c)return;n.value="",this.commitConfig((r)=>{if(!r.ticker.customQuips.includes(c))r.ticker.customQuips.unshift(c)},{immediate:!0})};n.addEventListener("keydown",(c)=>{if(c.key==="Enter")c.preventDefault(),e()});let o=d("div",{className:"t3bc-ns-quip-list"});if((a.customQuips||[]).length===0)o.appendChild(d("span",{className:"t3bc-ns-row-desc",text:"No custom quips added yet. Using built-in defaults."}));else for(let c of a.customQuips)o.appendChild(d("span",{className:"t3bc-ns-quip-pill"},[d("span",{text:c}),d("button",{type:"button",className:"t3bc-ns-quip-del",text:"×",title:"Remove quip",onClick:()=>this.commitConfig((r)=>{r.ticker.customQuips=r.ticker.customQuips.filter((l)=>l!==c)},{immediate:!0})})]));return i.appendChild(d("div",{className:"t3bc-ns-card"},[d("div",{className:"t3bc-ns-card-title",text:"Custom Status Quips"}),d("div",{className:"t3bc-ns-input-row"},[n,d("button",{type:"button",className:"t3bc-ns-btn is-primary",text:"Add Entry",onClick:e})]),o,this.renderToggleRow("Exclude default quips",`Only cycle through your custom entries above (hides the ${s?.defaultQuips?.length||32} built-in Claude-style quips).`,Boolean(a.excludeDefaults),(c)=>this.commitConfig((r)=>{r.ticker.excludeDefaults=c},{immediate:!0}))])),i}renderHyperspaceTab(t){let s=t.hyperspace||{},a=this.getState()||{},i=d("div",{className:"t3bc-ns-stack"});return i.appendChild(d("div",{className:"t3bc-ns-card"},[d("div",{className:"t3bc-ns-card-title",text:"Purple Hyperspace Ultracode & Workflow Visuals"}),d("div",{className:"t3bc-ns-field"},[d("span",{className:"t3bc-ns-label",text:"Hyperspace look"}),this.renderSegment([{id:"backdrop-rail",label:"Backdrop + Slim Rail"},{id:"stage",label:"Expandable Stage"},{id:"ribbon",label:"Compact Ribbon"},{id:"off",label:"Off"}],s.style||"backdrop-rail",(n)=>this.commitConfig((e)=>{e.hyperspace.style=n},{immediate:!0}))]),d("div",{className:"t3bc-ns-field"},[d("span",{className:"t3bc-ns-label",text:"When Hyperspace activates"}),this.renderSegment([{id:"auto",label:"Auto (Ultracode / Workflows / 2+ Agents)"},{id:"ultracode-workflow",label:"Ultracode & Workflows Only"},{id:"always",label:"Always On"}],s.trigger||"auto",(n)=>this.commitConfig((e)=>{e.hyperspace.trigger=n},{immediate:!0}))]),this.renderToggleRow("Show live agent-to-agent interaction beams","Draws glowing neon arcs and flying data packets between collaborating agents.",s.showInteractions!==!1,(n)=>this.commitConfig((e)=>{e.hyperspace.showInteractions=n},{immediate:!0})),this.renderToggleRow("Live Megacooking Preview mode","Simulates a 5-agent Ultracode hyperspace workflow on your active chat so you can preview styles immediately.",Boolean(s.previewMode),(n)=>{if(this.commitConfig((e)=>{e.hyperspace.previewMode=n},{immediate:!0}),n&&this.sound)this.sound.play("hyperspace",this.getConfig())}),d("div",{className:"t3bc-ns-field"},[d("span",{className:"t3bc-ns-label",text:`Hyperspace glow opacity: ${Math.round((s.opacity??0.72)*100)}%`}),d("input",{type:"range",min:"0.2",max:"1",step:"0.05",value:String(s.opacity??0.72),onChange:(n)=>this.commitConfig((e)=>{e.hyperspace.opacity=Number(n.target.value)},{immediate:!0})})]),d("div",{className:"t3bc-ns-field"},[d("span",{className:"t3bc-ns-label",text:`Warp starfield speed: ${Number(s.warpSpeed??1).toFixed(1)}x`}),d("input",{type:"range",min:"0.4",max:"2.5",step:"0.1",value:String(s.warpSpeed??1),onChange:(n)=>this.commitConfig((e)=>{e.hyperspace.warpSpeed=Number(n.target.value)},{immediate:!0})})])])),i.appendChild(d("div",{className:"t3bc-ns-card"},[d("div",{className:"t3bc-ns-card-title",text:`Subagent Squad & Overflow (${a.totalActiveSubagents||0} active now)`}),this.renderToggleRow("Show helper mini Clawds","Spawn animated helper minis next to Clawd for active subagents.",t.showMinis!==!1,(n)=>this.commitConfig((e)=>{e.showMinis=n},{immediate:!0})),d("div",{className:"t3bc-ns-field"},[d("span",{className:"t3bc-ns-label",text:"Max visible minis before overflow"}),this.renderSegment([1,2,3,4].map((n)=>({id:n,label:`${n} mini${n>1?"s":""}`})),Number(t.maxMinis)||4,(n)=>this.commitConfig((e)=>{e.maxMinis=n},{immediate:!0}))]),d("div",{className:"t3bc-ns-field"},[d("span",{className:"t3bc-ns-label",text:"Overflow strategy (> max minis)"}),this.renderSegment([{id:"swarm",label:"Swarm + Tiny Riders + Badge"},{id:"compact",label:"Compact Minis + Badge"},{id:"badge",label:"Single Mini + ×N Pill"}],t.overflowMode||"swarm",(n)=>this.commitConfig((e)=>{e.overflowMode=n},{immediate:!0}))])])),i}renderEffectsTab(t,s){let a=t.effects||{},i=d("div",{className:"t3bc-ns-stack"});i.appendChild(d("div",{className:"t3bc-ns-card"},[d("div",{className:"t3bc-ns-card-title",text:"Universal Animations & Interactive FX (All Themes)"}),this.renderToggleRow("Enable live Busy Clawd overlay on ALL themes","Renders the interactive high-FPS Clawd canvas on Stock T3 Code, Ocean, Iris, Matrix, and custom themes.",a.enabled!==!1,(e)=>this.commitConfig((o)=>{o.effects.enabled=e},{immediate:!0})),this.renderToggleRow("Flying paper planes & data packets","Clawd throws pixel-art paper planes that land on helper minis laptops when delegating or messaging.",a.paperPlanes!==!1,(e)=>this.commitConfig((o)=>{o.effects.paperPlanes=e},{immediate:!0})),this.renderToggleRow("Full idle life, silly thinking & arrival portals","Rotates all 27 upstream idle antics, 6 silly thinking animations, and 9 arrival entrances.",a.idleLife!==!1,(e)=>this.commitConfig((o)=>{o.effects.idleLife=e},{immediate:!0})),this.renderToggleRow("Interactive clickable Clawd & hover status card","Click Clawd to pet for pixel heart/cheer reactions; hover to inspect live tokens and active subagents.",a.interactive!==!1,(e)=>this.commitConfig((o)=>{o.effects.interactive=e},{immediate:!0})),this.renderToggleRow("Turn-complete pixel confetti & fireworks","Celebrates finished runs and workflows with confetti bursts and Clawd cheer animations.",a.celebrations!==!1,(e)=>this.commitConfig((o)=>{o.effects.celebrations=e},{immediate:!0})),this.renderToggleRow("Live intensity scaling & typing sparks","Typing sparks, animation cadence, and hyperspace warp speed scale with active tools and subagents.",a.intensityScaling!==!1,(e)=>this.commitConfig((o)=>{o.effects.intensityScaling=e},{immediate:!0}))])),i.appendChild(d("div",{className:"t3bc-ns-card"},[d("div",{className:"t3bc-ns-card-title",text:"Matrix Digital-Rain Backdrop"}),d("div",{className:"t3bc-ns-field"},[d("span",{className:"t3bc-ns-label",text:"Digital rain mode"}),this.renderSegment([{id:"auto",label:"Auto (Matrix Theme)"},{id:"on",label:"Always On (All Themes)"},{id:"off",label:"Off"}],a.matrixRain||"auto",(e)=>this.commitConfig((o)=>{o.effects.matrixRain=e},{immediate:!0}))]),d("div",{className:"t3bc-ns-field"},[d("span",{className:"t3bc-ns-label",text:`Digital rain opacity: ${Math.round((a.matrixRainOpacity??0.24)*100)}%`}),d("input",{type:"range",min:"0.06",max:"0.6",step:"0.02",value:String(a.matrixRainOpacity??0.24),onChange:(e)=>this.commitConfig((o)=>{o.effects.matrixRainOpacity=Number(e.target.value)},{immediate:!0})})])])),i.appendChild(d("div",{className:"t3bc-ns-card"},[d("div",{className:"t3bc-ns-card-title",text:"Optional Retro Sound Cues"}),this.renderToggleRow("Enable soft chiptune sound cues","Off by default. Plays gentle Web Audio retro blips on turn completion, subagent spawns, and petting.",Boolean(a.sound),(e)=>this.commitConfig((o)=>{o.effects.sound=e},{immediate:!0})),d("div",{className:"t3bc-ns-field"},[d("span",{className:"t3bc-ns-label",text:`Volume: ${Math.round((a.soundVolume??0.25)*100)}%`}),d("input",{type:"range",min:"0.05",max:"1",step:"0.05",value:String(a.soundVolume??0.25),onChange:(e)=>this.commitConfig((o)=>{o.effects.soundVolume=Number(e.target.value)},{immediate:!0})})]),d("div",{className:"t3bc-ns-btn-row"},[d("button",{type:"button",className:"t3bc-ns-btn",text:"Test Turn-Done Chime",onClick:()=>this.sound?.playForced("done",Number(a.soundVolume??0.25))}),d("button",{type:"button",className:"t3bc-ns-btn",text:"Test Spawn Blip",onClick:()=>this.sound?.playForced("spawn",Number(a.soundVolume??0.25))})])]));let n=d("select",{className:"t3bc-ns-select",onChange:(e)=>this.commitConfig((o)=>{o.idle=e.target.value},{immediate:!0})},[d("option",{value:"default",text:"Auto-rotate all 27 idles (Recommended)"}),d("option",{value:"stand",text:"Stand still & blink only"}),...(s?.idles||[]).map((e)=>d("option",{value:e.id,text:`Pin: ${e.name}`}))]);return n.value=t.idle||"default",i.appendChild(d("div",{className:"t3bc-ns-card"},[d("div",{className:"t3bc-ns-card-title",text:"Idle Antic Behavior"}),n])),i}renderPluginTab(){let t=this.pluginStatus,s=d("div",{className:"t3bc-ns-stack"});return s.appendChild(d("div",{className:"t3bc-ns-card"},[d("div",{className:"t3bc-ns-card-title",text:"Update-Proof Electron Startup Plugin"}),d("div",{className:"t3bc-ns-row-desc",text:"Loaded via a user-level NODE_OPTIONS launcher shim. Never modifies app.asar or system packages, scrubs NODE_OPTIONS before T3 Code spawns child shells, and survives every T3 Code update."}),d("div",{className:"t3bc-ns-kv"},[d("div",{text:`Hook status: ${t?t.installed?"Installed & Active":"Not Installed (running via bridge/launch)":"Checking..."}`}),d("div",{text:`Local bridge: ${this.bridgeUrl}`}),t?.paths?.wrapperBin?d("div",{text:`Wrapper: ${t.paths.wrapperBin}`}):null,t?.paths?.desktopOverride?d("div",{text:`Desktop entry: ${t.paths.desktopOverride}`}):null]),d("div",{className:"t3bc-ns-btn-row"},[d("button",{type:"button",className:"t3bc-ns-btn is-primary",text:t?.installed?"Reinstall Startup Hook":"Install Startup Hook",onClick:async()=>{if((await fetch(`${this.bridgeUrl}/api/plugin-hook`,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({action:"install"})})).ok)this.showToast("Update-proof startup hook installed!"),this.refreshPluginStatus()}}),d("button",{type:"button",className:"t3bc-ns-btn is-danger",text:"Uninstall Hook",onClick:async()=>{if((await fetch(`${this.bridgeUrl}/api/plugin-hook`,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({action:"uninstall"})})).ok)this.showToast("Startup hook removed."),this.refreshPluginStatus()}})])])),s}renderPanel(){if(!this.panelEl||!this.active)return;if(this.previewRaf)cancelAnimationFrame(this.previewRaf),this.previewRaf=null;let t=this.getConfig(),s=this.getCatalog(),a=[{id:"wardrobe",label:"Wardrobe & Themes"},{id:"ticker",label:"Ticker & Quips"},{id:"hyperspace",label:"Hyperspace & Subagents"},{id:"effects",label:"Animations & FX"},{id:"plugin",label:"Plugin Status"}];this.panelEl.textContent="";let i=d("div",{className:"t3bc-ns-top"},[d("div",{className:"t3bc-ns-tabs"},a.map((o)=>d("button",{type:"button",className:`t3bc-ns-tab${this.subtab===o.id?" is-active":""}`,text:o.label,onClick:()=>{this.subtab=o.id,this.renderPanel()}}))),d("div",{className:`t3bc-ns-toast${this.toastMsg?" is-show":""}`,text:this.toastMsg})]),n;if(this.subtab==="wardrobe")n=this.renderWardrobeTab(t,s);else if(this.subtab==="ticker")n=this.renderTickerTab(t,s);else if(this.subtab==="hyperspace")n=this.renderHyperspaceTab(t);else if(this.subtab==="effects")n=this.renderEffectsTab(t,s);else n=this.renderPluginTab();let e=d("div",{className:"t3bc-ns-scroll"},[d("div",{className:"t3bc-ns-inner"},[n])]);this.panelEl.append(i,e)}}var yt=`
/* Universal Busy Clawd Plugin Styles (100% theme-independent; works on ANY T3 Code theme) */
[data-slot="composer-host"],
[data-slot="composer-host"] > div:has([data-chat-composer-form]),
[data-chat-composer-form="true"] {
  overflow: visible !important;
}
[data-slot="composer-host"] > div:has([data-chat-composer-form]) {
  position: relative !important;
}

.t3bc-live-stage {
  position: absolute;
  bottom: 100%;
  right: 14px;
  left: auto;
  display: flex;
  align-items: flex-end;
  pointer-events: none;
  z-index: 32;
}
.t3bc-live-stage[data-position="left"] {
  left: 14px;
  right: auto;
}
.t3bc-live-stage[data-position="center"] {
  left: 50%;
  right: auto;
  transform: translateX(-50%);
}
.t3bc-live-canvas {
  display: block;
  image-rendering: pixelated;
  image-rendering: crisp-edges;
  pointer-events: none;
}
.t3bc-clawd-hit {
  position: absolute;
  right: 0;
  bottom: 0;
  background: transparent;
  border: 0;
  padding: 0;
  margin: 0;
  cursor: pointer;
  pointer-events: auto;
  outline: none;
}
.t3bc-overflow-badge {
  align-items: center;
  height: 20px;
  padding: 0 7px;
  margin-right: 6px;
  margin-bottom: 7px;
  border-radius: 999px;
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
  font-size: 11px;
  font-weight: 700;
  line-height: 1;
  white-space: nowrap;
  background: color-mix(in srgb, var(--card, #111114) 94%, transparent);
  color: var(--foreground, #f4f4f6);
  border: 1px solid color-mix(in srgb, var(--primary, #346bf1) 55%, var(--border, #2a2a32));
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.35);
}

/* Hover Status Card */
.t3bc-hover-card {
  position: absolute;
  right: 0;
  bottom: calc(100% + 6px);
  width: 268px;
  padding: 10px 12px;
  border-radius: 12px;
  background: color-mix(in srgb, var(--popover, var(--card, #111114)) 96%, transparent);
  color: var(--foreground, #f4f4f6);
  border: 1px solid var(--border, #27272f);
  box-shadow: 0 12px 32px rgba(0, 0, 0, 0.48);
  backdrop-filter: blur(12px);
  pointer-events: auto;
  z-index: 45;
  font-size: 12px;
}
.t3bc-hc-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  margin-bottom: 4px;
}
.t3bc-hc-tag {
  font-family: ui-monospace, monospace;
  font-size: 10px;
  padding: 1px 6px;
  border-radius: 999px;
  background: color-mix(in srgb, var(--primary, #346bf1) 20%, transparent);
  color: var(--foreground, #f4f4f6);
}
.t3bc-hc-meta {
  font-size: 11px;
  color: var(--muted-foreground, #8c8c99);
  margin-bottom: 8px;
  font-family: ui-monospace, monospace;
}
.t3bc-hc-subs {
  display: flex;
  flex-direction: column;
  gap: 4px;
  margin-bottom: 8px;
  padding-top: 6px;
  border-top: 1px solid var(--border, #24242c);
}
.t3bc-hc-sub {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 11px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.t3bc-hc-dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  flex: 0 0 6px;
  background: #38bdf8;
}
.t3bc-hc-dot.is-waiting { background: #f472b6; }
.t3bc-hc-dot.is-pending { background: #fbbf24; }
.t3bc-hc-more {
  font-size: 10px;
  color: var(--muted-foreground, #8c8c99);
}
.t3bc-hc-actions {
  display: flex;
  gap: 6px;
  flex-wrap: wrap;
}
.t3bc-hc-btn {
  border: 1px solid var(--border, #2c2c36);
  background: var(--secondary, #1a1a20);
  color: var(--foreground, #f4f4f6);
  border-radius: 7px;
  padding: 4px 8px;
  font-size: 11px;
  cursor: pointer;
}
.t3bc-hc-btn:hover { border-color: var(--primary, #346bf1); }
.t3bc-hc-btn.is-primary {
  background: var(--primary, #346bf1);
  border-color: var(--primary, #346bf1);
  color: var(--primary-foreground, #ffffff);
}
.t3bc-hc-btn.is-on {
  border-color: #a855f7;
  background: rgba(168, 85, 247, 0.24);
  color: #f3e8ff;
}

/* Status Ticker + Live Tokens */
.t3bc-ticker {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-size: 11px;
  line-height: 1.35;
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
  color: var(--muted-foreground, #90909d);
  white-space: nowrap;
  max-width: 340px;
  overflow: hidden;
  text-overflow: ellipsis;
  user-select: none;
  transition: color 180ms, border-color 180ms, background-color 180ms, opacity 180ms;
}
.t3bc-ticker[data-placement="below-bar"] {
  display: inline-flex;
  height: 24px;
  padding: 0 9px;
  margin-top: 6px;
  margin-left: 6px;
  border-radius: 999px;
  background: color-mix(in srgb, var(--card, #111114) 88%, transparent);
  border: 1px solid color-mix(in srgb, var(--border, #26262f) 85%, transparent);
}
.t3bc-ticker[data-placement="top-left"] {
  position: absolute;
  bottom: calc(100% + 6px);
  left: 14px;
  height: 24px;
  padding: 0 9px;
  border-radius: 999px;
  background: color-mix(in srgb, var(--card, #111114) 92%, transparent);
  border: 1px solid var(--border, #26262f);
  backdrop-filter: blur(8px);
  z-index: 31;
}
.t3bc-ticker[data-placement="floating-hud"] {
  position: absolute;
  left: 14px;
  bottom: 94px;
  height: 26px;
  padding: 0 10px;
  border-radius: 999px;
  background: color-mix(in srgb, var(--card, #111114) 88%, transparent);
  border: 1px solid var(--border, #282832);
  backdrop-filter: blur(10px);
  box-shadow: 0 6px 20px rgba(0, 0, 0, 0.32);
  z-index: 31;
}
.t3bc-ticker[data-working="1"] {
  color: var(--foreground, #f4f4f6);
  border-color: color-mix(in srgb, var(--primary, #346bf1) 45%, var(--border, #26262f));
}
.t3bc-ticker[data-hyperspace="1"] {
  color: #f3e8ff;
  border-color: rgba(168, 85, 247, 0.58);
  background: rgba(34, 12, 62, 0.78);
  box-shadow: 0 0 14px rgba(168, 85, 247, 0.25);
}
.t3bc-ticker-dot {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  flex: 0 0 7px;
  background: var(--muted-foreground, #6f6f7a);
}
.t3bc-ticker[data-working="1"] .t3bc-ticker-dot {
  background: var(--primary, #38bdf8);
  animation: t3bc-pulse 1.3s ease-in-out infinite;
}
.t3bc-ticker[data-hyperspace="1"] .t3bc-ticker-dot {
  background: #c084fc;
  box-shadow: 0 0 8px #c084fc;
}
.t3bc-ticker[data-scene="shielded"] .t3bc-ticker-dot { background: #fbbf24; }
.t3bc-ticker[data-scene="stuck"] .t3bc-ticker-dot { background: #fb7185; }
.t3bc-ticker-quip {
  font-weight: 600;
  overflow: hidden;
  text-overflow: ellipsis;
}
.t3bc-ticker-sep { opacity: 0.45; }
.t3bc-ticker-tokens { opacity: 0.88; font-variant-numeric: tabular-nums; }
.t3bc-ticker-time {
  opacity: 0.7;
  font-variant-numeric: tabular-nums;
  padding-left: 3px;
}
@keyframes t3bc-pulse {
  0%, 100% { transform: scale(1); opacity: 1; }
  50% { transform: scale(1.35); opacity: 0.55; }
}

/* Purple Hyperspace & Matrix Rain Canvases */
.t3bc-hyperspace-bg,
.t3bc-matrix-rain-bg {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  pointer-events: none;
  z-index: 0;
}

.t3bc-hyper-panel {
  position: relative;
  width: 100%;
  margin-bottom: 6px;
  border-radius: 12px;
  border: 1px solid rgba(168, 85, 247, 0.42);
  background: linear-gradient(90deg, rgba(20, 8, 42, 0.88), rgba(38, 12, 72, 0.82), rgba(18, 9, 38, 0.88));
  box-shadow: 0 0 22px rgba(139, 92, 246, 0.22), inset 0 0 18px rgba(192, 132, 252, 0.1);
  overflow: hidden;
  z-index: 25;
}
.t3bc-hyper-backdrop-rail {
  min-height: 42px;
}
.t3bc-hyper-backdrop-rail[data-collapsed="1"] .t3bc-hyper-rail-nodes {
  display: none;
}
.t3bc-hyper-arc-canvas {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  pointer-events: none;
  z-index: 2;
}
.t3bc-hyper-rail-inner {
  position: relative;
  z-index: 1;
  display: flex;
  align-items: center;
  gap: 7px;
  padding: 10px 10px 6px;
  flex-wrap: nowrap;
  overflow-x: auto;
  scrollbar-width: none;
}
.t3bc-hyper-rail-head {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  flex: 0 0 auto;
}
.t3bc-hyper-badge {
  font-family: ui-monospace, monospace;
  font-size: 10px;
  font-weight: 700;
  letter-spacing: 0.06em;
  color: #e9d5ff;
  background: rgba(147, 51, 234, 0.32);
  border: 1px solid rgba(192, 132, 252, 0.45);
  border-radius: 999px;
  padding: 2px 8px;
  white-space: nowrap;
}
.t3bc-hyper-collapse {
  border: 1px solid rgba(192, 132, 252, 0.35);
  background: rgba(18, 8, 36, 0.65);
  color: #e9d5ff;
  border-radius: 6px;
  padding: 1px 6px;
  font-size: 11px;
  cursor: pointer;
}
.t3bc-hyper-rail-nodes {
  display: flex;
  align-items: center;
  gap: 6px;
  flex: 1 1 auto;
}
.t3bc-hyper-node {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 3px 8px;
  border-radius: 999px;
  font-size: 11px;
  font-family: ui-monospace, monospace;
  color: #f5f3ff;
  background: rgba(24, 12, 48, 0.85);
  border: 1px solid rgba(168, 85, 247, 0.4);
  white-space: nowrap;
}
.t3bc-hyper-node.is-lead {
  border-color: rgba(217, 119, 87, 0.72);
  background: rgba(48, 18, 38, 0.9);
}
.t3bc-hyper-node-dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: #38bdf8;
  box-shadow: 0 0 6px #38bdf8;
  animation: t3bc-pulse 1.2s ease-in-out infinite;
}
.t3bc-hyper-node.is-lead .t3bc-hyper-node-dot { background: #d97757; box-shadow: 0 0 6px #d97757; }
.t3bc-hyper-node.is-waiting .t3bc-hyper-node-dot { background: #f472b6; box-shadow: 0 0 6px #f472b6; }

.t3bc-hyper-stage {
  height: 118px;
}
.t3bc-hyper-stage[data-collapsed="1"] {
  height: 32px;
}
.t3bc-hyper-stage-canvas {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  display: block;
}
.t3bc-hyper-stage-top {
  position: relative;
  z-index: 2;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 5px 10px;
}

.t3bc-hyper-ribbon {
  position: absolute;
  bottom: 100%;
  left: 0;
  right: 0;
  height: 46px;
  margin-bottom: 0;
  border-radius: 12px 12px 0 0;
  border-bottom: 0;
  pointer-events: none;
  z-index: 24;
}
.t3bc-hyper-ribbon-canvas {
  width: 100%;
  height: 100%;
  display: block;
}

/* Native Busy Clawd Settings Tab inside T3 Code */
.t3bc-ns-root {
  display: flex;
  flex-direction: column;
  flex: 1 1 auto;
  min-height: 0;
  color: var(--foreground, #f4f4f6);
  font-size: 13px;
}
.t3bc-ns-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  padding: 10px 20px;
  border-bottom: 1px solid var(--border, #22222a);
  flex-wrap: wrap;
}
.t3bc-ns-tabs {
  display: flex;
  gap: 6px;
  flex-wrap: wrap;
}
.t3bc-ns-tab {
  border: 1px solid var(--border, #262630);
  background: transparent;
  color: var(--muted-foreground, #8c8c99);
  padding: 5px 11px;
  border-radius: 8px;
  font-size: 12px;
  font-weight: 500;
  cursor: pointer;
}
.t3bc-ns-tab:hover { color: var(--foreground, #f4f4f6); background: var(--secondary, #16161c); }
.t3bc-ns-tab.is-active {
  background: var(--primary, #346bf1);
  border-color: var(--primary, #346bf1);
  color: var(--primary-foreground, #ffffff);
}
.t3bc-ns-toast {
  font-size: 11px;
  padding: 4px 10px;
  border-radius: 999px;
  background: color-mix(in srgb, var(--primary, #346bf1) 22%, var(--card, #111114));
  color: var(--foreground, #f4f4f6);
  opacity: 0;
  transition: opacity 180ms;
}
.t3bc-ns-toast.is-show { opacity: 1; }
.t3bc-ns-scroll {
  flex: 1 1 auto;
  overflow-y: auto;
  padding: 18px 22px 40px;
}
.t3bc-ns-inner {
  max-width: 820px;
  margin: 0 auto;
}
.t3bc-ns-stack {
  display: flex;
  flex-direction: column;
  gap: 14px;
}
.t3bc-ns-card {
  border: 1px solid var(--border, #24242c);
  background: var(--card, #101014);
  border-radius: 12px;
  padding: 14px 16px;
  display: flex;
  flex-direction: column;
  gap: 12px;
}
.t3bc-ns-card-title {
  font-size: 13px;
  font-weight: 600;
}
.t3bc-ns-preview-card {
  flex-direction: row;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  flex-wrap: wrap;
}
.t3bc-ns-preview-info {
  flex: 1 1 280px;
  display: flex;
  flex-direction: column;
  gap: 8px;
}
.t3bc-ns-preview-canvas {
  width: 240px;
  height: 76px;
  image-rendering: pixelated;
  image-rendering: crisp-edges;
  background: color-mix(in srgb, var(--background, #000) 80%, transparent);
  border: 1px solid var(--border, #24242c);
  border-radius: 10px;
  padding: 6px;
}
.t3bc-ns-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 14px;
  cursor: pointer;
}
.t3bc-ns-row-text { flex: 1 1 auto; }
.t3bc-ns-row-title { font-size: 13px; font-weight: 500; }
.t3bc-ns-row-desc { font-size: 11.5px; color: var(--muted-foreground, #8c8c99); line-height: 1.4; }
.t3bc-ns-switch {
  position: relative;
  width: 36px;
  height: 20px;
  flex: 0 0 36px;
}
.t3bc-ns-switch input { opacity: 0; width: 0; height: 0; }
.t3bc-ns-slider {
  position: absolute;
  inset: 0;
  border-radius: 999px;
  background: var(--secondary, #27272f);
  border: 1px solid var(--border, #343440);
  transition: background 150ms;
}
.t3bc-ns-slider::after {
  content: "";
  position: absolute;
  left: 2px;
  top: 2px;
  width: 14px;
  height: 14px;
  border-radius: 50%;
  background: #ffffff;
  transition: transform 150ms;
}
.t3bc-ns-switch input:checked + .t3bc-ns-slider {
  background: var(--primary, #346bf1);
  border-color: var(--primary, #346bf1);
}
.t3bc-ns-switch input:checked + .t3bc-ns-slider::after {
  transform: translateX(16px);
}
.t3bc-ns-field {
  display: flex;
  flex-direction: column;
  gap: 6px;
}
.t3bc-ns-label {
  font-size: 12px;
  color: var(--muted-foreground, #90909d);
}
.t3bc-ns-seg {
  display: flex;
  gap: 6px;
  flex-wrap: wrap;
}
.t3bc-ns-seg-btn {
  border: 1px solid var(--border, #282832);
  background: var(--secondary, #16161c);
  color: var(--foreground, #f4f4f6);
  border-radius: 8px;
  padding: 5px 10px;
  font-size: 12px;
  cursor: pointer;
}
.t3bc-ns-seg-btn.is-active {
  background: var(--primary, #346bf1);
  border-color: var(--primary, #346bf1);
  color: var(--primary-foreground, #ffffff);
}
.t3bc-ns-preset-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(140px, 1fr));
  gap: 8px;
}
.t3bc-ns-preset {
  display: flex;
  align-items: center;
  gap: 10px;
  text-align: left;
  border: 1px solid var(--border, #262630);
  background: var(--secondary, #141419);
  color: var(--foreground, #f4f4f6);
  border-radius: 10px;
  padding: 9px 10px;
  cursor: pointer;
}
.t3bc-ns-preset.is-active {
  border-color: var(--primary, #346bf1);
  box-shadow: 0 0 0 1px var(--primary, #346bf1);
}
.t3bc-ns-swatch {
  width: 24px;
  height: 24px;
  border-radius: 6px;
  flex: 0 0 24px;
  border: 1px solid rgba(255, 255, 255, 0.16);
  background: linear-gradient(135deg, #111114 45%, #d97757 100%);
}
.t3bc-ns-swatch.is-matrix { background: linear-gradient(135deg, #000000 38%, #00ff66 68%, #d97757 100%); }
.t3bc-ns-swatch.is-blue-team { background: linear-gradient(135deg, #061020 45%, #38bdf8 100%); }
.t3bc-ns-swatch.is-red-team { background: linear-gradient(135deg, #14060b 45%, #f43f5e 100%); }
.t3bc-ns-swatch.is-hacked { background: linear-gradient(135deg, #030a04 45%, #00ff66 100%); }
.t3bc-ns-preset-name { font-size: 12.5px; font-weight: 600; }
.t3bc-ns-preset-meta { font-size: 10.5px; color: var(--muted-foreground, #8c8c99); }
.t3bc-ns-chip-grid {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  max-height: 170px;
  overflow-y: auto;
}
.t3bc-ns-chip {
  border: 1px solid var(--border, #282832);
  background: var(--secondary, #16161c);
  color: var(--foreground, #e4e4ec);
  border-radius: 8px;
  padding: 4px 9px;
  font-size: 11.5px;
  cursor: pointer;
}
.t3bc-ns-chip.is-active {
  background: var(--primary, #346bf1);
  border-color: var(--primary, #346bf1);
  color: var(--primary-foreground, #ffffff);
}
.t3bc-ns-input-row {
  display: flex;
  gap: 8px;
}
.t3bc-ns-input,
.t3bc-ns-select {
  flex: 1 1 auto;
  border: 1px solid var(--border, #2a2a36);
  background: var(--background, #09090c);
  color: var(--foreground, #f4f4f6);
  border-radius: 8px;
  padding: 6px 10px;
  font-size: 12.5px;
}
.t3bc-ns-quip-list {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}
.t3bc-ns-quip-pill {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 4px 8px;
  border-radius: 999px;
  font-size: 11.5px;
  background: var(--secondary, #1a1a22);
  border: 1px solid var(--border, #2a2a36);
}
.t3bc-ns-quip-del {
  border: 0;
  background: transparent;
  color: var(--muted-foreground, #90909d);
  cursor: pointer;
  padding: 0 2px;
  font-size: 13px;
}
.t3bc-ns-quip-del:hover { color: #fb7185; }
.t3bc-ns-btn-row {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
}
.t3bc-ns-btn {
  border: 1px solid var(--border, #2c2c38);
  background: var(--secondary, #18181f);
  color: var(--foreground, #f4f4f6);
  border-radius: 8px;
  padding: 6px 12px;
  font-size: 12px;
  font-weight: 500;
  cursor: pointer;
}
.t3bc-ns-btn.is-primary {
  background: var(--primary, #346bf1);
  border-color: var(--primary, #346bf1);
  color: var(--primary-foreground, #ffffff);
}
.t3bc-ns-btn.is-danger { color: #fb7185; }
.t3bc-ns-kv {
  display: flex;
  flex-direction: column;
  gap: 4px;
  font-family: ui-monospace, monospace;
  font-size: 11px;
  color: var(--muted-foreground, #90909d);
}
`;function lt(){let s=(location.pathname||"").split("/").filter(Boolean);for(let a=s.length-1;a>=0;a--){let i=decodeURIComponent(s[a]);if(/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(i)||i.startsWith("thread:"))return i}return null}function wt(t,s){let a=!1,i=null,n=!1,e=!1,o=0;if(t){if(t.querySelector('[data-pending-user-input-options], [data-thread-now-line="true"] svg.lucide-user-exclamation'))a=!0,i="shielded";else if(t.querySelector("[data-streaming]"))a=!0,i="reply";else if(t.querySelector('[data-timeline-row-kind="working"], [data-timeline-row-kind="thinking"], [data-timeline-row-kind="work-live"], [data-thread-now-line="true"] svg.lucide-circle-dashed')||s?.querySelector('button[aria-label="Stop generation"], button[aria-label="Stopping"]'))a=!0,i="think";if(t.querySelector("[data-workflow-expanded], [data-workflow-opening]"))e=!0;let l=t.querySelectorAll('[data-v2-item-type="subagent"]:is([aria-description="Running"],[aria-description="Waiting"],[aria-description="Queued"])').length,u=document.querySelectorAll('[data-testid="thread-subagents-panel"] .bg-info').length,g=Boolean(t.querySelector('[data-thread-now-line="true"] svg.lucide-circle-dashed'));o=Math.max(l,u,g?1:0)}if(s)for(let l of s.querySelectorAll('button, [role="switch"]')){if(!(l.textContent||l.getAttribute("aria-label")||l.getAttribute("title")||"").toLowerCase().includes("ultracode"))continue;if(l.getAttribute("aria-pressed")==="true"||l.getAttribute("aria-checked")==="true"||l.getAttribute("data-state")==="on"||l.getAttribute("data-state")==="checked"||l.getAttribute("data-pressed")==="true"||l.dataset.active==="true"){n=!0;break}}let r=(getComputedStyle(document.documentElement).getPropertyValue("--t3bc-theme-tag")||"").replace(/["'\s]/g,"")==="matrix";return{workingDom:a,sceneDom:i,ultracodeDomActive:n,workflowDomActive:e,domSubagentCount:o,isMatrixCss:r}}function Ct(){if(typeof window>"u")return;if(typeof window.__T3BC_DESTROY__==="function")try{window.__T3BC_DESTROY__()}catch{}if(window.__T3BC_PLUGIN_V1__)return;window.__T3BC_PLUGIN_V1__=!0;let t=!1,s=null,a=null,i=null,n=(window.__T3BC_BRIDGE_URL__||"http://127.0.0.1:4193").replace(/\/+$/,"");if(!document.getElementById("t3bc-plugin-style")){let k=document.createElement("style");k.id="t3bc-plugin-style",k.textContent=yt,document.head.appendChild(k)}let e={themeId:"t3-busy-clawd",base:"t3-code",fx:"none",him:{},minis:[{},{},{},{},{}],idle:"default",computer:0,size:100,position:"right",showMinis:!0,maxMinis:4,overflowMode:"swarm",ticker:{enabled:!0,placement:"top-left",showTokens:!0,showElapsed:!0,rotateSec:4.5,excludeDefaults:!1,customQuips:[]},hyperspace:{style:"backdrop-rail",trigger:"auto",opacity:0.72,warpSpeed:1,showInteractions:!0,previewMode:!1},effects:{enabled:!0,paperPlanes:!0,idleLife:!0,interactive:!0,celebrations:!0,intensityScaling:!0,matrixRain:"auto",matrixRainOpacity:0.24,sound:!1,soundVolume:0.25}},o=null,c={working:!1,scene:"idle",toolLabel:"Standing by",startedAt:null,activeSubagentCount:0,totalActiveSubagents:0,activeSubagents:[],tokens:{},workflows:[],interactions:[],activityIntensity:0,activeThemeId:null},r={...c,hyperspaceActive:!1,isMatrixTheme:!1},l=new Z,u=new tt,g=new at,m=null,h=new et({sound:l,onOpenSettings:()=>m?.openNativeTab(),onToggleHyperspacePreview:()=>{e={...e,hyperspace:{...e.hyperspace,previewMode:!e.hyperspace?.previewMode}},fetch(`${n}/api/config`,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(e)}).catch(()=>{})}});m=new it({bridgeUrl:n,getConfig:()=>e,setConfig:(k)=>{e=k,p()},getCatalog:()=>o,getState:()=>r,sound:l});function p(){if(e?.effects?.enabled===!1)delete document.documentElement.dataset.t3bcPlugin;else document.documentElement.dataset.t3bcPlugin="1"}p(),fetch(`${n}/api/state`).then((k)=>k.ok?k.json():null).then((k)=>{if(k?.config){if(e=k.config,p(),m.active)m.renderPanel()}}).catch(()=>{}),fetch(`${n}/api/catalog`).then((k)=>k.ok?k.json():null).then((k)=>{if(k){if(o=k,m.active)m.renderPanel()}}).catch(()=>{});let f=null;function b(){try{f=new EventSource(`${n}/api/events`),f.addEventListener("config",(k)=>{try{let M=JSON.parse(k.data);if(M&&typeof M==="object"){if(e=M,p(),m.active)m.renderPanel()}}catch{}}),f.onerror=()=>{try{f.close()}catch{}if(!t)i=setTimeout(b,4000)}}catch{}}b();let x=!1;async function w(){if(t||document.hidden||x)return;x=!0;try{let k=lt(),M=k?`?threadId=${encodeURIComponent(k)}`:"",R=await fetch(`${n}/api/telemetry${M}`);if(R.ok){let I=await R.json();if(I&&typeof I==="object")c=I}}catch{}x=!1}w(),a=setInterval(w,750);let C=new MutationObserver(()=>{if(!t)m.scanAndMount()});C.observe(document.body,{childList:!0,subtree:!0});let S=window.matchMedia("(prefers-reduced-motion: reduce)"),E=!1;function O(k){if(t)return;if(!document.hidden){let M=document.querySelector("[data-chat-canvas]")||document.querySelector("[data-side-chat-pane]"),R=M?.querySelector('[data-chat-composer-form="true"]')||document.querySelector('[data-chat-composer-form="true"]'),I=R?.closest('[data-slot="composer-host"] > div')||R?.parentElement||null,B=wt(M,R),U=Math.max(Number(c.activeSubagentCount)||0,B.domSubagentCount),X=Boolean(c.working||B.workingDom),V=B.sceneDom==="shielded"?"shielded":c.working?c.scene:B.sceneDom||c.scene||"idle",N=e?.hyperspace||{},G=N.trigger||"auto",j=Boolean(B.workflowDomActive||c.workflows&&c.workflows.length>0),z=N.style!=="off"&&(Boolean(N.previewMode)||G==="always"||B.ultracodeDomActive||j||G==="auto"&&U>=2);if(z&&!E)l.play("hyperspace",e);E=z;let Q=Boolean(B.isMatrixCss||c.activeThemeId==="matrix");r={...c,threadId:lt()||c.threadId,working:X,scene:V,activeSubagentCount:U,ultracodeDomActive:B.ultracodeDomActive,hyperspaceActive:z,isMatrixTheme:Q,celebrating:k<h.celebrateUntil};let W=Boolean(S.matches);h.update({composerAnchor:I,config:e,state:r,nowMs:k,reducedMotion:W}),u.update({pane:M,composerAnchor:I,composerForm:R,config:e,state:r,nowMs:k}),g.update({pane:M,composerAnchor:I,config:e,state:r,nowMs:k,reducedMotion:W}),m.scanAndMount()}if(!t)s=requestAnimationFrame(O)}s=requestAnimationFrame(O),window.__T3BC_DESTROY__=()=>{if(t=!0,s)cancelAnimationFrame(s);if(a)clearInterval(a);if(i)clearTimeout(i);try{f?.close()}catch{}try{C.disconnect()}catch{}try{h.unmount()}catch{}try{u.unmount()}catch{}try{g.destroy()}catch{}try{m.deactivateTab()}catch{}for(let k of document.querySelectorAll('[data-t3bc-settings-nav-item="true"], #t3bc-native-settings-panel'))k.remove();delete document.documentElement.dataset.t3bcPlugin,delete window.__T3BC_PLUGIN_V1__,delete window.__T3BC_DESTROY__},window.__T3BC_RUNTIME__={getConfig:()=>e,getState:()=>r,openSettings:()=>m.openNativeTab(),pet:()=>h.hitEl?.click(),destroy:()=>window.__T3BC_DESTROY__?.()}}Ct();})();
