(()=>{var Ct=new Set(["draft","settings"]);function at({pathname:t="",hash:a=""}){return a.startsWith("#/")?a.slice(1).split(/[?#]/)[0]:t}function it(t){let a=at(t).split("/").filter(Boolean);if(!(a[0]==="linked"?a.length===4:a.length===2&&!Ct.has(a[0])))return null;try{return decodeURIComponent(a.at(-1))}catch{return null}}function pt(t,a){if(t.style==="off")return!1;return Boolean(t.previewMode||t.trigger==="always"||a.ultracode&&a.working||a.workflows?.length>0||t.trigger==="auto"&&a.activeSubagentCount>=2)}function X(t){if(t.workflows?.length>0)return"WORKFLOW";return t.ultracode?"ULTRACODE":"SWARM"}class nt{constructor(){this.ctx=null}ensureCtx(){if(typeof window>"u")return null;let t=window.AudioContext||window.webkitAudioContext;if(!t)return null;if(!this.ctx)try{this.ctx=new t}catch{return null}if(this.ctx.state==="suspended")this.ctx.resume().catch(()=>{});return this.ctx}tone(t,a,n,i,s="triangle",e=null){let o=this.ensureCtx();if(!o)return;let c=o.currentTime+a,r=o.createOscillator(),l=o.createGain();if(r.type=s,r.frequency.setValueAtTime(t,c),e)r.frequency.exponentialRampToValueAtTime(e,c+n);l.gain.setValueAtTime(0.0001,c),l.gain.linearRampToValueAtTime(Math.max(0.01,Math.min(0.4,i*0.25)),c+0.012),l.gain.exponentialRampToValueAtTime(0.0001,c+n),r.connect(l),l.connect(o.destination),r.start(c),r.stop(c+n+0.02)}play(t,a){if(!a?.effects?.sound)return;let n=Number(a.effects.soundVolume??0.25);this.playForced(t,n)}playForced(t,a=0.25){try{if(t==="done")this.tone(523.25,0,0.09,a,"triangle"),this.tone(659.25,0.08,0.09,a,"triangle"),this.tone(783.99,0.16,0.16,a,"triangle");else if(t==="spawn")this.tone(440,0,0.07,a*0.85,"sine",660);else if(t==="approval")this.tone(659.25,0,0.1,a,"sine"),this.tone(523.25,0.11,0.14,a,"sine");else if(t==="pet")this.tone(740,0,0.06,a*0.9,"triangle",988),this.tone(988,0.06,0.08,a*0.8,"triangle",1175);else if(t==="hyperspace")this.tone(220,0,0.26,a*0.7,"sawtooth",880)}catch{}}}var kt=["Clauding...","Megacooking...","Orchestrating...","Reticulating...","Synthesizing...","Percolating...","Spelunking...","Architecting...","Choreographing...","Noodling...","Concocting...","Pondering...","Tinkering...","Crunching...","Weaving...","Hyperspacing...","Scheming...","Wrangling...","Simmering...","Manifesting...","Delegating...","Calibrating...","Unravelling...","Juggling...","Refactoring...","Shipping...","Quantumizing...","Marinating...","Compiling...","Beaming...","Brewing...","Vibing..."];function B(t){if(typeof t!=="number"||!Number.isFinite(t)||t<0)return null;if(t>=1e6)return`${(t/1e6).toFixed(2).replace(/\.?0+$/,"")}M`;if(t>=1000)return`${(t/1000).toFixed(t>=1e5?0:1).replace(/\.0$/,"")}k`;return String(Math.round(t))}function St(t,a){if(!t||!Number.isFinite(t))return"";let n=Math.max(0,Math.floor((a-t)/1000)),i=Math.floor(n/60),s=n%60;return i>0?`${i}:${String(s).padStart(2,"0")}`:`${s}s`}function Et(t){let a=Array.isArray(t?.customQuips)?t.customQuips.map((n)=>String(n??"").trim()).filter(Boolean):[];if(t?.excludeDefaults)return a.length>0?a:["Working..."];return[...a,...kt]}class st{constructor(){this.el=null,this.dotEl=null,this.quipEl=null,this.tokEl=null,this.timeEl=null,this.placement=null,this.mountHost=null,this.quipIndex=0,this.lastRotateAt=0,this.localWorkStart=null,this.wasWorking=!1}ensureElement(){if(this.el)return this.el;let t=document.createElement("div");t.className="t3bc-ticker",t.setAttribute("data-t3bc-ticker","true");let a=document.createElement("span");a.className="t3bc-ticker-dot";let n=document.createElement("span");n.className="t3bc-ticker-quip",n.textContent="Ready";let i=document.createElement("span");i.className="t3bc-ticker-sep",i.textContent="·";let s=document.createElement("span");s.className="t3bc-ticker-tokens";let e=document.createElement("span");return e.className="t3bc-ticker-time",t.append(a,n,i,s,e),this.el=t,this.dotEl=a,this.quipEl=n,this.sepEl=i,this.tokEl=s,this.timeEl=e,t}unmount(){if(this.el&&this.el.parentNode)this.el.parentNode.removeChild(this.el);this.mountHost=null,this.placement=null}ensureMounted(t,a,n,i){let s=this.ensureElement();if(!t||!n||i==="hidden")return this.unmount(),!1;let e=i==="bottom-bar"?"below-bar":i;if(s.dataset.placement=e,e==="top-left"||e==="below-bar"){let o=a||n.parentElement;if(!o)return!1;if(this.el.parentNode!==o||this.placement!==e){if(e==="below-bar")o.appendChild(s);else o.appendChild(s);this.mountHost=o,this.placement=e}return!0}if(e==="floating-hud"){if(this.el.parentNode!==t||this.placement!==e)t.appendChild(s),this.mountHost=t,this.placement=e;return!0}return!1}update({pane:t,composerAnchor:a,composerForm:n,config:i,state:s,nowMs:e}){let o=i?.ticker||{},c=o.enabled===!1?"hidden":o.placement||"top-left";if(c==="hidden"||!t||!n){this.unmount();return}if(!this.ensureMounted(t,a,n,c))return;let r=Boolean(s.working),l=Date.now();if(r&&!this.wasWorking){let g=s.startedAt?Date.parse(s.startedAt):NaN;this.localWorkStart=Number.isFinite(g)?g:l,this.lastRotateAt=0}else if(r&&s.startedAt){let g=Date.parse(s.startedAt);if(Number.isFinite(g))this.localWorkStart=g}else if(!r)this.localWorkStart=null;this.wasWorking=r;let u=Et(o),v=Math.max(1500,(Number(o.rotateSec)||4.5)*1000);if(r&&e-this.lastRotateAt>=v)if(this.lastRotateAt=e,u.length>1)this.quipIndex=(this.quipIndex+1)%u.length;else this.quipIndex=0;let b=u[this.quipIndex%u.length]||"Clauding...",p=this.el;if(p.dataset.working=r?"1":"0",p.dataset.hyperspace=s.hyperspaceActive?"1":"0",p.dataset.scene=s.scene||"idle",r)if(s.scene==="shielded")this.quipEl.textContent="Awaiting input...";else if(s.scene==="stuck")this.quipEl.textContent="Retrying...";else this.quipEl.textContent=b;else if(s.celebrating)this.quipEl.textContent="Cooked!";else this.quipEl.textContent="Idle";let h="",f=[s.toolLabel||(r?b:"Ready")],m=s.tokens||{};if(o.showTokens!==!1){let g=B(m.inputTokens),w=B(m.outputTokens),k=B(m.usedTokens),S=B(m.maxTokens);if(g&&w){if(h=`↓${g} ↑${w}`,f.push(`Input: ${m.inputTokens.toLocaleString()} tokens`),typeof m.cachedInputTokens==="number"&&m.cachedInputTokens>0)f.push(`Cached: ${m.cachedInputTokens.toLocaleString()} tokens`);f.push(`Output: ${m.outputTokens.toLocaleString()} tokens`)}else if(k&&S){let E=m.maxTokens>0?Math.round(m.usedTokens/m.maxTokens*100):0;h=`${k}/${S} (${E}%)`,f.push(`Context: ${m.usedTokens.toLocaleString()} / ${m.maxTokens.toLocaleString()} (${E}%)`)}else if(k)h=`${k} tok`,f.push(`Tokens: ${m.usedTokens.toLocaleString()}`)}if(h)this.tokEl.textContent=h,this.tokEl.style.display="",this.sepEl.style.display="";else this.tokEl.textContent="",this.tokEl.style.display="none",this.sepEl.style.display="none";if(o.showElapsed!==!1&&r&&this.localWorkStart){let g=St(this.localWorkStart,l);this.timeEl.textContent=g,this.timeEl.style.display=g?"":"none"}else this.timeEl.textContent="",this.timeEl.style.display="none";if(s.activeSubagentCount>0)f.push(`Active subagents: ${s.activeSubagentCount}`);p.title=f.join(`
`)}}class rt{constructor({sound:t,onOpenSettings:a,onToggleHyperspacePreview:n}){this.sound=t,this.onOpenSettings=a,this.onToggleHyperspacePreview=n,this.hostEl=null,this.wrapEl=null,this.canvas=null,this.ctx=null,this.hitEl=null,this.badgeEl=null,this.tooltipEl=null,this.startedAt=performance.now(),this.lastFrameAt=0,this.lastThreadId=null,this.arrival=null,this.activeIdle=null,this.nextIdleAt=performance.now()+4500,this.thinkStartMs=null,this.activeSilly=null,this.nextSillyAt=0,this.planes=[],this.helperReads=new Map,this.lastPlaneAt=0,this.lastSubCount=0,this.wasWorking=!1,this.workBeganAt=0,this.celebrateUntil=0,this.celebrateCheer=0,this.petUntil=0,this.petCount=0,this.particles=[],this.hoverVisible=!1,this.hoverHideTimer=null,this.lastTooltipUpdate=0,this.lastSparkAt=0}getEngine(){return typeof window<"u"?window.__T3BC_ENGINE__:null}triggerArrival(t,a){let n=this.getEngine();if(!n||!n.ARRIVALS?.length)return;if(a?.effects?.idleLife===!1)return;let i=Math.floor(Math.random()*n.ARRIVALS.length);this.arrival={which:i,startMs:t}}spawnParticles(t,a,n,i=14){let s={confetti:["#d97757","#a855f7","#38bdf8","#00ff66","#fbbf24","#f472b6","#ffffff"],pet:["#fb7185","#f472b6","#fde047","#f9a8d4","#ffffff"],spark:["#38bdf8","#c084fc","#fde047","#00ff66","#ffffff"]},e=s[t]||s.spark;for(let o=0;o<i;o++){let c=t==="spark"?-Math.PI*(0.25+Math.random()*0.5):-Math.PI*(0.1+Math.random()*0.8),r=t==="confetti"?1.4+Math.random()*2.8:t==="pet"?0.7+Math.random()*1.4:0.9+Math.random()*1.6;this.particles.push({x:a+(Math.random()-0.5)*20,y:n+(Math.random()-0.5)*8,vx:Math.cos(c)*r,vy:Math.sin(c)*r-(t==="confetti"?1:0.4),color:e[o%e.length],size:t==="confetti"?3:t==="pet"?4:2,life:0,maxLife:t==="confetti"?42+Math.random()*24:t==="pet"?34+Math.random()*16:16+Math.random()*10,kind:t})}}launchPaperPlane(t,a,n){let i=this.getEngine();if(!i||a<=0)return;let s=Math.floor(Math.random()*a),e=i.computerAt(n||0),o=i.thrownFrom?i.thrownFrom(e.place,!1):[16,26],c=i.fliesFor?i.fliesFor(s):7.5+s*1.2;this.planes.push({to:s+1,place:s,startMs:t,flies:c,from:o,isDiving:!1})}ensureMounted(t,a){if(!t)return this.unmount(),!1;if(!this.wrapEl){let i=document.createElement("div");i.className="t3bc-live-stage",i.setAttribute("data-t3bc-stage","true");let s=document.createElement("canvas");s.className="t3bc-live-canvas";let e=document.createElement("button");e.type="button",e.className="t3bc-clawd-hit",e.setAttribute("aria-label","Pet Busy Clawd or view live status");let o=document.createElement("div");o.className="t3bc-overflow-badge",o.style.display="none";let c=document.createElement("div");c.className="t3bc-hover-card",c.style.display="none",e.addEventListener("click",(u)=>{if(u.preventDefault(),u.stopPropagation(),this.latestConfig?.effects?.interactive===!1)return;let v=performance.now();this.petCount++,this.petUntil=v+1800,this.celebrateCheer=this.petCount%4;let b=this.canvas?this.canvas.width:128;if(this.spawnParticles("pet",b-42,42,12),this.sound)this.sound.play("pet",this.latestConfig)});let r=()=>{if(this.latestConfig?.effects?.interactive===!1)return;if(this.hoverHideTimer)clearTimeout(this.hoverHideTimer);this.hoverVisible=!0,c.style.display="block",this.renderTooltip(this.latestState,this.latestConfig)},l=()=>{if(this.hoverHideTimer)clearTimeout(this.hoverHideTimer);this.hoverHideTimer=setTimeout(()=>{this.hoverVisible=!1,c.style.display="none"},220)};e.addEventListener("mouseenter",r),e.addEventListener("mouseleave",l),c.addEventListener("mouseenter",r),c.addEventListener("mouseleave",l),i.append(o,s,e,c),this.wrapEl=i,this.canvas=s,this.ctx=s.getContext("2d"),this.hitEl=e,this.badgeEl=o,this.tooltipEl=c}if(this.wrapEl.parentNode!==t){if(getComputedStyle(t).position==="static")t.style.position="relative";t.appendChild(this.wrapEl),this.hostEl=t,this.triggerArrival(performance.now(),a)}let n=a?.position||"right";return this.wrapEl.dataset.position=n,!0}unmount(){if(this.wrapEl&&this.wrapEl.parentNode)this.wrapEl.parentNode.removeChild(this.wrapEl);this.hostEl=null}renderTooltip(t,a){if(!this.tooltipEl||!this.hoverVisible||!t)return;let n=t.tokens||{},i=B(n.inputTokens),s=B(n.outputTokens),e=B(n.usedTokens),o=B(n.maxTokens),c=i&&s?`↓ ${i} in · ↑ ${s} out`:e&&o?`${e} / ${o} ctx`:e?`${e} tokens`:"No token data yet",r=Array.isArray(t.activeSubagents)?t.activeSubagents:[],l=Boolean(a?.hyperspace?.previewMode);this.tooltipEl.textContent="";let u=document.createElement("div");u.className="t3bc-hc-head";let v=document.createElement("strong");v.textContent=t.working?t.toolLabel||"Working":"Busy Clawd";let b=document.createElement("span");b.className="t3bc-hc-tag",b.textContent=t.scene||"idle",u.append(v,b);let p=document.createElement("div");if(p.className="t3bc-hc-meta",p.textContent=`${c} · ${r.length} active subagent${r.length===1?"":"s"}`,this.tooltipEl.append(u,p),r.length>0){let w=document.createElement("div");w.className="t3bc-hc-subs";for(let k of r.slice(0,5)){let S=document.createElement("div");S.className="t3bc-hc-sub";let E=document.createElement("span");E.className=`t3bc-hc-dot is-${k.status||"running"}`;let H=document.createElement("span");H.textContent=k.title||k.id,S.append(E,H),w.appendChild(S)}if(r.length>5){let k=document.createElement("div");k.className="t3bc-hc-more",k.textContent=`+${r.length-5} more running`,w.appendChild(k)}this.tooltipEl.appendChild(w)}let h=document.createElement("div");h.className="t3bc-hc-actions";let f=document.createElement("button");f.type="button",f.className="t3bc-hc-btn",f.textContent="Pet",f.addEventListener("click",(w)=>{w.stopPropagation(),this.hitEl?.click()});let m=document.createElement("button");m.type="button",m.className=`t3bc-hc-btn${l?" is-on":""}`,m.textContent=l?"Hyperspace: On":"Preview Hyperspace",m.addEventListener("click",(w)=>{w.stopPropagation(),this.onToggleHyperspacePreview?.()});let g=document.createElement("button");g.type="button",g.className="t3bc-hc-btn is-primary",g.textContent="Settings",g.addEventListener("click",(w)=>{w.stopPropagation(),this.hoverVisible=!1,this.tooltipEl.style.display="none",this.onOpenSettings?.()}),h.append(f,m,g),this.tooltipEl.appendChild(h)}resolveOutfit(t,a){let n={...t?.him||{}},i=Array.isArray(t?.minis)?[0,1,2,3,4].map((s)=>({...t.minis[s]||{}})):[{},{},{},{},{}];return a.everyoneFrom?a.everyoneFrom({him:n,minis:i}):{him:n,minis:i}}update({composerAnchor:t,config:a,state:n,nowMs:i,reducedMotion:s}){this.latestConfig=a,this.latestState=n;let e=this.getEngine();if(!e||!t||a?.effects?.enabled===!1){this.unmount();return}if(!this.ensureMounted(t,a))return;if(n.threadId!==this.lastThreadId)this.triggerArrival(i,a),this.wasWorking=!1;this.lastThreadId=n.threadId;let o=a.effects||{},c=Boolean(n.working),r=Math.max(0,Number(n.activeSubagentCount)||0);if(c&&!this.wasWorking)this.workBeganAt=i,this.activeIdle=null,this.arrival=null;else if(!c&&this.wasWorking){let y=i-this.workBeganAt;if(o.celebrations!==!1&&y>1200){this.celebrateUntil=i+3400,this.celebrateCheer=Math.floor(Math.random()*(e.CHEER?.turns?.length||1));let x=this.canvas?this.canvas.width:128;if(this.spawnParticles("confetti",x-44,34,24),this.sound)this.sound.play("done",a)}}this.wasWorking=c;let l=a.showMinis===!1?0:Math.max(1,Math.min(4,Number(a.maxMinis)||4)),u=a.overflowMode||"swarm",v=u==="badge"?Math.min(1,l):l,b=Math.min(v,r),p=r>v&&v>0;if(r>this.lastSubCount&&r>0){if(o.paperPlanes!==!1&&b>0)this.launchPaperPlane(i,b,a.computer);if(this.sound)this.sound.play("spawn",a)}if(this.lastSubCount=r,o.paperPlanes!==!1&&b>0&&(c||n.hyperspaceActive)&&i-this.lastPlaneAt>(n.hyperspaceActive?2800:5200))this.lastPlaneAt=i,this.launchPaperPlane(i,b,a.computer);let h=c||this.particles.length>0||this.planes.length>0||this.arrival!==null||i<this.celebrateUntil||i<this.petUntil,f=s?250:h?33:80;if(i-this.lastFrameAt<f)return;if(this.lastFrameAt=i,this.hoverVisible&&i-this.lastTooltipUpdate>700)this.lastTooltipUpdate=i,this.renderTooltip(n,a);let m=Math.max(50,Math.min(200,Number(a.size)||100))/100,w=Boolean(t.closest("[data-side-chat-pane]"))?0.78:1,k=e.WIDTH+b*e.HELPER_WIDTH,S=e.HEIGHT,E=2,H=Math.round(k*4/3*m*w),V=Math.round(S*4/3*m*w),z=26,C=k*E,M=(S+z)*E;if(this.canvas.width!==C||this.canvas.height!==M)this.canvas.width=C,this.canvas.height=M;let O=Math.round(V*((S+z)/S));this.canvas.style.width=`${H}px`,this.canvas.style.height=`${O}px`;let W=Math.round(e.WIDTH*4/3*m*w);if(this.hitEl.style.width=`${W}px`,this.hitEl.style.height=`${V}px`,this.hitEl.style.pointerEvents=o.interactive===!1?"none":"auto",p){let y=r-v;this.badgeEl.textContent=u==="badge"?`×${r}`:`+${y} (${r})`,this.badgeEl.style.display="inline-flex"}else this.badgeEl.style.display="none";let j=o.intensityScaling!==!1?1+(n.activityIntensity||0)*0.45:1,q=(i-this.startedAt)/100*j,N=Math.floor(q),Q=Number.isInteger(Number(a.computer))?Math.max(0,Math.min(e.COMPUTERS-1,Number(a.computer))):0,Y=this.resolveOutfit(a,e),F=[],J=[],U=100;for(let y=0;y<b;y++){let x=this.helperReads.get(y),T;if(x){let A=(i-x.startMs)/100,L=e.READS?.[x.how]??13;if(A<L)T={how:x.how,age:A,t:A};else this.helperReads.delete(y)}if(F.push({id:y+1,look:y,wears:Y.minis[y]||{},age:40+N+y*7,place:y,isBlinking:(N+y*19)%74===0,...T?{reads:T}:{}}),p&&u!=="badge"){let A=y<2?[0,1]:[y%2];for(let L of A)J.push({id:U++,of:y+1,age:20+N+U*5,seat:L,isBlinking:(N+U*11)%63===0})}}let tt=[];for(let y of this.planes){let x=(i-y.startMs)/100,T=e.landsAt?e.landsAt(y):4+y.flies;if(x>=T){if(y.place<b&&!this.helperReads.has(y.place))this.helperReads.set(y.place,{how:"page",startMs:i})}else tt.push({...y,t:x})}this.planes=this.planes.filter((y)=>{let x=(i-y.startMs)/100,T=e.landsAt?e.landsAt(y):4+y.flies;return x<T});let I=n.scene||"idle",et=i<this.celebrateUntil||i<this.petUntil,ct=p&&u==="swarm"&&e.swarmOf?e.swarmOf(0,r,N):void 0,ft={helpers:F,tiny:J,room:b,most:e.MOST_HELPERS,...ct?{swarm:ct}:{}},_={outfit:Y.him,...tt.length>0?{planes:tt}:{}},G=I,D,K,bt=N%62===0;if(this.arrival&&!c&&!et){let y=e.ARRIVALS[this.arrival.which],x=(i-this.arrival.startMs)/33.3;if(y&&x<y.lasts)G="idle",_.arriving={which:this.arrival.which,t:x};else this.arrival=null}else if(et&&!c)G="done",_.cheer=this.celebrateCheer;else if(I==="think"){if(!this.thinkStartMs)this.thinkStartMs=i,this.nextSillyAt=i+4500+Math.random()*4000;if(o.idleLife!==!1&&e.SILLIES?.length){if(!this.activeSilly&&i>=this.nextSillyAt)this.activeSilly={which:Math.floor(Math.random()*e.SILLIES.length),startMs:i};if(this.activeSilly){let y=e.SILLIES[this.activeSilly.which],x=(i-this.activeSilly.startMs)/100;if(y&&x<y.lasts)_.silly={which:this.activeSilly.which,t:x,into:1};else this.activeSilly=null,this.nextSillyAt=i+6000+Math.random()*5000}}D={act:"code",t:18},_.aloft=1}else if(this.thinkStartMs=null,this.activeSilly=null,I==="idle"){let y=a.idle&&a.idle!=="default"?a.idle:null;if(y==="none"||y==="stand")K=void 0;else if(y){let x=e.IDLES.findIndex((T)=>T.id===y);if(x>=0){let T=e.IDLES[x];K={which:x,t:Math.floor(q)%T.lasts,into:1,free:0}}}else if(o.idleLife!==!1&&e.IDLES?.length){if(!this.activeIdle&&i>=this.nextIdleAt)this.activeIdle={which:Math.floor(Math.random()*e.IDLES.length),startMs:i};if(this.activeIdle){let x=e.IDLES[this.activeIdle.which],T=(i-this.activeIdle.startMs)/100;if(x&&T<x.lasts)K={which:this.activeIdle.which,t:T,into:1,free:0};else this.activeIdle=null,this.nextIdleAt=i+3200+Math.random()*4800}}}else if(I==="swarm")G="team",D={act:"team",t:N};else if(I==="plan")G="think",D={act:"plan",t:N},_.aloft=0;else if(I==="shielded")D={act:"shield",t:N,before:{act:"command",t:16}};else if(I==="compact")_.press={n:1,p:N%e.ROUND,up:1,sat:1};else if(I==="sleep")_.cap=1,_.aloft=1;else if(I==="mouse")D={act:"mouse",t:N,way:0},_.mouse=0;else if(["command","code","read","web","reply","team","stuck"].includes(I))D={act:I,t:N};if(o.intensityScaling!==!1&&c&&["command","code","reply","team","swarm"].includes(I)&&i-this.lastSparkAt>Math.max(180,750-(n.activityIntensity||0.3)*520))this.lastSparkAt=i,this.spawnParticles("spark",C-34,M-22,2+Math.round((n.activityIntensity||0)*3));let gt=e.frame(G,et?Math.floor((i-(this.celebrateUntil>i?this.celebrateUntil-3400:this.petUntil-1800))/95)%16:N,Q,D,ft,0,K,bt,_),P=this.ctx;P.clearRect(0,0,C,M);let dt=a.fx||"none",vt=z*E,xt=dt==="hacked"&&N%47===0;for(let[y,x,T,A,L]of gt){let yt=e.remapSpriteColor?e.remapSpriteColor(L,dt):L,ht=Math.round(y*E),wt=Math.round(x*E)+vt;if(xt&&x>=14&&x<=24)ht+=4;P.fillStyle=yt,P.fillRect(ht,wt,Math.max(1,Math.round(T*E)),Math.max(1,Math.round(A*E)))}if(this.particles.length>0){let y=[];for(let x of this.particles){if(x.life++,x.x+=x.vx,x.y+=x.vy,x.vy+=x.kind==="pet"?-0.025:0.085,x.life>=x.maxLife)continue;y.push(x);let T=Math.max(0,1-x.life/x.maxLife);if(P.globalAlpha=T,P.fillStyle=x.color,x.kind==="pet"){let A=Math.round(x.x),L=Math.round(x.y);P.fillRect(A-3,L-2,2,2),P.fillRect(A+1,L-2,2,2),P.fillRect(A-4,L,8,2),P.fillRect(A-2,L+2,4,2),P.fillRect(A-1,L+4,2,1)}else P.fillRect(Math.round(x.x),Math.round(x.y),x.size,x.size)}P.globalAlpha=1,this.particles=y}}}var Tt=[{id:"sim-arch",title:"Architect",status:"running",model:"opus",progress:"Designing state graph"},{id:"sim-code",title:"Code Writer",status:"running",model:"sonnet",progress:"Patching renderer"},{id:"sim-test",title:"Test Runner",status:"running",model:"codex",progress:"Verifying Chromium DOM"},{id:"sim-sec",title:"Sec Auditor",status:"waiting",model:"gemini",progress:"Scanning diffs"},{id:"sim-ui",title:"FX Painter",status:"running",model:"neon",progress:"Tuning warp shaders"}],Z="01アイウエオカキクケコサシスセソタチツテトナニヌネノハヒフヘホマミムメモヤユヨラリルレロワヲンABCDEF0123456789";function ut(t,a=18){let n=String(t||"Agent").replace(/\s+/g," ").trim();return n.length>a?n.slice(0,a-1)+"…":n}class ot{constructor(){this.pane=null,this.composerAnchor=null,this.bgCanvas=null,this.bgCtx=null,this.stars=[],this.rainCanvas=null,this.rainCtx=null,this.rainDrops=[],this.lastRainTick=0,this.panelEl=null,this.panelStyle=null,this.panelCollapsed=!1,this.stageCanvas=null,this.stageCtx=null,this.railArcCanvas=null,this.railArcCtx=null,this.railNodesEl=null,this.railHeaderEl=null,this.stageStars=[],this.pulses=[],this.seenInteractionIds=new Set,this.lastSynthPulseAt=0,this.lastRenderKey=""}initStars(t=130){let a=[];for(let n=0;n<t;n++)a.push({x:(Math.random()-0.5)*2,y:(Math.random()-0.5)*2,z:Math.random(),hue:Math.random()<0.72?275+Math.random()*30:Math.random()<0.5?310+Math.random()*20:195+Math.random()*20,size:0.8+Math.random()*1.6});return a}ensureBgCanvas(t){if(!t)return null;if(!this.bgCanvas){let a=document.createElement("canvas");a.className="t3bc-hyperspace-bg",a.setAttribute("aria-hidden","true"),this.bgCanvas=a,this.bgCtx=a.getContext("2d"),this.stars=this.initStars(140)}if(this.bgCanvas.parentNode!==t){if(getComputedStyle(t).position==="static")t.style.position="relative";t.prepend(this.bgCanvas)}return this.bgCanvas}removeBgCanvas(){if(this.bgCanvas&&this.bgCanvas.parentNode)this.bgCanvas.parentNode.removeChild(this.bgCanvas)}ensureRainCanvas(t){if(!t)return null;if(!this.rainCanvas){let a=document.createElement("canvas");a.className="t3bc-matrix-rain-bg",a.setAttribute("aria-hidden","true"),this.rainCanvas=a,this.rainCtx=a.getContext("2d")}if(this.rainCanvas.parentNode!==t){if(getComputedStyle(t).position==="static")t.style.position="relative";t.prepend(this.rainCanvas)}return this.rainCanvas}removeRainCanvas(){if(this.rainCanvas&&this.rainCanvas.parentNode)this.rainCanvas.parentNode.removeChild(this.rainCanvas)}removePanel(){if(this.panelEl&&this.panelEl.parentNode)this.panelEl.parentNode.removeChild(this.panelEl);this.panelEl=null,this.panelStyle=null,this.stageCanvas=null,this.stageCtx=null,this.railArcCanvas=null,this.railArcCtx=null,this.railNodesEl=null,this.railHeaderEl=null,this.lastRenderKey=""}ensurePanel(t,a){if(!t||a==="off")return this.removePanel(),null;if(this.panelEl&&this.panelStyle===a&&this.panelEl.parentNode===t)return this.panelEl;this.removePanel();let n=document.createElement("div");if(n.className=`t3bc-hyper-panel t3bc-hyper-${a}`,n.setAttribute("data-t3bc-hyperspace",a),a==="backdrop-rail"){let i=document.createElement("canvas");i.className="t3bc-hyper-arc-canvas";let s=document.createElement("div");s.className="t3bc-hyper-rail-inner";let e=document.createElement("div");e.className="t3bc-hyper-rail-head";let o=document.createElement("span");o.className="t3bc-hyper-badge";let c=document.createElement("button");c.type="button",c.className="t3bc-hyper-collapse",c.title="Collapse / expand hyperspace rail",c.textContent=this.panelCollapsed?"+":"−",c.addEventListener("click",(l)=>{l.stopPropagation(),this.panelCollapsed=!this.panelCollapsed,c.textContent=this.panelCollapsed?"+":"−",n.dataset.collapsed=this.panelCollapsed?"1":"0"}),e.append(o,c);let r=document.createElement("div");r.className="t3bc-hyper-rail-nodes",s.append(e,r),n.append(i,s),n.dataset.collapsed=this.panelCollapsed?"1":"0",this.railArcCanvas=i,this.railArcCtx=i.getContext("2d"),this.railNodesEl=r,this.railHeaderEl=o}else if(a==="stage"){let i=document.createElement("canvas");i.className="t3bc-hyper-stage-canvas";let s=document.createElement("div");s.className="t3bc-hyper-stage-top";let e=document.createElement("span");e.className="t3bc-hyper-badge";let o=document.createElement("button");o.type="button",o.className="t3bc-hyper-collapse",o.textContent=this.panelCollapsed?"Expand":"Hide",o.addEventListener("click",(c)=>{c.stopPropagation(),this.panelCollapsed=!this.panelCollapsed,o.textContent=this.panelCollapsed?"Expand":"Hide",n.dataset.collapsed=this.panelCollapsed?"1":"0"}),s.append(e,o),n.append(i,s),n.dataset.collapsed=this.panelCollapsed?"1":"0",this.stageCanvas=i,this.stageCtx=i.getContext("2d"),this.railHeaderEl=e,this.stageStars=this.initStars(95)}else if(a==="ribbon"){let i=document.createElement("canvas");i.className="t3bc-hyper-ribbon-canvas",n.append(i),this.stageCanvas=i,this.stageCtx=i.getContext("2d"),this.stageStars=this.initStars(55)}return t.prepend(n),this.panelEl=n,this.panelStyle=a,n}buildAgentNodes(t,a){let n=[];if(n.push({id:"coordinator",title:"Clawd Lead",status:t.working||a?"running":"idle",isLead:!0}),Array.isArray(t.workflows)&&t.workflows.length>0){for(let s of t.workflows)for(let e of s.steps||[])if(e.status==="running"||e.status==="waiting"||e.status==="pending")n.push({id:e.threadId||e.name,title:ut(e.name,16),status:e.status,detail:e.said||e.detail||s.title})}let i=new Set(n.map((s)=>s.id));for(let s of t.activeSubagents||[]){if(i.has(s.id))continue;i.add(s.id),n.push({id:s.id,title:ut(s.title,16),status:s.status||"running",model:s.model,detail:s.progress})}if(n.length===1&&a)for(let s of Tt)n.push({...s});return n.slice(0,10)}ingestInteractions(t,a,n,i){let s=new Map;t.forEach((o,c)=>s.set(o.id,c));for(let o of a.interactions||[]){if(this.seenInteractionIds.has(o.id))continue;if(this.seenInteractionIds.add(o.id),this.seenInteractionIds.size>200){let l=this.seenInteractionIds.values().next().value;this.seenInteractionIds.delete(l)}let c=s.has(o.from)?s.get(o.from):0,r=s.has(o.to)?s.get(o.to):t.length>1?1+this.pulses.length%(t.length-1):0;if(c!==r)this.pulses.push({fromIdx:c,toIdx:r,startMs:n,durMs:1100+Math.random()*500,color:o.kind==="mail"||o.kind==="message"?"#38bdf8":o.kind==="waiting"?"#f472b6":"#c084fc",label:o.label||""})}let e=Math.max(420,1300-(a.activityIntensity||0.4)*700);if(i&&t.length>1&&n-this.lastSynthPulseAt>e){this.lastSynthPulseAt=n;let o=Math.random()<0.38,c=1+Math.floor(Math.random()*(t.length-1)),r=t.length>2&&Math.random()<0.25,l=o?c:0,u=o?0:c;if(r)l=c,u=1+c%(t.length-1);this.pulses.push({fromIdx:l,toIdx:u,startMs:n,durMs:950+Math.random()*450,color:r?"#38bdf8":o?"#f0abfc":"#a855f7"})}this.pulses=this.pulses.filter((o)=>n-o.startMs<o.durMs)}renderStarfield(t,a,n,i,s,e,o,c=!1){t.clearRect(0,0,a,n);let r=a*0.5,l=c?n*0.85:n*0.46,u=t.createRadialGradient(r,l,4,r,l,Math.max(a,n)*0.72);u.addColorStop(0,`rgba(168, 85, 247, ${(0.22*e).toFixed(3)})`),u.addColorStop(0.42,`rgba(109, 40, 217, ${(0.14*e).toFixed(3)})`),u.addColorStop(0.75,`rgba(59, 7, 100, ${(0.08*e).toFixed(3)})`),u.addColorStop(1,"rgba(10, 4, 24, 0)"),t.fillStyle=u,t.fillRect(0,0,a,n);let v=0.5+0.5*Math.sin(o*0.0014),b=t.createRadialGradient(r+Math.cos(o*0.0005)*a*0.16,l+Math.sin(o*0.0007)*n*0.12,0,r,l,Math.max(a,n)*0.45);b.addColorStop(0,`rgba(232, 121, 249, ${(0.09*e*(0.7+v*0.4)).toFixed(3)})`),b.addColorStop(1,"rgba(124, 58, 237, 0)"),t.fillStyle=b,t.fillRect(0,0,a,n);let p=0.0095*s;t.lineCap="round";for(let h of i){let f=h.z;if(h.z-=p,h.z<=0.02){h.x=(Math.random()-0.5)*2,h.y=(Math.random()-0.5)*2,h.z=1;continue}let m=r+h.x/h.z*(a*0.44),g=l+h.y/h.z*(n*0.44),w=r+h.x/Math.min(1,f+p*1.8)*(a*0.44),k=l+h.y/Math.min(1,f+p*1.8)*(n*0.44);if(m<-40||m>a+40||g<-40||g>n+40){h.z=1;continue}let S=Math.min(1,(1-h.z)*1.25)*e*0.85;t.strokeStyle=`hsla(${h.hue}, 92%, 76%, ${S.toFixed(3)})`,t.lineWidth=Math.max(0.7,(1-h.z)*h.size*1.65),t.beginPath(),t.moveTo(w,k),t.lineTo(m,g),t.stroke()}}renderRailNodesAndArcs(t,a,n,i){if(!this.railNodesEl||!this.railArcCanvas||!this.railArcCtx)return;let s=t.map((p)=>`${p.id}:${p.title}:${p.status}`).join("|"),e=Math.max(t.length-1,n.activeSubagentCount||0);if(this.railHeaderEl)this.railHeaderEl.textContent=e===0?X(n):`${X(n)} · ${e} AGENT${e===1?"":"S"}`;if(s!==this.lastRenderKey){this.lastRenderKey=s,this.railNodesEl.textContent="";for(let p of t){let h=document.createElement("div");h.className=`t3bc-hyper-node${p.isLead?" is-lead":""} is-${p.status}`,h.dataset.nodeId=p.id;let f=document.createElement("span");f.className="t3bc-hyper-node-dot";let m=document.createElement("span");if(m.className="t3bc-hyper-node-label",m.textContent=p.title,h.append(f,m),p.detail)h.title=`${p.title}: ${p.detail}`;this.railNodesEl.appendChild(h)}}let o=this.panelEl.getBoundingClientRect(),c=Math.max(1,Math.round(o.width)),r=Math.max(1,Math.round(o.height)),l=Math.min(2,window.devicePixelRatio||1);if(this.railArcCanvas.width!==Math.round(c*l)||this.railArcCanvas.height!==Math.round(r*l))this.railArcCanvas.width=Math.round(c*l),this.railArcCanvas.height=Math.round(r*l);let u=this.railArcCtx;if(u.setTransform(l,0,0,l,0,0),u.clearRect(0,0,c,r),this.panelCollapsed||a.showInteractions===!1)return;let b=Array.from(this.railNodesEl.children).map((p)=>{let h=p.getBoundingClientRect();return{x:h.left-o.left+h.width*0.5,y:h.top-o.top+h.height*0.5}});for(let p of this.pulses){let h=b[p.fromIdx],f=b[p.toIdx];if(!h||!f)continue;let m=Math.min(1,(i-p.startMs)/p.durMs),g=(h.x+f.x)*0.5,w=Math.min(24,Math.max(12,Math.abs(f.x-h.x)*0.16)),k=Math.min(h.y,f.y)-w;u.strokeStyle=p.color,u.globalAlpha=Math.sin(m*Math.PI)*0.85,u.lineWidth=2,u.shadowColor=p.color,u.shadowBlur=6,u.beginPath(),u.moveTo(h.x,h.y),u.quadraticCurveTo(g,k,f.x,f.y),u.stroke();let S=1-m,E=S*S*h.x+2*S*m*g+m*m*f.x,H=S*S*h.y+2*S*m*k+m*m*f.y;u.globalAlpha=Math.min(1,Math.sin(m*Math.PI)*1.5),u.fillStyle="#ffffff",u.shadowColor=p.color,u.shadowBlur=10,u.beginPath(),u.arc(E,H,3,0,Math.PI*2),u.fill(),u.shadowBlur=0,u.globalAlpha=1}}renderStage(t,a,n,i,s){if(!this.stageCanvas||!this.stageCtx||this.panelCollapsed)return;let e=this.stageCanvas.getBoundingClientRect(),o=Math.max(1,Math.round(e.width)),c=Math.max(1,Math.round(e.height)),r=Math.min(2,window.devicePixelRatio||1);if(this.stageCanvas.width!==Math.round(o*r)||this.stageCanvas.height!==Math.round(c*r))this.stageCanvas.width=Math.round(o*r),this.stageCanvas.height=Math.round(c*r);let l=this.stageCtx;if(l.setTransform(r,0,0,r,0,0),this.renderStarfield(l,o,c,this.stageStars,i,Math.min(1,(a.opacity??0.72)+0.18),s),this.railHeaderEl){let v=Math.max(t.length-1,n.activeSubagentCount||0);this.railHeaderEl.textContent=`${X(n)} HYPERSPACE · ${v} AGENT${v===1?"":"S"} MEGACOOKING`}let u=t.map((v,b)=>{if(b===0)return{x:Math.min(92,o*0.14),y:c*0.58};let p=Math.max(1,t.length-1),h=p===1?0.5:(b-1)/(p-1),f=o*0.28+h*(o*0.64),m=Math.sin(s*0.003+b*1.4)*5,g=c*(b%2===1?0.44:0.72)+m;return{x:f,y:g}});if(a.showInteractions!==!1){let v=u[0];l.strokeStyle="rgba(192, 132, 252, 0.22)",l.lineWidth=1;for(let b=1;b<u.length;b++){let p=u[b];l.beginPath(),l.moveTo(v.x,v.y),l.quadraticCurveTo((v.x+p.x)*0.5,Math.min(v.y,p.y)-14,p.x,p.y),l.stroke()}for(let b of this.pulses){let p=u[b.fromIdx],h=u[b.toIdx];if(!p||!h)continue;let f=Math.min(1,(s-b.startMs)/b.durMs),m=(p.x+h.x)*0.5,g=Math.min(p.y,h.y)-22;l.strokeStyle=b.color,l.globalAlpha=Math.sin(f*Math.PI)*0.75,l.lineWidth=2,l.beginPath(),l.moveTo(p.x,p.y),l.quadraticCurveTo(m,g,h.x,h.y),l.stroke();let w=1-f,k=w*w*p.x+2*w*f*m+f*f*h.x,S=w*w*p.y+2*w*f*g+f*f*h.y;l.globalAlpha=1,l.fillStyle="#ffffff",l.shadowColor=b.color,l.shadowBlur=10,l.beginPath(),l.arc(k,S,3.2,0,Math.PI*2),l.fill(),l.shadowBlur=0}}l.font=`600 11px ${getComputedStyle(this.stageCanvas).fontFamily}`,l.textAlign="center";for(let v=0;v<t.length;v++){let b=t[v],{x:p,y:h}=u[v],f=Math.sin(s*0.008+v*1.7)*2,m=b.isLead?"#c084fc":b.status==="waiting"?"#f472b6":"#38bdf8";l.fillStyle=m,l.globalAlpha=0.24,l.beginPath(),l.arc(p,h+f,b.isLead?16:12,0,Math.PI*2),l.fill(),l.globalAlpha=1;let g=b.isLead?16:12,w=b.isLead?10:8;l.fillStyle="#d97757",l.fillRect(Math.round(p-g/2),Math.round(h-w/2+f-2),g,w),l.fillRect(Math.round(p-g/2+1),Math.round(h+w/2+f-2),2,3),l.fillRect(Math.round(p+g/2-3),Math.round(h+w/2+f-2),2,3),l.fillStyle="#140c1f",l.fillRect(Math.round(p-g/4-1),Math.round(h-2+f),2,2),l.fillRect(Math.round(p+g/4-1),Math.round(h-2+f),2,2),l.fillStyle="rgba(15, 8, 30, 0.85)";let k=Math.min(110,l.measureText(b.title).width+10);l.fillRect(Math.round(p-k/2),Math.round(h+11),Math.round(k),14),l.fillStyle="#f3e8ff",l.fillText(b.title,p,h+21)}}renderRibbon(t,a,n){if(!this.stageCanvas||!this.stageCtx)return;let i=this.stageCanvas.getBoundingClientRect(),s=Math.max(1,Math.round(i.width)),e=Math.max(1,Math.round(i.height)),o=Math.min(2,window.devicePixelRatio||1);if(this.stageCanvas.width!==Math.round(s*o)||this.stageCanvas.height!==Math.round(e*o))this.stageCanvas.width=Math.round(s*o),this.stageCanvas.height=Math.round(e*o);let c=this.stageCtx;if(c.setTransform(o,0,0,o,0,0),this.renderStarfield(c,s,e,this.stageStars,a*1.15,Math.min(1,(t.opacity??0.72)+0.15),n,!0),t.showInteractions!==!1)for(let r=0;r<4;r++){let l=(n*0.0009+r*0.27)%1,u=s-28-r*36,v=u-44,b=(u+v)*0.5,p=1-l,h=p*p*u+2*p*l*b+l*l*v,f=p*p*(e-6)+2*p*l*6+l*l*(e-6);c.fillStyle=r%2===0?"#e879f9":"#38bdf8",c.shadowColor=c.fillStyle,c.shadowBlur=7,c.beginPath(),c.arc(h,f,2.2,0,Math.PI*2),c.fill(),c.shadowBlur=0}}renderMatrixRain(t,a,n){let i=this.ensureRainCanvas(t);if(!i||!this.rainCtx)return;if(n-this.lastRainTick<55)return;this.lastRainTick=n;let s=t.getBoundingClientRect(),e=Math.max(1,Math.round(s.width)),o=Math.max(1,Math.round(s.height)),c=this.rainCtx,r=18,l=()=>{c.fillStyle="rgba(0, 0, 0, 0.11)",c.fillRect(0,0,e,o),c.font="13px ui-monospace, SFMono-Regular, Menlo, monospace";for(let u=0;u<this.rainDrops.length;u++){let v=this.rainDrops[u],b=Z[Math.floor(Math.random()*Z.length)],p=u*r+3,h=v.y;if(c.fillStyle=`rgba(180, 255, 200, ${Math.min(0.95,a*1.8).toFixed(3)})`,c.fillText(b,p,h),c.fillStyle=`rgba(0, 255, 102, ${Math.min(0.85,a*1.15).toFixed(3)})`,c.fillText(Z[Math.floor(Math.random()*Z.length)],p,h-14),v.y+=v.speed,v.y>o+30&&Math.random()>0.94)v.y=-20,v.speed=5+Math.random()*8}};if(i.width!==e||i.height!==o){i.width=e,i.height=o;let u=Math.ceil(e/r);this.rainDrops=Array.from({length:u},()=>({y:Math.random()*o,speed:5+Math.random()*8}));for(let v=0;v<14;v++)l();return}l()}update({pane:t,composerAnchor:a,config:n,state:i,nowMs:s,reducedMotion:e}){this.pane=t,this.composerAnchor=a;let o=n?.hyperspace||{},c=n?.effects||{},r=o.style||"backdrop-rail",l=Boolean(i.hyperspaceActive)&&r!=="off"&&!e,u=c.matrixRain||"auto";if(!e&&!l&&(u==="on"||u==="auto"&&Boolean(i.isMatrixTheme))&&t)this.renderMatrixRain(t,Number(c.matrixRainOpacity??0.24),s);else this.removeRainCanvas();if(!l||!t){this.removeBgCanvas(),this.removePanel();return}let b=Number(o.warpSpeed??1),p=c.intensityScaling!==!1?1+(i.activityIntensity||0)*1.35:1,h=b*p,f=Number(o.opacity??0.72);if(r==="backdrop-rail"){let g=this.ensureBgCanvas(t);if(g&&this.bgCtx){let w=t.getBoundingClientRect(),k=Math.max(1,Math.round(w.width)),S=Math.max(1,Math.round(w.height)),E=Math.min(1.5,window.devicePixelRatio||1);if(g.width!==Math.round(k*E)||g.height!==Math.round(S*E))g.width=Math.round(k*E),g.height=Math.round(S*E);this.bgCtx.setTransform(E,0,0,E,0,0),this.renderStarfield(this.bgCtx,k,S,this.stars,h,f,s)}}else this.removeBgCanvas();this.ensurePanel(a,r);let m=this.buildAgentNodes(i,Boolean(o.previewMode));if(this.ingestInteractions(m,i,s,!0),r==="backdrop-rail")this.renderRailNodesAndArcs(m,o,i,s);else if(r==="stage")this.renderStage(m,o,i,h,s);else if(r==="ribbon")this.renderRibbon(o,h,s)}destroy(){this.removeBgCanvas(),this.removeRainCanvas(),this.removePanel()}}var Nt='<svg viewBox="0 0 16 16" class="size-4 shrink-0" aria-hidden="true"><rect x="2" y="4" width="12" height="8" rx="1" fill="#d97757"/><rect x="0" y="7" width="2" height="3" fill="#d97757"/><rect x="14" y="7" width="2" height="3" fill="#d97757"/><rect x="3" y="12" width="2" height="2" fill="#bf5f3e"/><rect x="6" y="12" width="2" height="2" fill="#bf5f3e"/><rect x="9" y="12" width="2" height="2" fill="#bf5f3e"/><rect x="11" y="12" width="2" height="2" fill="#bf5f3e"/><rect x="4" y="6" width="2" height="2" fill="#18181b"/><rect x="10" y="6" width="2" height="2" fill="#18181b"/></svg>';function d(t,a={},n=[]){let i=document.createElement(t);for(let[s,e]of Object.entries(a)){if(e===void 0||e===null)continue;if(s==="className")i.className=e;else if(s==="text")i.textContent=e;else if(s==="html")i.innerHTML=e;else if(s.startsWith("on")&&typeof e==="function")i.addEventListener(s.slice(2).toLowerCase(),e);else if(s==="checked"||s==="disabled"||s==="value")i[s]=e;else i.setAttribute(s,String(e))}for(let s of Array.isArray(n)?n:[n]){if(s===null||s===void 0||s===!1)continue;i.appendChild(typeof s==="string"?document.createTextNode(s):s)}if(a.type==="range"){let s=()=>i.style.setProperty("--fill",`${(i.value-i.min)/(i.max-i.min)*100}%`);s(),i.addEventListener("input",s)}return i}var mt=()=>at(location).startsWith("/settings");function R(t,a){return d("section",{className:"t3bc-ns-section"},[d("h2",{className:"t3bc-ns-section-title",text:t}),d("div",{className:"t3bc-ns-card"},a)])}class lt{constructor({bridgeUrl:t,getConfig:a,setConfig:n,getCatalog:i,getState:s,sound:e}){this.bridgeUrl=t,this.getConfig=a,this.setConfig=n,this.getCatalog=i,this.getState=s,this.sound=e,this.navBtn=null,this.panelEl=null,this.nativeActive=null,this.active=!1,this.subtab="wardrobe",this.wardrobeSlot="hat",this.saveTimer=null,this.toastMsg="",this.toastTimer=null,this.previewCanvas=null,this.previewRaf=null,this.pluginStatus=null}openNativeTab(){if(!mt()){if(location.hash.startsWith("#/"))location.hash="#/settings/appearance";else history.pushState({},"","/settings/appearance"),window.dispatchEvent(new PopStateEvent("popstate"));setTimeout(()=>this.activateTab(),280);return}this.activateTab()}scanAndMount(){if(!mt()){if(this.active)this.deactivateTab();return}let t=document.querySelector('[data-settings-section="/settings/appearance"]');if(!t)return;let a=t.parentElement?.parentElement||t.parentElement;if(!a)return;if(!document.querySelector('[data-t3bc-settings-nav="true"]')){let n=document.createElement(t.parentElement?.tagName==="LI"?"li":"div");n.className=t.parentElement?.className||"",n.setAttribute("data-t3bc-settings-nav-item","true");let i=document.createElement("button");if(i.type="button",i.className=t.className,i.setAttribute("data-t3bc-settings-nav","true"),i.setAttribute("data-settings-section","/settings/busy-clawd"),i.innerHTML=`${Nt}<span class="truncate">Busy Clawd</span>`,i.addEventListener("click",(e)=>{e.preventDefault(),e.stopPropagation(),this.activateTab()}),n.appendChild(i),t.parentElement&&t.parentElement.parentNode===a)t.parentElement.insertAdjacentElement("afterend",n);else a.appendChild(n);this.navBtn=i;let s=t.closest("nav");if(s&&!s.dataset.t3bcHooked)s.dataset.t3bcHooked="1",s.addEventListener("click",(e)=>{let o=e.target instanceof Element?e.target.closest("[data-settings-section]"):null;if(o&&o.getAttribute("data-settings-section")!=="/settings/busy-clawd")this.deactivateTab()})}if(this.active&&(!this.panelEl||!this.panelEl.isConnected))this.activateTab()}findSettingsContentHost(){let t=document.querySelector('nav [data-settings-section="/settings/appearance"]')?.closest("nav");if(!t)return null;let a=t.parentElement;if(!a)return null;let n=Array.from(a.children).find((s)=>s!==t);if(!n)return null;let i=Array.from(n.children).find((s)=>s.tagName!=="HEADER");return{contentCol:n,header:n.querySelector("header"),bodyWrap:i}}activateTab(){let t=this.findSettingsContentHost();if(!t||!t.bodyWrap)return;this.active=!0,t.contentCol.dataset.t3bcActive="";let a=document.querySelector('nav [data-settings-section="/settings/appearance"]')?.closest("nav");if(a){for(let i of a.querySelectorAll("[data-settings-section]"))if(i.getAttribute("data-settings-section")==="/settings/busy-clawd")i.setAttribute("aria-current","page"),i.setAttribute("data-active","true");else if(i.hasAttribute("aria-current"))this.nativeActive={item:i,dataActive:i.getAttribute("data-active")},i.removeAttribute("aria-current"),i.removeAttribute("data-active")}let n=t.header?.querySelector('[aria-current="page"], .truncate');if(n){if(!n.dataset.t3bcOrigText)n.dataset.t3bcOrigText=n.textContent;n.textContent="Busy Clawd"}for(let i of Array.from(t.bodyWrap.children))if(i.id!=="t3bc-native-settings-panel")i.dataset.t3bcPrevDisplay??=i.style.display,i.style.display="none";if(!this.panelEl||!this.panelEl.isConnected)this.panelEl=document.createElement("div"),this.panelEl.id="t3bc-native-settings-panel",this.panelEl.className="t3bc-ns-root",t.bodyWrap.appendChild(this.panelEl);this.panelEl.style.display="flex",this.refreshPluginStatus(),this.renderPanel()}deactivateTab(){if(this.active=!1,this.previewRaf)cancelAnimationFrame(this.previewRaf),this.previewRaf=null;if(this.panelEl)this.panelEl.style.display="none";let t=this.findSettingsContentHost();if(t)delete t.contentCol.dataset.t3bcActive;if(t?.bodyWrap){for(let i of Array.from(t.bodyWrap.children))if(i.dataset.t3bcPrevDisplay!==void 0)i.style.display=i.dataset.t3bcPrevDisplay,delete i.dataset.t3bcPrevDisplay}let a=t?.header?.querySelector("[data-t3bc-orig-text]");if(a)a.textContent=a.dataset.t3bcOrigText,delete a.dataset.t3bcOrigText;let n=document.querySelector('[data-t3bc-settings-nav="true"]');if(n)n.removeAttribute("aria-current"),n.removeAttribute("data-active");if(this.nativeActive){let{item:i,dataActive:s}=this.nativeActive;if(i.setAttribute("aria-current","page"),s!==null)i.setAttribute("data-active",s);this.nativeActive=null}}showToast(t){this.toastMsg=t;let a=this.panelEl?.querySelector(".t3bc-ns-toast");if(a)a.textContent=t,a.classList.add("is-show");if(this.toastTimer)clearTimeout(this.toastTimer);this.toastTimer=setTimeout(()=>{this.toastMsg="";let n=this.panelEl?.querySelector(".t3bc-ns-toast");if(n)n.classList.remove("is-show")},2400)}async refreshPluginStatus(){try{let t=await fetch(`${this.bridgeUrl}/api/plugin-status`);if(t.ok){if(this.pluginStatus=await t.json(),this.active&&this.subtab==="plugin")this.renderPanel()}}catch{}}commitConfig(t,{immediate:a=!1,rerender:n=!0}={}){let i=structuredClone(this.getConfig());if(t(i),this.setConfig(i),n&&this.active)this.renderPanel();let s=async()=>{try{await fetch(`${this.bridgeUrl}/api/config`,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(this.getConfig())})}catch{}};if(this.saveTimer)clearTimeout(this.saveTimer);if(a)s();else this.saveTimer=setTimeout(s,140)}async applyColorThemeAndLook(t){let n=this.getCatalog()?.crews?.find((s)=>s.id===t.crew);this.commitConfig((s)=>{s.base=t.base,s.crew=t.crew||"",s.fx=t.fx||"none",s.him=n?{...n.him}:{},s.minis=n?n.minis.map((e)=>({...e})):[{},{},{},{},{}]},{immediate:!0,rerender:!0});let i=t.id==="default"?"t3-code":t.themeId;this.showToast(`Switching T3 color theme to "${i}"...`);try{if((await fetch(`${this.bridgeUrl}/api/activate-theme`,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({themeId:i,preset:t.id})})).ok)this.showToast(`Applied "${t.name.replace(/^Busy Clawd:\s*/i,"")}" color theme + look!`);else this.showToast("Updated Clawd outfit live")}catch{this.showToast("Updated Clawd outfit live")}}startPreviewLoop(t){if(this.previewRaf)cancelAnimationFrame(this.previewRaf);this.previewCanvas=t;let a=t.getContext("2d"),n=0,i=(s)=>{if(!this.active||!t.isConnected)return;if(s-n>=65){n=s;let e=window.__T3BC_ENGINE__,o=this.getConfig();if(e&&a){let c=e.everyoneFrom({him:o.him||{},minis:o.minis||[{},{},{},{},{}]}),r=Math.floor(s/120),l=[0,1].map((p)=>({id:p+1,look:p,wears:c.minis[p]||{},age:40+r+p*7,place:p})),u=e.frame("command",r,Number(o.computer)||0,{act:"command",t:r},{helpers:l,room:2,most:e.MOST_HELPERS},0,void 0,r%40===0,{outfit:c.him}),v=e.WIDTH+2*e.HELPER_WIDTH,b=2;if(t.width!==v*2||t.height!==e.HEIGHT*2)t.width=v*2,t.height=e.HEIGHT*2;a.clearRect(0,0,t.width,t.height);for(let[p,h,f,m,g]of u)a.fillStyle=e.remapSpriteColor?e.remapSpriteColor(g,o.fx||"none"):g,a.fillRect(Math.round(p*2),Math.round(h*2),Math.max(1,Math.round(f*2)),Math.max(1,Math.round(m*2)))}}this.previewRaf=requestAnimationFrame(i)};this.previewRaf=requestAnimationFrame(i)}renderToggleRow(t,a,n,i){let s=d("input",{type:"checkbox",checked:Boolean(n),onChange:(e)=>i(e.target.checked)});return d("label",{className:"t3bc-ns-row"},[d("div",{className:"t3bc-ns-row-text"},[d("div",{className:"t3bc-ns-row-title",text:t}),a?d("div",{className:"t3bc-ns-row-desc",text:a}):null]),d("span",{className:"t3bc-ns-switch"},[s,d("span",{className:"t3bc-ns-slider"})])])}renderSegment(t,a,n){return d("div",{className:"t3bc-ns-seg"},t.map((i)=>d("button",{type:"button",className:`t3bc-ns-seg-btn${a===i.id?" is-active":""}`,text:i.label,onClick:()=>n(i.id)})))}renderWardrobeTab(t,a){let n=d("div",{className:"t3bc-ns-stack"}),i=d("canvas",{className:"t3bc-ns-preview-canvas"}),s=R("Preview",[d("div",{className:"t3bc-ns-preview-card"},[d("div",{className:"t3bc-ns-preview-info"},[d("div",{className:"t3bc-ns-row-desc",text:"Clawd works on any T3 Code theme. Outfit changes apply right away."}),d("div",{className:"t3bc-ns-btn-row"},[d("button",{type:"button",className:"t3bc-ns-btn",text:"Use stock T3 Code theme",onClick:async()=>{if((await fetch(`${this.bridgeUrl}/api/activate-theme`,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({themeId:"t3-code"})})).ok)this.showToast("Switched to stock T3 Code theme (Clawd keeps rendering via plugin!)")}}),d("button",{type:"button",className:"t3bc-ns-btn",text:"Clear outfit",onClick:()=>this.commitConfig((r)=>{r.him={},r.crew=""},{immediate:!0})})])]),i])]);n.appendChild(s),this.startPreviewLoop(i);let e=a?.presets||[];n.appendChild(R("Color themes",[d("div",{className:"t3bc-ns-row-desc",text:"Switch T3 Code to one of these palettes and dress Clawd to match, or keep the theme you already use."}),d("div",{className:"t3bc-ns-preset-grid"},e.map((r)=>d("button",{type:"button",className:`t3bc-ns-preset${t.base===r.base?" is-active":""}`,onClick:()=>this.applyColorThemeAndLook(r)},[d("span",{className:`t3bc-ns-swatch is-${r.id}`}),d("div",{},[d("div",{className:"t3bc-ns-preset-name",text:r.id==="default"?"Stock T3 Code":r.name.replace("Busy Clawd: ","")}),d("div",{className:"t3bc-ns-preset-meta",text:r.id==="matrix"?"Terracotta Clawd · Matrix Coat + Shades":`Pure color · FX: ${r.fx}`})])])))]));let o=[{id:"hat",label:`Hats (${a?.hat?.length||0})`},{id:"clothes",label:`Clothes (${a?.clothes?.length||0})`},{id:"accessory",label:`Accessories (${a?.accessory?.length||0})`},{id:"crews",label:`Crews (${a?.crews?.length||0})`}],c=d("div",{className:"t3bc-ns-chip-grid"});if(this.wardrobeSlot==="crews")for(let r of a?.crews||[])c.appendChild(d("button",{type:"button",className:`t3bc-ns-chip${t.crew===r.id?" is-active":""}`,text:r.name,onClick:()=>this.commitConfig((l)=>{l.crew=r.id,l.him={...r.him},l.minis=r.minis.map((u)=>({...u}))},{immediate:!0})}));else{let r=this.wardrobeSlot;c.appendChild(d("button",{type:"button",className:`t3bc-ns-chip${!t.him?.[r]?" is-active":""}`,text:"None",onClick:()=>this.commitConfig((l)=>{delete l.him[r],l.crew=""},{immediate:!0})}));for(let l of a?.[r]||[])c.appendChild(d("button",{type:"button",className:`t3bc-ns-chip${t.him?.[r]===l.id?" is-active":""}`,text:l.name,onClick:()=>this.commitConfig((u)=>{u.him[r]=l.id,u.crew=""},{immediate:!0})}))}return n.appendChild(R("Wardrobe",[this.renderSegment(o,this.wardrobeSlot,(r)=>{this.wardrobeSlot=r,this.renderPanel()}),c])),n.appendChild(R("Placement and desk",[d("div",{className:"t3bc-ns-field"},[d("span",{className:"t3bc-ns-label",text:"Composer position"}),this.renderSegment([{id:"right",label:"Right"},{id:"center",label:"Center"},{id:"left",label:"Left"}],t.position||"right",(r)=>this.commitConfig((l)=>{l.position=r},{immediate:!0}))]),d("div",{className:"t3bc-ns-field"},[d("span",{className:"t3bc-ns-label",text:`Scale: ${t.size||100}%`}),d("input",{type:"range",min:"60",max:"160",step:"5",value:String(t.size||100),onInput:(r)=>this.commitConfig((l)=>{l.size=Number(r.target.value)},{rerender:!1}),onChange:(r)=>this.commitConfig((l)=>{l.size=Number(r.target.value)},{immediate:!0})})]),d("div",{className:"t3bc-ns-field"},[d("span",{className:"t3bc-ns-label",text:"Sprite color FX"}),this.renderSegment([{id:"none",label:"Natural"},{id:"blue-team",label:"Blue Team"},{id:"red-team",label:"Red Team"},{id:"hacked",label:"Hacked Glitch"}],t.fx||"none",(r)=>this.commitConfig((l)=>{l.fx=r},{immediate:!0}))]),d("div",{className:"t3bc-ns-field"},[d("span",{className:"t3bc-ns-label",text:"Desk / Computer"}),this.renderSegment((a?.computers||[]).map((r)=>({id:r.id,label:r.name})),Number(t.computer)||0,(r)=>this.commitConfig((l)=>{l.computer=r},{immediate:!0}))])])),n}renderTickerTab(t,a){let n=t.ticker||{},i=d("div",{className:"t3bc-ns-stack"});i.appendChild(R("Status ticker",[this.renderToggleRow("Enable status ticker","Shows Claude-style live status quips and token usage on all T3 Code themes.",n.enabled!==!1,(c)=>this.commitConfig((r)=>{r.ticker.enabled=c},{immediate:!0})),d("div",{className:"t3bc-ns-field"},[d("span",{className:"t3bc-ns-label",text:"Placement"}),this.renderSegment([{id:"top-left",label:"Top left"},{id:"below-bar",label:"Below composer"},{id:"floating-hud",label:"Floating"},{id:"hidden",label:"Hidden"}],n.placement==="bottom-bar"?"below-bar":n.placement||"top-left",(c)=>this.commitConfig((r)=>{r.ticker.placement=c},{immediate:!0}))]),this.renderToggleRow("Show live tokens in / out","Displays ↓ in · ↑ out token counts (or context used / max when providers omit split counts).",n.showTokens!==!1,(c)=>this.commitConfig((r)=>{r.ticker.showTokens=c},{immediate:!0})),this.renderToggleRow("Show elapsed turn timer","Displays a live ticking duration clock while an agent turn is active.",n.showElapsed!==!1,(c)=>this.commitConfig((r)=>{r.ticker.showElapsed=c},{immediate:!0})),d("div",{className:"t3bc-ns-field"},[d("span",{className:"t3bc-ns-label",text:`Quip rotation speed: ${Number(n.rotateSec??4.5).toFixed(1)}s`}),d("input",{type:"range",min:"1.5",max:"15",step:"0.5",value:String(n.rotateSec??4.5),onChange:(c)=>this.commitConfig((r)=>{r.ticker.rotateSec=Number(c.target.value)},{immediate:!0})})])]));let s=d("input",{type:"text",className:"t3bc-ns-input",placeholder:'Add a custom quip (e.g. "Megacooking...", "Pwn-compiling...")'}),e=()=>{let c=s.value.trim();if(!c)return;s.value="",this.commitConfig((r)=>{if(!r.ticker.customQuips.includes(c))r.ticker.customQuips.unshift(c)},{immediate:!0})};s.addEventListener("keydown",(c)=>{if(c.key==="Enter")c.preventDefault(),e()});let o=d("div",{className:"t3bc-ns-quip-list"});if((n.customQuips||[]).length===0)o.appendChild(d("span",{className:"t3bc-ns-row-desc",text:"No custom quips added yet. Using built-in defaults."}));else for(let c of n.customQuips)o.appendChild(d("span",{className:"t3bc-ns-quip-pill"},[d("span",{text:c}),d("button",{type:"button",className:"t3bc-ns-quip-del",text:"×",title:"Remove quip",onClick:()=>this.commitConfig((r)=>{r.ticker.customQuips=r.ticker.customQuips.filter((l)=>l!==c)},{immediate:!0})})]));return i.appendChild(R("Custom quips",[d("div",{className:"t3bc-ns-input-row"},[s,d("button",{type:"button",className:"t3bc-ns-btn is-primary",text:"Add",onClick:e})]),o,this.renderToggleRow("Exclude default quips",`Only cycle through your custom entries above (hides the ${a?.defaultQuips?.length||32} built-in Claude-style quips).`,Boolean(n.excludeDefaults),(c)=>this.commitConfig((r)=>{r.ticker.excludeDefaults=c},{immediate:!0}))])),i}renderHyperspaceTab(t){let a=t.hyperspace||{},n=this.getState()||{},i=d("div",{className:"t3bc-ns-stack"});return i.appendChild(R("Hyperspace",[d("div",{className:"t3bc-ns-field"},[d("span",{className:"t3bc-ns-label",text:"Look"}),this.renderSegment([{id:"backdrop-rail",label:"Backdrop and rail"},{id:"stage",label:"Stage"},{id:"ribbon",label:"Ribbon"},{id:"off",label:"Off"}],a.style||"backdrop-rail",(s)=>this.commitConfig((e)=>{e.hyperspace.style=s},{immediate:!0}))]),d("div",{className:"t3bc-ns-field"},[d("span",{className:"t3bc-ns-label",text:"When it appears"}),this.renderSegment([{id:"ultracode-workflow",label:"Ultracode and workflows"},{id:"auto",label:"Any 2+ agents too"},{id:"always",label:"Always"}],a.trigger,(s)=>this.commitConfig((e)=>{e.hyperspace.trigger=s},{immediate:!0}))]),this.renderToggleRow("Show live agent-to-agent interaction beams","Draws glowing neon arcs and flying data packets between collaborating agents.",a.showInteractions!==!1,(s)=>this.commitConfig((e)=>{e.hyperspace.showInteractions=s},{immediate:!0})),this.renderToggleRow("Preview","Simulates a 5-agent Ultracode hyperspace workflow on your active chat so you can preview styles immediately.",Boolean(a.previewMode),(s)=>{if(this.commitConfig((e)=>{e.hyperspace.previewMode=s},{immediate:!0}),s&&this.sound)this.sound.play("hyperspace",this.getConfig())}),d("div",{className:"t3bc-ns-field"},[d("span",{className:"t3bc-ns-label",text:`Hyperspace glow opacity: ${Math.round((a.opacity??0.72)*100)}%`}),d("input",{type:"range",min:"0.2",max:"1",step:"0.05",value:String(a.opacity??0.72),onChange:(s)=>this.commitConfig((e)=>{e.hyperspace.opacity=Number(s.target.value)},{immediate:!0})})]),d("div",{className:"t3bc-ns-field"},[d("span",{className:"t3bc-ns-label",text:`Warp starfield speed: ${Number(a.warpSpeed??1).toFixed(1)}x`}),d("input",{type:"range",min:"0.4",max:"2.5",step:"0.1",value:String(a.warpSpeed??1),onChange:(s)=>this.commitConfig((e)=>{e.hyperspace.warpSpeed=Number(s.target.value)},{immediate:!0})})])])),i.appendChild(R(`Subagents (${n.activeSubagentCount||0} active in this thread)`,[this.renderToggleRow("Show helper mini Clawds","Spawn animated helper minis next to Clawd for active subagents.",t.showMinis!==!1,(s)=>this.commitConfig((e)=>{e.showMinis=s},{immediate:!0})),d("div",{className:"t3bc-ns-field"},[d("span",{className:"t3bc-ns-label",text:"Max visible minis before overflow"}),this.renderSegment([1,2,3,4].map((s)=>({id:s,label:`${s} mini${s>1?"s":""}`})),Number(t.maxMinis)||4,(s)=>this.commitConfig((e)=>{e.maxMinis=s},{immediate:!0}))]),d("div",{className:"t3bc-ns-field"},[d("span",{className:"t3bc-ns-label",text:"When there are more agents than minis"}),this.renderSegment([{id:"swarm",label:"Swarm"},{id:"compact",label:"Compact"},{id:"badge",label:"Badge only"}],t.overflowMode||"swarm",(s)=>this.commitConfig((e)=>{e.overflowMode=s},{immediate:!0}))])])),i}renderEffectsTab(t,a){let n=t.effects||{},i=d("div",{className:"t3bc-ns-stack"});i.appendChild(R("Animations",[this.renderToggleRow("Show Busy Clawd","Turns Clawd, the ticker and all effects on or off.",n.enabled!==!1,(e)=>this.commitConfig((o)=>{o.effects.enabled=e},{immediate:!0})),this.renderToggleRow("Flying paper planes & data packets","Clawd throws pixel-art paper planes that land on helper minis laptops when delegating or messaging.",n.paperPlanes!==!1,(e)=>this.commitConfig((o)=>{o.effects.paperPlanes=e},{immediate:!0})),this.renderToggleRow("Full idle life, silly thinking & arrival portals","Rotates all 27 upstream idle antics, 6 silly thinking animations, and 9 arrival entrances.",n.idleLife!==!1,(e)=>this.commitConfig((o)=>{o.effects.idleLife=e},{immediate:!0})),this.renderToggleRow("Interactive clickable Clawd & hover status card","Click Clawd to pet for pixel heart/cheer reactions; hover to inspect live tokens and active subagents.",n.interactive!==!1,(e)=>this.commitConfig((o)=>{o.effects.interactive=e},{immediate:!0})),this.renderToggleRow("Turn-complete pixel confetti & fireworks","Celebrates finished runs and workflows with confetti bursts and Clawd cheer animations.",n.celebrations!==!1,(e)=>this.commitConfig((o)=>{o.effects.celebrations=e},{immediate:!0})),this.renderToggleRow("Live intensity scaling & typing sparks","Typing sparks, animation cadence, and hyperspace warp speed scale with active tools and subagents.",n.intensityScaling!==!1,(e)=>this.commitConfig((o)=>{o.effects.intensityScaling=e},{immediate:!0}))])),i.appendChild(R("Matrix rain",[d("div",{className:"t3bc-ns-field"},[d("span",{className:"t3bc-ns-label",text:"When it appears"}),this.renderSegment([{id:"auto",label:"Matrix theme only"},{id:"on",label:"Always"},{id:"off",label:"Off"}],n.matrixRain||"auto",(e)=>this.commitConfig((o)=>{o.effects.matrixRain=e},{immediate:!0}))]),d("div",{className:"t3bc-ns-field"},[d("span",{className:"t3bc-ns-label",text:`Digital rain opacity: ${Math.round((n.matrixRainOpacity??0.24)*100)}%`}),d("input",{type:"range",min:"0.06",max:"0.6",step:"0.02",value:String(n.matrixRainOpacity??0.24),onChange:(e)=>this.commitConfig((o)=>{o.effects.matrixRainOpacity=Number(e.target.value)},{immediate:!0})})])])),i.appendChild(R("Sounds",[this.renderToggleRow("Enable soft chiptune sound cues","Off by default. Plays gentle Web Audio retro blips on turn completion, subagent spawns, and petting.",Boolean(n.sound),(e)=>this.commitConfig((o)=>{o.effects.sound=e},{immediate:!0})),d("div",{className:"t3bc-ns-field"},[d("span",{className:"t3bc-ns-label",text:`Volume: ${Math.round((n.soundVolume??0.25)*100)}%`}),d("input",{type:"range",min:"0.05",max:"1",step:"0.05",value:String(n.soundVolume??0.25),onChange:(e)=>this.commitConfig((o)=>{o.effects.soundVolume=Number(e.target.value)},{immediate:!0})})]),d("div",{className:"t3bc-ns-btn-row"},[d("button",{type:"button",className:"t3bc-ns-btn",text:"Test done chime",onClick:()=>this.sound?.playForced("done",Number(n.soundVolume??0.25))}),d("button",{type:"button",className:"t3bc-ns-btn",text:"Test spawn blip",onClick:()=>this.sound?.playForced("spawn",Number(n.soundVolume??0.25))})])]));let s=d("select",{className:"t3bc-ns-select",onChange:(e)=>this.commitConfig((o)=>{o.idle=e.target.value},{immediate:!0})},[d("option",{value:"default",text:"Auto-rotate all 27 idles (Recommended)"}),d("option",{value:"stand",text:"Stand still & blink only"}),...(a?.idles||[]).map((e)=>d("option",{value:e.id,text:`Pin: ${e.name}`}))]);return s.value=t.idle||"default",i.appendChild(R("Idle animation",[d("div",{},[s])])),i}renderPluginTab(){let t=this.pluginStatus,a=d("div",{className:"t3bc-ns-stack"});return a.appendChild(R("Startup plugin",[d("div",{className:"t3bc-ns-row-desc",text:"Loaded via a user-level NODE_OPTIONS launcher shim. Never modifies app.asar or system packages, scrubs NODE_OPTIONS before T3 Code spawns child shells, and survives every T3 Code update."}),d("div",{className:"t3bc-ns-kv"},[d("div",{text:`Hook status: ${t?t.installed?"Installed & Active":"Not Installed (running via bridge/launch)":"Checking..."}`}),d("div",{text:`Local bridge: ${this.bridgeUrl}`}),t?.paths?.wrapperBin?d("div",{text:`Wrapper: ${t.paths.wrapperBin}`}):null,t?.paths?.desktopOverride?d("div",{text:`Desktop entry: ${t.paths.desktopOverride}`}):null]),d("div",{className:"t3bc-ns-btn-row"},[d("button",{type:"button",className:"t3bc-ns-btn is-primary",text:t?.installed?"Reinstall startup hook":"Install startup hook",onClick:async()=>{if((await fetch(`${this.bridgeUrl}/api/plugin-hook`,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({action:"install"})})).ok)this.showToast("Update-proof startup hook installed!"),this.refreshPluginStatus()}}),d("button",{type:"button",className:"t3bc-ns-btn is-danger",text:"Uninstall hook",onClick:async()=>{if((await fetch(`${this.bridgeUrl}/api/plugin-hook`,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({action:"uninstall"})})).ok)this.showToast("Startup hook removed."),this.refreshPluginStatus()}})])])),a}renderPanel(){if(!this.panelEl||!this.active)return;if(this.previewRaf)cancelAnimationFrame(this.previewRaf),this.previewRaf=null;let t=this.getConfig(),a=this.getCatalog(),n=[{id:"wardrobe",label:"Wardrobe"},{id:"ticker",label:"Ticker"},{id:"hyperspace",label:"Hyperspace"},{id:"effects",label:"Animations"},{id:"plugin",label:"Plugin"}],i=this.panelEl.querySelector(".t3bc-ns-scroll"),s=i?.dataset.subtab===this.subtab?i.scrollTop:0;this.panelEl.textContent="";let e=d("div",{className:"t3bc-ns-top"},[d("div",{className:"t3bc-ns-tabs"},n.map((r)=>d("button",{type:"button",className:`t3bc-ns-tab${this.subtab===r.id?" is-active":""}`,text:r.label,onClick:()=>{this.subtab=r.id,this.renderPanel()}}))),d("div",{className:`t3bc-ns-toast${this.toastMsg?" is-show":""}`,text:this.toastMsg})]),o;if(this.subtab==="wardrobe")o=this.renderWardrobeTab(t,a);else if(this.subtab==="ticker")o=this.renderTickerTab(t,a);else if(this.subtab==="hyperspace")o=this.renderHyperspaceTab(t);else if(this.subtab==="effects")o=this.renderEffectsTab(t,a);else o=this.renderPluginTab();let c=d("div",{className:"t3bc-ns-scroll","data-subtab":this.subtab},[d("div",{className:"t3bc-ns-inner"},[o])]);this.panelEl.append(e,c),c.scrollTop=s}}var Mt=`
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
  font-size: 0.75rem;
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
  font-size: 0.75rem;
}
.t3bc-hc-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  margin-bottom: 4px;
}
.t3bc-hc-tag {
  font-size: 10px;
  padding: 1px 6px;
  border-radius: 999px;
  background: color-mix(in srgb, var(--primary, #346bf1) 20%, transparent);
  color: var(--foreground, #f4f4f6);
}
.t3bc-hc-meta {
  font-size: 0.75rem;
  color: var(--muted-foreground, #8c8c99);
  margin-bottom: 8px;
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
  font-size: 0.75rem;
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
  font-size: 0.75rem;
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
  font-size: 0.75rem;
  line-height: 1.35;
  font-variant-numeric: tabular-nums;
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
  font-size: 0.75rem;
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
  font-size: 0.75rem;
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
/* T3's page actions ("Restore device defaults") reset T3 Code, not Clawd: keep only Close. */
[data-t3bc-active] > header > div:last-child > :not(:last-child) { display: none; }
.t3bc-ns-root {
  display: flex;
  flex-direction: column;
  flex: 1 1 auto;
  min-height: 0;
  color: var(--foreground);
  font-size: 0.875rem;
  line-height: 1.25rem;
}
.t3bc-ns-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  padding: 8px 20px;
  border-bottom: 1px solid var(--border);
  flex-wrap: wrap;
}
.t3bc-ns-tabs {
  display: flex;
  gap: 4px;
  flex-wrap: wrap;
}
.t3bc-ns-tab {
  border: 0;
  background: transparent;
  color: var(--muted-foreground);
  height: 28px;
  padding: 0 10px;
  border-radius: var(--control-radius, 0.5rem);
  font-size: 0.875rem;
  font-weight: 500;
  cursor: pointer;
}
.t3bc-ns-tab:hover { color: var(--foreground); }
.t3bc-ns-tab.is-active {
  background: var(--accent);
  color: var(--foreground);
}
.t3bc-ns-toast {
  font-size: 0.75rem;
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
  scrollbar-gutter: stable both-edges;
  padding: 24px 24px 48px;
}
.t3bc-ns-inner {
  max-width: 848px;
  margin: 0 auto;
}
.t3bc-ns-stack {
  display: flex;
  flex-direction: column;
  gap: 32px;
}
.t3bc-ns-card {
  border: 1px solid color-mix(in oklab, var(--border) 60%, transparent);
  background: color-mix(in oklab, var(--card) 40%, transparent);
  border-radius: 0.75rem;
}
.t3bc-ns-card > * { padding: 12px 16px; }
.t3bc-ns-card > * + * { border-top: 1px solid color-mix(in oklab, var(--border) 60%, transparent); }
.t3bc-ns-section { display: flex; flex-direction: column; gap: 10px; }
.t3bc-ns-section-title { padding: 0 16px; font-size: 1rem; line-height: 1.75rem; font-weight: 600; }
.t3bc-ns-preview-card {
  display: flex;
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
  gap: 32px;
  cursor: pointer;
}
.t3bc-ns-row-text { flex: 1 1 auto; }
.t3bc-ns-row-title { font-weight: 500; }
.t3bc-ns-row-desc { font-size: 0.75rem; line-height: 1.125rem; color: var(--muted-foreground); }
.t3bc-ns-row-title + .t3bc-ns-row-desc { margin-top: 4px; }
.t3bc-ns-switch {
  position: relative;
  width: 30px;
  height: 18px;
  flex: 0 0 30px;
}
.t3bc-ns-switch input { opacity: 0; width: 0; height: 0; }
.t3bc-ns-slider {
  position: absolute;
  inset: 0;
  border-radius: 999px;
  background: var(--input);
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
  background: var(--muted-foreground);
  transition: transform 150ms;
}
.t3bc-ns-switch input:checked + .t3bc-ns-slider {
  background: var(--primary);
}
.t3bc-ns-switch input:checked + .t3bc-ns-slider::after {
  background: var(--background);
  transform: translateX(12px);
}
.t3bc-ns-switch input:focus-visible + .t3bc-ns-slider { outline: 2px solid var(--ring); outline-offset: 1px; }
.t3bc-ns-field {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px 32px;
  flex-wrap: wrap;
}
.t3bc-ns-label {
  font-weight: 500;
  font-variant-numeric: tabular-nums;
}
.t3bc-ns-root input[type="range"] {
  appearance: none;
  width: 148px;
  height: 6px;
  border-radius: 999px;
  background: linear-gradient(to right, var(--primary) var(--fill), var(--input) var(--fill));
  cursor: pointer;
}
.t3bc-ns-root input[type="range"]::-webkit-slider-thumb {
  appearance: none;
  width: 16px;
  height: 16px;
  border-radius: 50%;
  background: var(--background);
  border: 2px solid var(--primary);
}
.t3bc-ns-seg {
  display: flex;
  gap: 6px;
  flex-wrap: wrap;
}
.t3bc-ns-seg-btn {
  border: 1px solid var(--input);
  border-radius: var(--control-radius, 0.5rem);
  background: var(--secondary);
  color: var(--foreground);
  min-height: 28px;
  padding: 0 10px;
  font-size: 0.875rem;
  cursor: pointer;
}
.t3bc-ns-seg-btn.is-active {
  background: color-mix(in oklab, var(--primary) 16%, transparent);
  border-color: var(--ring);
  color: var(--foreground);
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
  border: 1px solid var(--border);
  background: transparent;
  color: var(--foreground);
  border-radius: 0.75rem;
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
.t3bc-ns-preset-name { font-weight: 500; }
.t3bc-ns-preset-meta { font-size: 0.75rem; line-height: 1rem; color: var(--muted-foreground); }
.t3bc-ns-chip-grid {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}
.t3bc-ns-chip {
  border: 1px solid var(--input);
  border-radius: var(--control-radius, 0.5rem);
  background: var(--secondary);
  color: var(--foreground);
  min-height: 24px;
  padding: 0 8px;
  font-size: 0.75rem;
  font-weight: 500;
  cursor: pointer;
}
.t3bc-ns-chip.is-active {
  background: color-mix(in oklab, var(--primary) 16%, transparent);
  border-color: var(--ring);
  color: var(--foreground);
}
.t3bc-ns-input-row {
  display: flex;
  gap: 8px;
}
.t3bc-ns-input,
.t3bc-ns-select {
  flex: 1 1 auto;
  height: 28px;
  border: 1px solid var(--input);
  background: var(--secondary);
  color: var(--foreground);
  border-radius: var(--control-radius, 0.5rem);
  padding: 0 9px;
  font-size: 0.875rem;
}
.t3bc-ns-select { width: 100%; }
.t3bc-ns-select option { background: var(--popover); color: var(--foreground); }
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
  font-size: 0.75rem;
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
  border: 1px solid var(--input);
  border-radius: var(--control-radius, 0.5rem);
  background: var(--secondary);
  color: var(--foreground);
  height: 28px;
  padding: 0 10px;
  font-size: 0.875rem;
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
  font-family: var(--font-mono);
  font-size: 0.75rem;
  color: var(--muted-foreground);
  overflow-wrap: anywhere;
}
`;function At(t,a){let n=!1,i=null,s=0;if(t){if(t.querySelector('[data-pending-user-input-options], [data-thread-now-line="true"] svg.lucide-user-exclamation'))n=!0,i="shielded";else if(t.querySelector("[data-streaming]"))n=!0,i="reply";else if(t.querySelector('[data-timeline-row-kind="working"], [data-timeline-row-kind="thinking"], [data-timeline-row-kind="work-live"], [data-thread-now-line="true"] svg.lucide-circle-dashed')||a?.querySelector('button[aria-label="Stop generation"], button[aria-label="Stopping"]'))n=!0,i="think";let c=t.querySelectorAll('[data-v2-item-type="subagent"]:is([aria-description="Running"],[aria-description="Waiting"],[aria-description="Queued"])').length,r=document.querySelectorAll('[data-testid="thread-subagents-panel"] .bg-info').length,l=Boolean(t.querySelector('[data-thread-now-line="true"] svg.lucide-circle-dashed'));s=Math.max(c,r,l?1:0)}let o=(getComputedStyle(document.documentElement).getPropertyValue("--t3bc-theme-tag")||"").replace(/["'\s]/g,"")==="matrix";return{workingDom:n,sceneDom:i,domSubagentCount:s,isMatrixCss:o}}function Rt(){if(typeof window>"u")return;if(typeof window.__T3BC_DESTROY__==="function")try{window.__T3BC_DESTROY__()}catch{}if(window.__T3BC_PLUGIN_V1__)return;window.__T3BC_PLUGIN_V1__=!0;let t=!1,a=null,n=null,i=null,s=(window.__T3BC_BRIDGE_URL__||"http://127.0.0.1:4193").replace(/\/+$/,"");if(!document.getElementById("t3bc-plugin-style")){let C=document.createElement("style");C.id="t3bc-plugin-style",C.textContent=Mt,document.head.appendChild(C)}let e={themeId:"t3-busy-clawd",base:"t3-code",fx:"none",him:{},minis:[{},{},{},{},{}],idle:"default",computer:0,size:100,position:"right",showMinis:!0,maxMinis:4,overflowMode:"swarm",ticker:{enabled:!0,placement:"top-left",showTokens:!0,showElapsed:!0,rotateSec:4.5,excludeDefaults:!1,customQuips:[]},hyperspace:{style:"backdrop-rail",trigger:"ultracode-workflow",opacity:0.72,warpSpeed:1,showInteractions:!0,previewMode:!1},effects:{enabled:!0,paperPlanes:!0,idleLife:!0,interactive:!0,celebrations:!0,intensityScaling:!0,matrixRain:"auto",matrixRainOpacity:0.24,sound:!1,soundVolume:0.25}},o=null,c={working:!1,scene:"idle",toolLabel:"Standing by",startedAt:null,activeSubagentCount:0,totalActiveSubagents:0,activeSubagents:[],tokens:{},workflows:[],interactions:[],ultracode:!1,activityIntensity:0,activeThemeId:null},r=c,l=it(location),u={...r,hyperspaceActive:!1,isMatrixTheme:!1},v=new nt,b=new st,p=new ot,h=null,f=new rt({sound:v,onOpenSettings:()=>h?.openNativeTab(),onToggleHyperspacePreview:()=>{e={...e,hyperspace:{...e.hyperspace,previewMode:!e.hyperspace?.previewMode}},fetch(`${s}/api/config`,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(e)}).catch(()=>{})}});h=new lt({bridgeUrl:s,getConfig:()=>e,setConfig:(C)=>{e=C,m()},getCatalog:()=>o,getState:()=>u,sound:v});function m(){if(e?.effects?.enabled===!1)delete document.documentElement.dataset.t3bcPlugin;else document.documentElement.dataset.t3bcPlugin="1"}m(),fetch(`${s}/api/state`).then((C)=>C.ok?C.json():null).then((C)=>{if(C?.config){if(e=C.config,m(),h.active)h.renderPanel()}}).catch(()=>{}),fetch(`${s}/api/catalog`).then((C)=>C.ok?C.json():null).then((C)=>{if(C){if(o=C,h.active)h.renderPanel()}}).catch(()=>{});let g=null;function w(){try{g=new EventSource(`${s}/api/events`),g.addEventListener("config",(C)=>{try{let M=JSON.parse(C.data);if(M&&typeof M==="object"){if(e=M,m(),h.active)h.renderPanel()}}catch{}}),g.onerror=()=>{try{g.close()}catch{}if(!t)i=setTimeout(w,4000)}}catch{}}w();let k=!1;async function S(){if(t||document.hidden||k)return;k=!0;let C=l;try{let M=await fetch(`${s}/api/telemetry?threadId=${encodeURIComponent(C??"")}`);if(M.ok){let O=await M.json();if(C===l)r=O}}catch{}if(k=!1,C!==l)S()}S(),n=setInterval(S,750);let E=new MutationObserver(()=>{if(!t)h.scanAndMount()});E.observe(document.body,{childList:!0,subtree:!0});let H=window.matchMedia("(prefers-reduced-motion: reduce)"),V=!1;function z(C){if(t)return;if(!document.hidden){let M=it(location);if(M!==l)l=M,r={...c,activeThemeId:r.activeThemeId},S();let O=document.querySelector("[data-chat-canvas]")||document.querySelector("[data-side-chat-pane]"),W=O?.querySelector('[data-chat-composer-form="true"]')||document.querySelector('[data-chat-composer-form="true"]'),j=W?.closest('[data-slot="composer-host"] > div')||W?.parentElement||null,q=At(O,W),N=Math.max(Number(r.activeSubagentCount)||0,q.domSubagentCount),Q=Boolean(r.working||q.workingDom),Y=q.sceneDom==="shielded"?"shielded":r.working?r.scene:q.sceneDom||r.scene||"idle",F=pt(e?.hyperspace||{},{...r,working:Q,activeSubagentCount:N});if(F&&!V)v.play("hyperspace",e);V=F;let J=Boolean(q.isMatrixCss||r.activeThemeId==="matrix");u={...r,threadId:l,working:Q,scene:Y,activeSubagentCount:N,ultracode:r.ultracode||Boolean(e?.hyperspace?.previewMode),hyperspaceActive:F,isMatrixTheme:J,celebrating:C<f.celebrateUntil};let U=Boolean(H.matches);if(e?.effects?.enabled===!1)f.unmount(),b.unmount(),p.destroy();else f.update({composerAnchor:j,config:e,state:u,nowMs:C,reducedMotion:U}),b.update({pane:O,composerAnchor:j,composerForm:W,config:e,state:u,nowMs:C}),p.update({pane:O,composerAnchor:j,config:e,state:u,nowMs:C,reducedMotion:U});h.scanAndMount()}if(!t)a=requestAnimationFrame(z)}a=requestAnimationFrame(z),window.__T3BC_DESTROY__=()=>{if(t=!0,a)cancelAnimationFrame(a);if(n)clearInterval(n);if(i)clearTimeout(i);try{g?.close()}catch{}try{E.disconnect()}catch{}try{f.unmount()}catch{}try{b.unmount()}catch{}try{p.destroy()}catch{}try{h.deactivateTab()}catch{}for(let C of document.querySelectorAll('[data-t3bc-settings-nav-item="true"], #t3bc-native-settings-panel'))C.remove();delete document.documentElement.dataset.t3bcPlugin,delete window.__T3BC_PLUGIN_V1__,delete window.__T3BC_DESTROY__},window.__T3BC_RUNTIME__={getConfig:()=>e,getState:()=>u,openSettings:()=>h.openNativeTab(),pet:()=>f.hitEl?.click(),destroy:()=>window.__T3BC_DESTROY__?.()}}Rt();})();
