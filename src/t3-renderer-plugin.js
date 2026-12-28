(()=>{class J{constructor(){this.ctx=null}ensureCtx(){if(typeof window>"u")return null;let t=window.AudioContext||window.webkitAudioContext;if(!t)return null;if(!this.ctx)try{this.ctx=new t}catch{return null}if(this.ctx.state==="suspended")this.ctx.resume().catch(()=>{});return this.ctx}tone(t,a,i,e,n="triangle",s=null){let o=this.ensureCtx();if(!o)return;let c=o.currentTime+a,r=o.createOscillator(),l=o.createGain();if(r.type=n,r.frequency.setValueAtTime(t,c),s)r.frequency.exponentialRampToValueAtTime(s,c+i);l.gain.setValueAtTime(0.0001,c),l.gain.linearRampToValueAtTime(Math.max(0.01,Math.min(0.4,e*0.25)),c+0.012),l.gain.exponentialRampToValueAtTime(0.0001,c+i),r.connect(l),l.connect(o.destination),r.start(c),r.stop(c+i+0.02)}play(t,a){if(!a?.effects?.sound)return;let i=Number(a.effects.soundVolume??0.25);this.playForced(t,i)}playForced(t,a=0.25){try{if(t==="done")this.tone(523.25,0,0.09,a,"triangle"),this.tone(659.25,0.08,0.09,a,"triangle"),this.tone(783.99,0.16,0.16,a,"triangle");else if(t==="spawn")this.tone(440,0,0.07,a*0.85,"sine",660);else if(t==="approval")this.tone(659.25,0,0.1,a,"sine"),this.tone(523.25,0.11,0.14,a,"sine");else if(t==="pet")this.tone(740,0,0.06,a*0.9,"triangle",988),this.tone(988,0.06,0.08,a*0.8,"triangle",1175);else if(t==="hyperspace")this.tone(220,0,0.26,a*0.7,"sawtooth",880)}catch{}}}var bt=["Clauding...","Megacooking...","Orchestrating...","Reticulating...","Synthesizing...","Percolating...","Spelunking...","Architecting...","Choreographing...","Noodling...","Concocting...","Pondering...","Tinkering...","Crunching...","Weaving...","Hyperspacing...","Scheming...","Wrangling...","Simmering...","Manifesting...","Delegating...","Calibrating...","Unravelling...","Juggling...","Refactoring...","Shipping...","Quantumizing...","Marinating...","Compiling...","Beaming...","Brewing...","Vibing..."];function B(t){if(typeof t!=="number"||!Number.isFinite(t)||t<0)return null;if(t>=1e6)return`${(t/1e6).toFixed(2).replace(/\.?0+$/,"")}M`;if(t>=1000)return`${(t/1000).toFixed(t>=1e5?0:1).replace(/\.0$/,"")}k`;return String(Math.round(t))}function gt(t,a){if(!t||!Number.isFinite(t))return"";let i=Math.max(0,Math.floor((a-t)/1000)),e=Math.floor(i/60),n=i%60;return e>0?`${e}:${String(n).padStart(2,"0")}`:`${n}s`}function xt(t){let a=Array.isArray(t?.customQuips)?t.customQuips.map((i)=>String(i??"").trim()).filter(Boolean):[];if(t?.excludeDefaults)return a.length>0?a:["Working..."];return[...a,...bt]}class K{constructor(){this.el=null,this.dotEl=null,this.quipEl=null,this.tokEl=null,this.timeEl=null,this.placement=null,this.mountHost=null,this.quipIndex=0,this.lastRotateAt=0,this.localWorkStart=null,this.wasWorking=!1}ensureElement(){if(this.el)return this.el;let t=document.createElement("div");t.className="t3bc-ticker",t.setAttribute("data-t3bc-ticker","true");let a=document.createElement("span");a.className="t3bc-ticker-dot";let i=document.createElement("span");i.className="t3bc-ticker-quip",i.textContent="Ready";let e=document.createElement("span");e.className="t3bc-ticker-sep",e.textContent="·";let n=document.createElement("span");n.className="t3bc-ticker-tokens";let s=document.createElement("span");return s.className="t3bc-ticker-time",t.append(a,i,e,n,s),this.el=t,this.dotEl=a,this.quipEl=i,this.sepEl=e,this.tokEl=n,this.timeEl=s,t}unmount(){if(this.el&&this.el.parentNode)this.el.parentNode.removeChild(this.el);this.mountHost=null,this.placement=null}findBottomBarMount(t){if(!t)return null;let a=t.querySelector("[data-chat-provider-model-picker]")||t.querySelector('[data-chat-provider-unavailable="true"]');if(a){let i=a.parentElement,e=i?.parentElement;if(e&&e!==t)return{container:e,before:i};if(i)return{container:i,before:a}}return{container:t,before:null}}ensureMounted(t,a,i,e){let n=this.ensureElement();if(!t||!i||e==="hidden")return this.unmount(),!1;if(n.dataset.placement=e,e==="bottom-bar"){let s=this.findBottomBarMount(i);if(!s||!s.container)return!1;if(this.el.parentNode!==s.container||this.placement!==e){if(s.before&&s.before.parentNode===s.container)s.container.insertBefore(n,s.before);else s.container.prepend(n);this.mountHost=s.container,this.placement=e}return!0}if(e==="top-left"){let s=a||i;if(!s)return!1;if(this.el.parentNode!==s||this.placement!==e)s.appendChild(n),this.mountHost=s,this.placement=e;return!0}if(e==="floating-hud"){if(this.el.parentNode!==t||this.placement!==e)t.appendChild(n),this.mountHost=t,this.placement=e;return!0}return!1}update({pane:t,composerAnchor:a,composerForm:i,config:e,state:n,nowMs:s}){let o=e?.ticker||{},c=o.enabled===!1?"hidden":o.placement||"bottom-bar";if(c==="hidden"||!t||!i){this.unmount();return}if(!this.ensureMounted(t,a,i,c))return;let r=Boolean(n.working),l=Date.now();if(r&&!this.wasWorking){let v=n.startedAt?Date.parse(n.startedAt):NaN;this.localWorkStart=Number.isFinite(v)?v:l,this.lastRotateAt=0}else if(r&&n.startedAt){let v=Date.parse(n.startedAt);if(Number.isFinite(v))this.localWorkStart=v}else if(!r)this.localWorkStart=null;this.wasWorking=r;let p=xt(o),x=Math.max(1500,(Number(o.rotateSec)||4.5)*1000);if(r&&s-this.lastRotateAt>=x)if(this.lastRotateAt=s,p.length>1)this.quipIndex=(this.quipIndex+1)%p.length;else this.quipIndex=0;let m=p[this.quipIndex%p.length]||"Clauding...",h=this.el;if(h.dataset.working=r?"1":"0",h.dataset.hyperspace=n.hyperspaceActive?"1":"0",h.dataset.scene=n.scene||"idle",r)if(n.scene==="shielded")this.quipEl.textContent="Awaiting input...";else if(n.scene==="stuck")this.quipEl.textContent="Retrying...";else this.quipEl.textContent=m;else if(n.celebrating)this.quipEl.textContent="Cooked!";else this.quipEl.textContent="Idle";let u="",g=[n.toolLabel||(r?m:"Ready")],f=n.tokens||{};if(o.showTokens!==!1){let v=B(f.inputTokens),C=B(f.outputTokens),b=B(f.usedTokens),k=B(f.maxTokens);if(v&&C){if(u=`↓${v} ↑${C}`,g.push(`Input: ${f.inputTokens.toLocaleString()} tokens`),typeof f.cachedInputTokens==="number"&&f.cachedInputTokens>0)g.push(`Cached: ${f.cachedInputTokens.toLocaleString()} tokens`);g.push(`Output: ${f.outputTokens.toLocaleString()} tokens`)}else if(b&&k){let S=f.maxTokens>0?Math.round(f.usedTokens/f.maxTokens*100):0;u=`${b}/${k} (${S}%)`,g.push(`Context: ${f.usedTokens.toLocaleString()} / ${f.maxTokens.toLocaleString()} (${S}%)`)}else if(b)u=`${b} tok`,g.push(`Tokens: ${f.usedTokens.toLocaleString()}`)}if(u)this.tokEl.textContent=u,this.tokEl.style.display="",this.sepEl.style.display="";else this.tokEl.textContent="",this.tokEl.style.display="none",this.sepEl.style.display="none";if(o.showElapsed!==!1&&r&&this.localWorkStart){let v=gt(this.localWorkStart,l);this.timeEl.textContent=v,this.timeEl.style.display=v?"":"none"}else this.timeEl.textContent="",this.timeEl.style.display="none";if(n.activeSubagentCount>0)g.push(`Active subagents: ${n.activeSubagentCount}`);h.title=g.join(`
`)}}class Y{constructor({sound:t,onOpenSettings:a,onToggleHyperspacePreview:i}){this.sound=t,this.onOpenSettings=a,this.onToggleHyperspacePreview=i,this.hostEl=null,this.wrapEl=null,this.canvas=null,this.ctx=null,this.hitEl=null,this.badgeEl=null,this.tooltipEl=null,this.startedAt=performance.now(),this.lastFrameAt=0,this.lastThreadId=null,this.arrival=null,this.activeIdle=null,this.nextIdleAt=performance.now()+4500,this.thinkStartMs=null,this.activeSilly=null,this.nextSillyAt=0,this.planes=[],this.helperReads=new Map,this.lastPlaneAt=0,this.lastSubCount=0,this.wasWorking=!1,this.workBeganAt=0,this.celebrateUntil=0,this.celebrateCheer=0,this.petUntil=0,this.petCount=0,this.particles=[],this.hoverVisible=!1,this.hoverHideTimer=null,this.lastTooltipUpdate=0,this.lastSparkAt=0}getEngine(){return typeof window<"u"?window.__T3BC_ENGINE__:null}triggerArrival(t,a){let i=this.getEngine();if(!i||!i.ARRIVALS?.length)return;if(a?.effects?.idleLife===!1)return;let e=Math.floor(Math.random()*i.ARRIVALS.length);this.arrival={which:e,startMs:t}}spawnParticles(t,a,i,e=14){let n={confetti:["#d97757","#a855f7","#38bdf8","#00ff66","#fbbf24","#f472b6","#ffffff"],pet:["#fb7185","#f472b6","#fde047","#f9a8d4","#ffffff"],spark:["#38bdf8","#c084fc","#fde047","#00ff66","#ffffff"]},s=n[t]||n.spark;for(let o=0;o<e;o++){let c=t==="spark"?-Math.PI*(0.25+Math.random()*0.5):-Math.PI*(0.1+Math.random()*0.8),r=t==="confetti"?1.4+Math.random()*2.8:t==="pet"?0.7+Math.random()*1.4:0.9+Math.random()*1.6;this.particles.push({x:a+(Math.random()-0.5)*20,y:i+(Math.random()-0.5)*8,vx:Math.cos(c)*r,vy:Math.sin(c)*r-(t==="confetti"?1:0.4),color:s[o%s.length],size:t==="confetti"?3:t==="pet"?4:2,life:0,maxLife:t==="confetti"?42+Math.random()*24:t==="pet"?34+Math.random()*16:16+Math.random()*10,kind:t})}}launchPaperPlane(t,a,i){let e=this.getEngine();if(!e||a<=0)return;let n=Math.floor(Math.random()*a),s=e.computerAt(i||0),o=e.thrownFrom?e.thrownFrom(s.place,!1):[16,26],c=e.fliesFor?e.fliesFor(n):7.5+n*1.2;this.planes.push({to:n+1,place:n,startMs:t,flies:c,from:o,isDiving:!1})}ensureMounted(t,a){if(!t)return this.unmount(),!1;if(!this.wrapEl){let e=document.createElement("div");e.className="t3bc-live-stage",e.setAttribute("data-t3bc-stage","true");let n=document.createElement("canvas");n.className="t3bc-live-canvas";let s=document.createElement("button");s.type="button",s.className="t3bc-clawd-hit",s.setAttribute("aria-label","Pet Busy Clawd or view live status");let o=document.createElement("div");o.className="t3bc-overflow-badge",o.style.display="none";let c=document.createElement("div");c.className="t3bc-hover-card",c.style.display="none",s.addEventListener("click",(p)=>{if(p.preventDefault(),p.stopPropagation(),this.latestConfig?.effects?.interactive===!1)return;let x=performance.now();this.petCount++,this.petUntil=x+1800,this.celebrateCheer=this.petCount%4;let m=this.canvas?this.canvas.width:128;if(this.spawnParticles("pet",m-42,42,12),this.sound)this.sound.play("pet",this.latestConfig)});let r=()=>{if(this.latestConfig?.effects?.interactive===!1)return;if(this.hoverHideTimer)clearTimeout(this.hoverHideTimer);this.hoverVisible=!0,c.style.display="block",this.renderTooltip(this.latestState,this.latestConfig)},l=()=>{if(this.hoverHideTimer)clearTimeout(this.hoverHideTimer);this.hoverHideTimer=setTimeout(()=>{this.hoverVisible=!1,c.style.display="none"},220)};s.addEventListener("mouseenter",r),s.addEventListener("mouseleave",l),c.addEventListener("mouseenter",r),c.addEventListener("mouseleave",l),e.append(o,n,s,c),this.wrapEl=e,this.canvas=n,this.ctx=n.getContext("2d"),this.hitEl=s,this.badgeEl=o,this.tooltipEl=c}if(this.wrapEl.parentNode!==t){if(getComputedStyle(t).position==="static")t.style.position="relative";t.appendChild(this.wrapEl),this.hostEl=t,this.triggerArrival(performance.now(),a)}let i=a?.position||"right";return this.wrapEl.dataset.position=i,!0}unmount(){if(this.wrapEl&&this.wrapEl.parentNode)this.wrapEl.parentNode.removeChild(this.wrapEl);this.hostEl=null}renderTooltip(t,a){if(!this.tooltipEl||!this.hoverVisible||!t)return;let i=t.tokens||{},e=B(i.inputTokens),n=B(i.outputTokens),s=B(i.usedTokens),o=B(i.maxTokens),c=e&&n?`↓ ${e} in · ↑ ${n} out`:s&&o?`${s} / ${o} ctx`:s?`${s} tokens`:"No token data yet",r=Array.isArray(t.activeSubagents)?t.activeSubagents:[],l=Boolean(a?.hyperspace?.previewMode);this.tooltipEl.textContent="";let p=document.createElement("div");p.className="t3bc-hc-head";let x=document.createElement("strong");x.textContent=t.working?t.toolLabel||"Working":"Busy Clawd";let m=document.createElement("span");m.className="t3bc-hc-tag",m.textContent=t.scene||"idle",p.append(x,m);let h=document.createElement("div");if(h.className="t3bc-hc-meta",h.textContent=`${c} · ${r.length} active subagent${r.length===1?"":"s"}`,this.tooltipEl.append(p,h),r.length>0){let C=document.createElement("div");C.className="t3bc-hc-subs";for(let b of r.slice(0,5)){let k=document.createElement("div");k.className="t3bc-hc-sub";let S=document.createElement("span");S.className=`t3bc-hc-dot is-${b.status||"running"}`;let M=document.createElement("span");M.textContent=b.title||b.id,k.append(S,M),C.appendChild(k)}if(r.length>5){let b=document.createElement("div");b.className="t3bc-hc-more",b.textContent=`+${r.length-5} more running`,C.appendChild(b)}this.tooltipEl.appendChild(C)}let u=document.createElement("div");u.className="t3bc-hc-actions";let g=document.createElement("button");g.type="button",g.className="t3bc-hc-btn",g.textContent="Pet",g.addEventListener("click",(C)=>{C.stopPropagation(),this.hitEl?.click()});let f=document.createElement("button");f.type="button",f.className=`t3bc-hc-btn${l?" is-on":""}`,f.textContent=l?"Hyperspace: On":"Preview Hyperspace",f.addEventListener("click",(C)=>{C.stopPropagation(),this.onToggleHyperspacePreview?.()});let v=document.createElement("button");v.type="button",v.className="t3bc-hc-btn is-primary",v.textContent="Settings",v.addEventListener("click",(C)=>{C.stopPropagation(),this.hoverVisible=!1,this.tooltipEl.style.display="none",this.onOpenSettings?.()}),u.append(g,f,v),this.tooltipEl.appendChild(u)}resolveOutfit(t,a){let i={...t?.him||{}},e=Array.isArray(t?.minis)?[0,1,2,3,4].map((n)=>({...t.minis[n]||{}})):[{},{},{},{},{}];return a.everyoneFrom?a.everyoneFrom({him:i,minis:e}):{him:i,minis:e}}update({composerAnchor:t,config:a,state:i,nowMs:e,reducedMotion:n}){this.latestConfig=a,this.latestState=i;let s=this.getEngine();if(!s||!t||a?.effects?.enabled===!1){this.unmount();return}if(!this.ensureMounted(t,a))return;if(i.threadId&&this.lastThreadId&&i.threadId!==this.lastThreadId)this.triggerArrival(e,a);if(i.threadId)this.lastThreadId=i.threadId;let o=a.effects||{},c=Boolean(i.working),r=Math.max(0,Number(i.activeSubagentCount)||0);if(c&&!this.wasWorking)this.workBeganAt=e,this.activeIdle=null,this.arrival=null;else if(!c&&this.wasWorking){let w=e-this.workBeganAt;if(o.celebrations!==!1&&w>1200){this.celebrateUntil=e+3400,this.celebrateCheer=Math.floor(Math.random()*(s.CHEER?.turns?.length||1));let y=this.canvas?this.canvas.width:128;if(this.spawnParticles("confetti",y-44,34,24),this.sound)this.sound.play("done",a)}}this.wasWorking=c;let l=a.showMinis===!1?0:Math.max(1,Math.min(4,Number(a.maxMinis)||4)),p=a.overflowMode||"swarm",x=p==="badge"?Math.min(1,l):l,m=Math.min(x,r),h=r>x&&x>0;if(r>this.lastSubCount&&r>0){if(o.paperPlanes!==!1&&m>0)this.launchPaperPlane(e,m,a.computer);if(this.sound)this.sound.play("spawn",a)}if(this.lastSubCount=r,o.paperPlanes!==!1&&m>0&&(c||i.hyperspaceActive)&&e-this.lastPlaneAt>(i.hyperspaceActive?2800:5200))this.lastPlaneAt=e,this.launchPaperPlane(e,m,a.computer);let u=c||this.particles.length>0||this.planes.length>0||this.arrival!==null||e<this.celebrateUntil||e<this.petUntil,g=n?250:u?33:80;if(e-this.lastFrameAt<g)return;if(this.lastFrameAt=e,this.hoverVisible&&e-this.lastTooltipUpdate>700)this.lastTooltipUpdate=e,this.renderTooltip(i,a);let f=Math.max(50,Math.min(200,Number(a.size)||100))/100,C=Boolean(t.closest("[data-side-chat-pane]"))?0.78:1,b=s.WIDTH+m*s.HELPER_WIDTH,k=s.HEIGHT,S=2,M=Math.round(b*4/3*f*C),P=Math.round(k*4/3*f*C),O=26,D=b*S,q=(k+O)*S;if(this.canvas.width!==D||this.canvas.height!==q)this.canvas.width=D,this.canvas.height=q;let W=Math.round(P*((k+O)/k));this.canvas.style.width=`${M}px`,this.canvas.style.height=`${W}px`;let F=Math.round(s.WIDTH*4/3*f*C);if(this.hitEl.style.width=`${F}px`,this.hitEl.style.height=`${P}px`,this.hitEl.style.pointerEvents=o.interactive===!1?"none":"auto",h){let w=r-x;this.badgeEl.textContent=p==="badge"?`×${r}`:`+${w} (${r})`,this.badgeEl.style.display="inline-flex"}else this.badgeEl.style.display="none";let G=o.intensityScaling!==!1?1+(i.activityIntensity||0)*0.45:1,z=(e-this.startedAt)/100*G,N=Math.floor(z),U=Number.isInteger(Number(a.computer))?Math.max(0,Math.min(s.COMPUTERS-1,Number(a.computer))):0,et=this.resolveOutfit(a,s),at=[],it=[],j=100;for(let w=0;w<m;w++){let y=this.helperReads.get(w),E;if(y){let T=(e-y.startMs)/100,I=s.READS?.[y.how]??13;if(T<I)E={how:y.how,age:T,t:T};else this.helperReads.delete(w)}if(at.push({id:w+1,look:w,wears:et.minis[w]||{},age:40+N+w*7,place:w,isBlinking:(N+w*19)%74===0,...E?{reads:E}:{}}),h&&p!=="badge"){let T=w<2?[0,1]:[w%2];for(let I of T)it.push({id:j++,of:w+1,age:20+N+j*5,seat:I,isBlinking:(N+j*11)%63===0})}}let Q=[];for(let w of this.planes){let y=(e-w.startMs)/100,E=s.landsAt?s.landsAt(w):4+w.flies;if(y>=E){if(w.place<m&&!this.helperReads.has(w.place))this.helperReads.set(w.place,{how:"page",startMs:e})}else Q.push({...w,t:y})}this.planes=this.planes.filter((w)=>{let y=(e-w.startMs)/100,E=s.landsAt?s.landsAt(w):4+w.flies;return y<E});let A=i.scene||"idle",X=e<this.celebrateUntil||e<this.petUntil,st=h&&p==="swarm"&&s.swarmOf?s.swarmOf(0,r,N):void 0,ct={helpers:at,tiny:it,room:m,most:s.MOST_HELPERS,...st?{swarm:st}:{}},L={outfit:et.him,...Q.length>0?{planes:Q}:{}},_=A,H,V,dt=N%62===0;if(this.arrival&&!c&&!X){let w=s.ARRIVALS[this.arrival.which],y=(e-this.arrival.startMs)/33.3;if(w&&y<w.lasts)_="idle",L.arriving={which:this.arrival.which,t:y};else this.arrival=null}else if(X&&!c)_="done",L.cheer=this.celebrateCheer;else if(A==="think"){if(!this.thinkStartMs)this.thinkStartMs=e,this.nextSillyAt=e+4500+Math.random()*4000;if(o.idleLife!==!1&&s.SILLIES?.length){if(!this.activeSilly&&e>=this.nextSillyAt)this.activeSilly={which:Math.floor(Math.random()*s.SILLIES.length),startMs:e};if(this.activeSilly){let w=s.SILLIES[this.activeSilly.which],y=(e-this.activeSilly.startMs)/100;if(w&&y<w.lasts)L.silly={which:this.activeSilly.which,t:y,into:1};else this.activeSilly=null,this.nextSillyAt=e+6000+Math.random()*5000}}H={act:"code",t:18},L.aloft=1}else if(this.thinkStartMs=null,this.activeSilly=null,A==="idle"){let w=a.idle&&a.idle!=="default"?a.idle:null;if(w==="none"||w==="stand")V=void 0;else if(w){let y=s.IDLES.findIndex((E)=>E.id===w);if(y>=0){let E=s.IDLES[y];V={which:y,t:Math.floor(z)%E.lasts,into:1,free:0}}}else if(o.idleLife!==!1&&s.IDLES?.length){if(!this.activeIdle&&e>=this.nextIdleAt)this.activeIdle={which:Math.floor(Math.random()*s.IDLES.length),startMs:e};if(this.activeIdle){let y=s.IDLES[this.activeIdle.which],E=(e-this.activeIdle.startMs)/100;if(y&&E<y.lasts)V={which:this.activeIdle.which,t:E,into:1,free:0};else this.activeIdle=null,this.nextIdleAt=e+3200+Math.random()*4800}}}else if(A==="swarm")_="team",H={act:"team",t:N};else if(A==="plan")_="think",H={act:"plan",t:N},L.aloft=0;else if(A==="shielded")H={act:"shield",t:N,before:{act:"command",t:16}};else if(A==="compact")L.press={n:1,p:N%s.ROUND,up:1,sat:1};else if(A==="sleep")L.cap=1,L.aloft=1;else if(A==="mouse")H={act:"mouse",t:N,way:0},L.mouse=0;else if(["command","code","read","web","reply","team","stuck"].includes(A))H={act:A,t:N};if(o.intensityScaling!==!1&&c&&["command","code","reply","team","swarm"].includes(A)&&e-this.lastSparkAt>Math.max(180,750-(i.activityIntensity||0.3)*520))this.lastSparkAt=e,this.spawnParticles("spark",D-34,q-22,2+Math.round((i.activityIntensity||0)*3));let ht=s.frame(_,X?Math.floor((e-(this.celebrateUntil>e?this.celebrateUntil-3400:this.petUntil-1800))/95)%16:N,U,H,ct,0,V,dt,L),R=this.ctx;R.clearRect(0,0,D,q);let nt=a.fx||"none",pt=O*S,ut=nt==="hacked"&&N%47===0;for(let[w,y,E,T,I]of ht){let mt=s.remapSpriteColor?s.remapSpriteColor(I,nt):I,rt=Math.round(w*S),ft=Math.round(y*S)+pt;if(ut&&y>=14&&y<=24)rt+=4;R.fillStyle=mt,R.fillRect(rt,ft,Math.max(1,Math.round(E*S)),Math.max(1,Math.round(T*S)))}if(this.particles.length>0){let w=[];for(let y of this.particles){if(y.life++,y.x+=y.vx,y.y+=y.vy,y.vy+=y.kind==="pet"?-0.025:0.085,y.life>=y.maxLife)continue;w.push(y);let E=Math.max(0,1-y.life/y.maxLife);if(R.globalAlpha=E,R.fillStyle=y.color,y.kind==="pet"){let T=Math.round(y.x),I=Math.round(y.y);R.fillRect(T-3,I-2,2,2),R.fillRect(T+1,I-2,2,2),R.fillRect(T-4,I,8,2),R.fillRect(T-2,I+2,4,2),R.fillRect(T-1,I+4,2,1)}else R.fillRect(Math.round(y.x),Math.round(y.y),y.size,y.size)}R.globalAlpha=1,this.particles=w}}}var vt=[{id:"sim-arch",title:"Architect",status:"running",model:"opus",progress:"Designing state graph"},{id:"sim-code",title:"Code Writer",status:"running",model:"sonnet",progress:"Patching renderer"},{id:"sim-test",title:"Test Runner",status:"running",model:"codex",progress:"Verifying Chromium DOM"},{id:"sim-sec",title:"Sec Auditor",status:"waiting",model:"gemini",progress:"Scanning diffs"},{id:"sim-ui",title:"FX Painter",status:"running",model:"neon",progress:"Tuning warp shaders"}];function ot(t,a=18){let i=String(t||"Agent").replace(/\s+/g," ").trim();return i.length>a?i.slice(0,a-1)+"…":i}class Z{constructor(){this.pane=null,this.composerAnchor=null,this.bgCanvas=null,this.bgCtx=null,this.stars=[],this.rainCanvas=null,this.rainCtx=null,this.rainDrops=[],this.lastRainTick=0,this.panelEl=null,this.panelStyle=null,this.panelCollapsed=!1,this.stageCanvas=null,this.stageCtx=null,this.railArcCanvas=null,this.railArcCtx=null,this.railNodesEl=null,this.railHeaderEl=null,this.stageStars=[],this.pulses=[],this.seenInteractionIds=new Set,this.lastSynthPulseAt=0,this.lastRenderKey=""}initStars(t=130){let a=[];for(let i=0;i<t;i++)a.push({x:(Math.random()-0.5)*2,y:(Math.random()-0.5)*2,z:Math.random(),hue:Math.random()<0.72?275+Math.random()*30:Math.random()<0.5?310+Math.random()*20:195+Math.random()*20,size:0.8+Math.random()*1.6});return a}ensureBgCanvas(t){if(!t)return null;if(!this.bgCanvas){let a=document.createElement("canvas");a.className="t3bc-hyperspace-bg",a.setAttribute("aria-hidden","true"),this.bgCanvas=a,this.bgCtx=a.getContext("2d"),this.stars=this.initStars(140)}if(this.bgCanvas.parentNode!==t){if(getComputedStyle(t).position==="static")t.style.position="relative";t.prepend(this.bgCanvas)}return this.bgCanvas}removeBgCanvas(){if(this.bgCanvas&&this.bgCanvas.parentNode)this.bgCanvas.parentNode.removeChild(this.bgCanvas)}ensureRainCanvas(t){if(!t)return null;if(!this.rainCanvas){let a=document.createElement("canvas");a.className="t3bc-matrix-rain-bg",a.setAttribute("aria-hidden","true"),this.rainCanvas=a,this.rainCtx=a.getContext("2d")}if(this.rainCanvas.parentNode!==t){if(getComputedStyle(t).position==="static")t.style.position="relative";t.prepend(this.rainCanvas)}return this.rainCanvas}removeRainCanvas(){if(this.rainCanvas&&this.rainCanvas.parentNode)this.rainCanvas.parentNode.removeChild(this.rainCanvas)}removePanel(){if(this.panelEl&&this.panelEl.parentNode)this.panelEl.parentNode.removeChild(this.panelEl);this.panelEl=null,this.panelStyle=null,this.stageCanvas=null,this.stageCtx=null,this.railArcCanvas=null,this.railArcCtx=null,this.railNodesEl=null,this.railHeaderEl=null,this.lastRenderKey=""}ensurePanel(t,a){if(!t||a==="off")return this.removePanel(),null;if(this.panelEl&&this.panelStyle===a&&this.panelEl.parentNode===t)return this.panelEl;this.removePanel();let i=document.createElement("div");if(i.className=`t3bc-hyper-panel t3bc-hyper-${a}`,i.setAttribute("data-t3bc-hyperspace",a),a==="backdrop-rail"){let e=document.createElement("canvas");e.className="t3bc-hyper-arc-canvas";let n=document.createElement("div");n.className="t3bc-hyper-rail-inner";let s=document.createElement("div");s.className="t3bc-hyper-rail-head";let o=document.createElement("span");o.className="t3bc-hyper-badge",o.textContent="ULTRACODE";let c=document.createElement("button");c.type="button",c.className="t3bc-hyper-collapse",c.title="Collapse / expand hyperspace rail",c.textContent=this.panelCollapsed?"+":"−",c.addEventListener("click",(l)=>{l.stopPropagation(),this.panelCollapsed=!this.panelCollapsed,c.textContent=this.panelCollapsed?"+":"−",i.dataset.collapsed=this.panelCollapsed?"1":"0"}),s.append(o,c);let r=document.createElement("div");r.className="t3bc-hyper-rail-nodes",n.append(s,r),i.append(e,n),i.dataset.collapsed=this.panelCollapsed?"1":"0",this.railArcCanvas=e,this.railArcCtx=e.getContext("2d"),this.railNodesEl=r,this.railHeaderEl=o}else if(a==="stage"){let e=document.createElement("canvas");e.className="t3bc-hyper-stage-canvas";let n=document.createElement("div");n.className="t3bc-hyper-stage-top";let s=document.createElement("span");s.className="t3bc-hyper-badge",s.textContent="ULTRACODE HYPERSPACE";let o=document.createElement("button");o.type="button",o.className="t3bc-hyper-collapse",o.textContent=this.panelCollapsed?"Expand":"Hide",o.addEventListener("click",(c)=>{c.stopPropagation(),this.panelCollapsed=!this.panelCollapsed,o.textContent=this.panelCollapsed?"Expand":"Hide",i.dataset.collapsed=this.panelCollapsed?"1":"0"}),n.append(s,o),i.append(e,n),i.dataset.collapsed=this.panelCollapsed?"1":"0",this.stageCanvas=e,this.stageCtx=e.getContext("2d"),this.railHeaderEl=s,this.stageStars=this.initStars(95)}else if(a==="ribbon"){let e=document.createElement("canvas");e.className="t3bc-hyper-ribbon-canvas",i.append(e),this.stageCanvas=e,this.stageCtx=e.getContext("2d"),this.stageStars=this.initStars(55)}return t.prepend(i),this.panelEl=i,this.panelStyle=a,i}buildAgentNodes(t,a){let i=[];if(i.push({id:"coordinator",title:"Clawd Lead",status:t.working||a?"running":"idle",isLead:!0}),Array.isArray(t.workflows)&&t.workflows.length>0){for(let n of t.workflows)for(let s of n.steps||[])if(s.status==="running"||s.status==="waiting"||s.status==="pending")i.push({id:s.threadId||s.name,title:ot(s.name,16),status:s.status,detail:s.said||s.detail||n.title})}let e=new Set(i.map((n)=>n.id));for(let n of t.activeSubagents||[]){if(e.has(n.id))continue;e.add(n.id),i.push({id:n.id,title:ot(n.title,16),status:n.status||"running",model:n.model,detail:n.progress})}if(i.length===1&&(a||t.ultracodeDomActive))for(let n of vt)i.push({...n});return i.slice(0,10)}ingestInteractions(t,a,i,e){let n=new Map;t.forEach((o,c)=>n.set(o.id,c));for(let o of a.interactions||[]){if(this.seenInteractionIds.has(o.id))continue;if(this.seenInteractionIds.add(o.id),this.seenInteractionIds.size>200){let l=this.seenInteractionIds.values().next().value;this.seenInteractionIds.delete(l)}let c=n.has(o.from)?n.get(o.from):0,r=n.has(o.to)?n.get(o.to):t.length>1?1+this.pulses.length%(t.length-1):0;if(c!==r)this.pulses.push({fromIdx:c,toIdx:r,startMs:i,durMs:1100+Math.random()*500,color:o.kind==="mail"||o.kind==="message"?"#38bdf8":o.kind==="waiting"?"#f472b6":"#c084fc",label:o.label||""})}let s=Math.max(420,1300-(a.activityIntensity||0.4)*700);if(e&&t.length>1&&i-this.lastSynthPulseAt>s){this.lastSynthPulseAt=i;let o=Math.random()<0.38,c=1+Math.floor(Math.random()*(t.length-1)),r=t.length>2&&Math.random()<0.25,l=o?c:0,p=o?0:c;if(r)l=c,p=1+c%(t.length-1);this.pulses.push({fromIdx:l,toIdx:p,startMs:i,durMs:950+Math.random()*450,color:r?"#38bdf8":o?"#f0abfc":"#a855f7"})}this.pulses=this.pulses.filter((o)=>i-o.startMs<o.durMs)}renderStarfield(t,a,i,e,n,s,o,c=!1){t.clearRect(0,0,a,i);let r=a*0.5,l=c?i*0.85:i*0.46,p=t.createRadialGradient(r,l,4,r,l,Math.max(a,i)*0.72);p.addColorStop(0,`rgba(168, 85, 247, ${(0.22*s).toFixed(3)})`),p.addColorStop(0.42,`rgba(109, 40, 217, ${(0.14*s).toFixed(3)})`),p.addColorStop(0.75,`rgba(59, 7, 100, ${(0.08*s).toFixed(3)})`),p.addColorStop(1,"rgba(10, 4, 24, 0)"),t.fillStyle=p,t.fillRect(0,0,a,i);let x=0.5+0.5*Math.sin(o*0.0014),m=t.createRadialGradient(r+Math.cos(o*0.0005)*a*0.16,l+Math.sin(o*0.0007)*i*0.12,0,r,l,Math.max(a,i)*0.45);m.addColorStop(0,`rgba(232, 121, 249, ${(0.09*s*(0.7+x*0.4)).toFixed(3)})`),m.addColorStop(1,"rgba(124, 58, 237, 0)"),t.fillStyle=m,t.fillRect(0,0,a,i);let h=0.0095*n;t.lineCap="round";for(let u of e){let g=u.z;if(u.z-=h,u.z<=0.02){u.x=(Math.random()-0.5)*2,u.y=(Math.random()-0.5)*2,u.z=1;continue}let f=r+u.x/u.z*(a*0.44),v=l+u.y/u.z*(i*0.44),C=r+u.x/Math.min(1,g+h*1.8)*(a*0.44),b=l+u.y/Math.min(1,g+h*1.8)*(i*0.44);if(f<-40||f>a+40||v<-40||v>i+40){u.z=1;continue}let k=Math.min(1,(1-u.z)*1.25)*s*0.85;t.strokeStyle=`hsla(${u.hue}, 92%, 76%, ${k.toFixed(3)})`,t.lineWidth=Math.max(0.7,(1-u.z)*u.size*1.65),t.beginPath(),t.moveTo(C,b),t.lineTo(f,v),t.stroke()}}renderRailNodesAndArcs(t,a,i,e){if(!this.railNodesEl||!this.railArcCanvas||!this.railArcCtx)return;let n=t.map((h)=>`${h.id}:${h.title}:${h.status}`).join("|"),s=Math.max(t.length-1,i.activeSubagentCount||0);if(this.railHeaderEl)this.railHeaderEl.textContent=i.workflows?.length>0?`WORKFLOW · ${s} COOKING`:`ULTRACODE · ${s} AGENT${s===1?"":"S"}`;if(n!==this.lastRenderKey){this.lastRenderKey=n,this.railNodesEl.textContent="";for(let h of t){let u=document.createElement("div");u.className=`t3bc-hyper-node${h.isLead?" is-lead":""} is-${h.status}`,u.dataset.nodeId=h.id;let g=document.createElement("span");g.className="t3bc-hyper-node-dot";let f=document.createElement("span");if(f.className="t3bc-hyper-node-label",f.textContent=h.title,u.append(g,f),h.detail)u.title=`${h.title}: ${h.detail}`;this.railNodesEl.appendChild(u)}}let o=this.panelEl.getBoundingClientRect(),c=Math.max(1,Math.round(o.width)),r=Math.max(1,Math.round(o.height)),l=Math.min(2,window.devicePixelRatio||1);if(this.railArcCanvas.width!==Math.round(c*l)||this.railArcCanvas.height!==Math.round(r*l))this.railArcCanvas.width=Math.round(c*l),this.railArcCanvas.height=Math.round(r*l);let p=this.railArcCtx;if(p.setTransform(l,0,0,l,0,0),p.clearRect(0,0,c,r),this.panelCollapsed||a.showInteractions===!1)return;let m=Array.from(this.railNodesEl.children).map((h)=>{let u=h.getBoundingClientRect();return{x:u.left-o.left+u.width*0.5,y:u.top-o.top+u.height*0.5}});for(let h of this.pulses){let u=m[h.fromIdx],g=m[h.toIdx];if(!u||!g)continue;let f=Math.min(1,(e-h.startMs)/h.durMs),v=(u.x+g.x)*0.5,C=Math.min(24,Math.max(12,Math.abs(g.x-u.x)*0.16)),b=Math.min(u.y,g.y)-C;p.strokeStyle=h.color,p.globalAlpha=Math.sin(f*Math.PI)*0.85,p.lineWidth=2,p.shadowColor=h.color,p.shadowBlur=6,p.beginPath(),p.moveTo(u.x,u.y),p.quadraticCurveTo(v,b,g.x,g.y),p.stroke();let k=1-f,S=k*k*u.x+2*k*f*v+f*f*g.x,M=k*k*u.y+2*k*f*b+f*f*g.y;p.globalAlpha=Math.min(1,Math.sin(f*Math.PI)*1.5),p.fillStyle="#ffffff",p.shadowColor=h.color,p.shadowBlur=10,p.beginPath(),p.arc(S,M,3,0,Math.PI*2),p.fill(),p.shadowBlur=0,p.globalAlpha=1}}renderStage(t,a,i,e,n){if(!this.stageCanvas||!this.stageCtx||this.panelCollapsed)return;let s=this.stageCanvas.getBoundingClientRect(),o=Math.max(1,Math.round(s.width)),c=Math.max(1,Math.round(s.height)),r=Math.min(2,window.devicePixelRatio||1);if(this.stageCanvas.width!==Math.round(o*r)||this.stageCanvas.height!==Math.round(c*r))this.stageCanvas.width=Math.round(o*r),this.stageCanvas.height=Math.round(c*r);let l=this.stageCtx;if(l.setTransform(r,0,0,r,0,0),this.renderStarfield(l,o,c,this.stageStars,e,Math.min(1,(a.opacity??0.72)+0.18),n),this.railHeaderEl){let x=Math.max(t.length-1,i.activeSubagentCount||0);this.railHeaderEl.textContent=`ULTRACODE HYPERSPACE · ${x} AGENT${x===1?"":"S"} MEGACOOKING`}let p=t.map((x,m)=>{if(m===0)return{x:Math.min(92,o*0.14),y:c*0.58};let h=Math.max(1,t.length-1),u=h===1?0.5:(m-1)/(h-1),g=o*0.28+u*(o*0.64),f=Math.sin(n*0.003+m*1.4)*5,v=c*(m%2===1?0.44:0.72)+f;return{x:g,y:v}});if(a.showInteractions!==!1){let x=p[0];l.strokeStyle="rgba(192, 132, 252, 0.22)",l.lineWidth=1;for(let m=1;m<p.length;m++){let h=p[m];l.beginPath(),l.moveTo(x.x,x.y),l.quadraticCurveTo((x.x+h.x)*0.5,Math.min(x.y,h.y)-14,h.x,h.y),l.stroke()}for(let m of this.pulses){let h=p[m.fromIdx],u=p[m.toIdx];if(!h||!u)continue;let g=Math.min(1,(n-m.startMs)/m.durMs),f=(h.x+u.x)*0.5,v=Math.min(h.y,u.y)-22;l.strokeStyle=m.color,l.globalAlpha=Math.sin(g*Math.PI)*0.75,l.lineWidth=2,l.beginPath(),l.moveTo(h.x,h.y),l.quadraticCurveTo(f,v,u.x,u.y),l.stroke();let C=1-g,b=C*C*h.x+2*C*g*f+g*g*u.x,k=C*C*h.y+2*C*g*v+g*g*u.y;l.globalAlpha=1,l.fillStyle="#ffffff",l.shadowColor=m.color,l.shadowBlur=10,l.beginPath(),l.arc(b,k,3.2,0,Math.PI*2),l.fill(),l.shadowBlur=0}}l.font="600 10px ui-monospace, SFMono-Regular, Menlo, monospace",l.textAlign="center";for(let x=0;x<t.length;x++){let m=t[x],{x:h,y:u}=p[x],g=Math.sin(n*0.008+x*1.7)*2,f=m.isLead?"#c084fc":m.status==="waiting"?"#f472b6":"#38bdf8";l.fillStyle=f,l.globalAlpha=0.24,l.beginPath(),l.arc(h,u+g,m.isLead?16:12,0,Math.PI*2),l.fill(),l.globalAlpha=1;let v=m.isLead?16:12,C=m.isLead?10:8;l.fillStyle="#d97757",l.fillRect(Math.round(h-v/2),Math.round(u-C/2+g-2),v,C),l.fillRect(Math.round(h-v/2+1),Math.round(u+C/2+g-2),2,3),l.fillRect(Math.round(h+v/2-3),Math.round(u+C/2+g-2),2,3),l.fillStyle="#140c1f",l.fillRect(Math.round(h-v/4-1),Math.round(u-2+g),2,2),l.fillRect(Math.round(h+v/4-1),Math.round(u-2+g),2,2),l.fillStyle="rgba(15, 8, 30, 0.85)";let b=Math.min(110,l.measureText(m.title).width+10);l.fillRect(Math.round(h-b/2),Math.round(u+11),Math.round(b),14),l.fillStyle="#f3e8ff",l.fillText(m.title,h,u+21)}}renderRibbon(t,a,i){if(!this.stageCanvas||!this.stageCtx)return;let e=this.stageCanvas.getBoundingClientRect(),n=Math.max(1,Math.round(e.width)),s=Math.max(1,Math.round(e.height)),o=Math.min(2,window.devicePixelRatio||1);if(this.stageCanvas.width!==Math.round(n*o)||this.stageCanvas.height!==Math.round(s*o))this.stageCanvas.width=Math.round(n*o),this.stageCanvas.height=Math.round(s*o);let c=this.stageCtx;if(c.setTransform(o,0,0,o,0,0),this.renderStarfield(c,n,s,this.stageStars,a*1.15,Math.min(1,(t.opacity??0.72)+0.15),i,!0),t.showInteractions!==!1)for(let r=0;r<4;r++){let l=(i*0.0009+r*0.27)%1,p=n-28-r*36,x=p-44,m=(p+x)*0.5,h=1-l,u=h*h*p+2*h*l*m+l*l*x,g=h*h*(s-6)+2*h*l*6+l*l*(s-6);c.fillStyle=r%2===0?"#e879f9":"#38bdf8",c.shadowColor=c.fillStyle,c.shadowBlur=7,c.beginPath(),c.arc(u,g,2.2,0,Math.PI*2),c.fill(),c.shadowBlur=0}}renderMatrixRain(t,a,i){let e=this.ensureRainCanvas(t);if(!e||!this.rainCtx)return;if(i-this.lastRainTick<55)return;this.lastRainTick=i;let n=t.getBoundingClientRect(),s=Math.max(1,Math.round(n.width)),o=Math.max(1,Math.round(n.height)),c=this.rainCtx,r=18,l=()=>{c.fillStyle="rgba(0, 0, 0, 0.11)",c.fillRect(0,0,s,o),c.font="13px ui-monospace, SFMono-Regular, Menlo, monospace";for(let p=0;p<this.rainDrops.length;p++){let x=this.rainDrops[p],m="01アイウエオカキクケコサシスセソタチツテトナニヌネノハヒフヘホマミムメモヤユヨラリルレロワヲンABCDEF0123456789"[Math.floor(Math.random()*64)],h=p*r+3,u=x.y;if(c.fillStyle=`rgba(180, 255, 200, ${Math.min(0.95,a*1.8).toFixed(3)})`,c.fillText(m,h,u),c.fillStyle=`rgba(0, 255, 102, ${Math.min(0.85,a*1.15).toFixed(3)})`,c.fillText("01アイウエオカキクケコサシスセソタチツテトナニヌネノハヒフヘホマミムメモヤユヨラリルレロワヲンABCDEF0123456789"[Math.floor(Math.random()*64)],h,u-14),x.y+=x.speed,x.y>o+30&&Math.random()>0.94)x.y=-20,x.speed=5+Math.random()*8}};if(e.width!==s||e.height!==o){e.width=s,e.height=o;let p=Math.ceil(s/r);this.rainDrops=Array.from({length:p},()=>({y:Math.random()*o,speed:5+Math.random()*8}));for(let x=0;x<14;x++)l();return}l()}update({pane:t,composerAnchor:a,config:i,state:e,nowMs:n,reducedMotion:s}){this.pane=t,this.composerAnchor=a;let o=i?.hyperspace||{},c=i?.effects||{},r=o.style||"backdrop-rail",l=Boolean(e.hyperspaceActive)&&r!=="off"&&!s,p=c.matrixRain||"auto";if(!s&&!l&&(p==="on"||p==="auto"&&Boolean(e.isMatrixTheme))&&t)this.renderMatrixRain(t,Number(c.matrixRainOpacity??0.24),n);else this.removeRainCanvas();if(!l||!t){this.removeBgCanvas(),this.removePanel();return}let m=Number(o.warpSpeed??1),h=c.intensityScaling!==!1?1+(e.activityIntensity||0)*1.35:1,u=m*h,g=Number(o.opacity??0.72);if(r==="backdrop-rail"){let v=this.ensureBgCanvas(t);if(v&&this.bgCtx){let C=t.getBoundingClientRect(),b=Math.max(1,Math.round(C.width)),k=Math.max(1,Math.round(C.height)),S=Math.min(1.5,window.devicePixelRatio||1);if(v.width!==Math.round(b*S)||v.height!==Math.round(k*S))v.width=Math.round(b*S),v.height=Math.round(k*S);this.bgCtx.setTransform(S,0,0,S,0,0),this.renderStarfield(this.bgCtx,b,k,this.stars,u,g,n)}}else this.removeBgCanvas();this.ensurePanel(a,r);let f=this.buildAgentNodes(e,Boolean(o.previewMode));if(this.ingestInteractions(f,e,n,!0),r==="backdrop-rail")this.renderRailNodesAndArcs(f,o,e,n);else if(r==="stage")this.renderStage(f,o,e,u,n);else if(r==="ribbon")this.renderRibbon(o,u,n)}destroy(){this.removeBgCanvas(),this.removeRainCanvas(),this.removePanel()}}function d(t,a={},i=[]){let e=document.createElement(t);for(let[n,s]of Object.entries(a)){if(s===void 0||s===null)continue;if(n==="className")e.className=s;else if(n==="text")e.textContent=s;else if(n==="html")e.innerHTML=s;else if(n.startsWith("on")&&typeof s==="function")e.addEventListener(n.slice(2).toLowerCase(),s);else if(n==="checked"||n==="disabled"||n==="value")e[n]=s;else e.setAttribute(n,String(s))}for(let n of Array.isArray(i)?i:[i]){if(n===null||n===void 0||n===!1)continue;e.appendChild(typeof n==="string"?document.createTextNode(n):n)}return e}class tt{constructor({bridgeUrl:t,getConfig:a,setConfig:i,getCatalog:e,getState:n,sound:s}){this.bridgeUrl=t,this.getConfig=a,this.setConfig=i,this.getCatalog=e,this.getState=n,this.sound=s,this.navBtn=null,this.panelEl=null,this.hiddenSibling=null,this.active=!1,this.subtab="wardrobe",this.wardrobeSlot="hat",this.saveTimer=null,this.toastMsg="",this.toastTimer=null,this.previewCanvas=null,this.previewRaf=null,this.pluginStatus=null}openNativeTab(){if(!location.pathname.startsWith("/settings")){let t=document.querySelector('a[href*="/settings"]')||document.querySelector('button[aria-label*="Settings" i]')||document.querySelector('button[title*="Settings" i]');if(t){t.click(),setTimeout(()=>this.activateTab(),280);return}history.pushState({},"","/settings/appearance"),window.dispatchEvent(new PopStateEvent("popstate")),setTimeout(()=>this.activateTab(),280);return}this.activateTab()}scanAndMount(){if(!location.pathname.startsWith("/settings")){if(this.active)this.deactivateTab();return}let t=document.querySelector('[data-settings-section="/settings/appearance"]');if(!t)return;let a=t.parentElement?.parentElement||t.parentElement;if(!a)return;if(!document.querySelector('[data-t3bc-settings-nav="true"]')){let i=document.createElement(t.parentElement?.tagName==="LI"?"li":"div");i.className=t.parentElement?.className||"",i.setAttribute("data-t3bc-settings-nav-item","true");let e=document.createElement("button");if(e.type="button",e.className=t.className,e.setAttribute("data-t3bc-settings-nav","true"),e.setAttribute("data-settings-section","/settings/busy-clawd"),e.innerHTML='<svg viewBox="0 0 16 16" class="size-4 shrink-0" aria-hidden="true"><rect x="2" y="4" width="12" height="8" rx="1" fill="#d97757"/><rect x="0" y="7" width="2" height="3" fill="#d97757"/><rect x="14" y="7" width="2" height="3" fill="#d97757"/><rect x="3" y="12" width="2" height="2" fill="#bf5f3e"/><rect x="6" y="12" width="2" height="2" fill="#bf5f3e"/><rect x="9" y="12" width="2" height="2" fill="#bf5f3e"/><rect x="11" y="12" width="2" height="2" fill="#bf5f3e"/><rect x="4" y="6" width="2" height="2" fill="#18181b"/><rect x="10" y="6" width="2" height="2" fill="#18181b"/></svg><span class="truncate">Busy Clawd</span>',e.addEventListener("click",(s)=>{s.preventDefault(),s.stopPropagation(),this.activateTab()}),i.appendChild(e),t.parentElement&&t.parentElement.parentNode===a)t.parentElement.insertAdjacentElement("afterend",i);else a.appendChild(i);this.navBtn=e;let n=t.closest("nav");if(n&&!n.dataset.t3bcHooked)n.dataset.t3bcHooked="1",n.addEventListener("click",(s)=>{let o=s.target instanceof Element?s.target.closest("[data-settings-section]"):null;if(o&&o.getAttribute("data-settings-section")!=="/settings/busy-clawd")this.deactivateTab()})}if(this.active&&(!this.panelEl||!this.panelEl.isConnected))this.activateTab()}findSettingsContentHost(){let t=document.querySelector('nav [data-settings-section="/settings/appearance"]')?.closest("nav");if(!t)return null;let a=t.parentElement;if(!a)return null;let i=Array.from(a.children).find((n)=>n!==t);if(!i)return null;let e=Array.from(i.children).find((n)=>n.tagName!=="HEADER");return{contentCol:i,header:i.querySelector("header"),bodyWrap:e}}activateTab(){let t=this.findSettingsContentHost();if(!t||!t.bodyWrap)return;this.active=!0;let a=document.querySelector('nav [data-settings-section="/settings/appearance"]')?.closest("nav");if(a)for(let e of a.querySelectorAll("[data-settings-section]"))if(e.getAttribute("data-settings-section")==="/settings/busy-clawd")e.setAttribute("aria-current","page"),e.setAttribute("data-active","true");else e.removeAttribute("aria-current"),e.removeAttribute("data-active");let i=t.header?.querySelector('[aria-current="page"], .truncate');if(i){if(!i.dataset.t3bcOrigText)i.dataset.t3bcOrigText=i.textContent;i.textContent="Busy Clawd"}for(let e of Array.from(t.bodyWrap.children))if(e.id!=="t3bc-native-settings-panel")e.dataset.t3bcPrevDisplay=e.style.display||"",e.style.display="none",this.hiddenSibling=e;if(!this.panelEl||!this.panelEl.isConnected)this.panelEl=document.createElement("div"),this.panelEl.id="t3bc-native-settings-panel",this.panelEl.className="t3bc-ns-root",t.bodyWrap.appendChild(this.panelEl);this.panelEl.style.display="flex",this.refreshPluginStatus(),this.renderPanel()}deactivateTab(){if(this.active=!1,this.previewRaf)cancelAnimationFrame(this.previewRaf),this.previewRaf=null;if(this.panelEl)this.panelEl.style.display="none";let t=this.findSettingsContentHost();if(t?.bodyWrap){for(let e of Array.from(t.bodyWrap.children))if(e.id!=="t3bc-native-settings-panel")e.style.display=e.dataset.t3bcPrevDisplay||""}let a=t?.header?.querySelector("[data-t3bc-orig-text]");if(a)a.textContent=a.dataset.t3bcOrigText,delete a.dataset.t3bcOrigText;let i=document.querySelector('[data-t3bc-settings-nav="true"]');if(i)i.removeAttribute("aria-current"),i.removeAttribute("data-active")}showToast(t){this.toastMsg=t;let a=this.panelEl?.querySelector(".t3bc-ns-toast");if(a)a.textContent=t,a.classList.add("is-show");if(this.toastTimer)clearTimeout(this.toastTimer);this.toastTimer=setTimeout(()=>{this.toastMsg="";let i=this.panelEl?.querySelector(".t3bc-ns-toast");if(i)i.classList.remove("is-show")},2400)}async refreshPluginStatus(){try{let t=await fetch(`${this.bridgeUrl}/api/plugin-status`);if(t.ok){if(this.pluginStatus=await t.json(),this.active&&this.subtab==="plugin")this.renderPanel()}}catch{}}commitConfig(t,{immediate:a=!1,rerender:i=!0}={}){let e=structuredClone(this.getConfig());if(t(e),this.setConfig(e),i&&this.active)this.renderPanel();let n=async()=>{try{await fetch(`${this.bridgeUrl}/api/config`,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(this.getConfig())})}catch{}};if(this.saveTimer)clearTimeout(this.saveTimer);if(a)n();else this.saveTimer=setTimeout(n,140)}async applyThemePreset(t){this.showToast(`Applying "${t.name}"...`);let i=this.getCatalog()?.crews?.find((e)=>e.id===t.crew);this.commitConfig((e)=>{e.themeId=t.themeId,e.name=t.name,e.base=t.base,e.crew=t.crew||"",e.fx=t.fx||"none",e.him=i?{...i.him}:{},e.minis=i?i.minis.map((n)=>({...n})):[{},{},{},{},{}]},{immediate:!0,rerender:!0});try{if((await fetch(`${this.bridgeUrl}/api/apply`,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(this.getConfig())})).ok)this.showToast(`Activated "${t.name}" in T3 Code!`);else this.showToast("Saved config (theme apply returned an error)")}catch{this.showToast("Saved live plugin config")}}startPreviewLoop(t){if(this.previewRaf)cancelAnimationFrame(this.previewRaf);this.previewCanvas=t;let a=t.getContext("2d"),i=0,e=(n)=>{if(!this.active||!t.isConnected)return;if(n-i>=65){i=n;let s=window.__T3BC_ENGINE__,o=this.getConfig();if(s&&a){let c=s.everyoneFrom({him:o.him||{},minis:o.minis||[{},{},{},{},{}]}),r=Math.floor(n/120),l=[0,1].map((h)=>({id:h+1,look:h,wears:c.minis[h]||{},age:40+r+h*7,place:h})),p=s.frame("command",r,Number(o.computer)||0,{act:"command",t:r},{helpers:l,room:2,most:s.MOST_HELPERS},0,void 0,r%40===0,{outfit:c.him}),x=s.WIDTH+2*s.HELPER_WIDTH,m=2;if(t.width!==x*2||t.height!==s.HEIGHT*2)t.width=x*2,t.height=s.HEIGHT*2;a.clearRect(0,0,t.width,t.height);for(let[h,u,g,f,v]of p)a.fillStyle=s.remapSpriteColor?s.remapSpriteColor(v,o.fx||"none"):v,a.fillRect(Math.round(h*2),Math.round(u*2),Math.max(1,Math.round(g*2)),Math.max(1,Math.round(f*2)))}}this.previewRaf=requestAnimationFrame(e)};this.previewRaf=requestAnimationFrame(e)}renderToggleRow(t,a,i,e){let n=d("input",{type:"checkbox",checked:Boolean(i),onChange:(s)=>e(s.target.checked)});return d("label",{className:"t3bc-ns-row"},[d("div",{className:"t3bc-ns-row-text"},[d("div",{className:"t3bc-ns-row-title",text:t}),a?d("div",{className:"t3bc-ns-row-desc",text:a}):null]),d("span",{className:"t3bc-ns-switch"},[n,d("span",{className:"t3bc-ns-slider"})])])}renderSegment(t,a,i){return d("div",{className:"t3bc-ns-seg"},t.map((e)=>d("button",{type:"button",className:`t3bc-ns-seg-btn${a===e.id?" is-active":""}`,text:e.label,onClick:()=>i(e.id)})))}renderWardrobeTab(t,a){let i=d("div",{className:"t3bc-ns-stack"}),e=d("canvas",{className:"t3bc-ns-preview-canvas"}),n=d("div",{className:"t3bc-ns-card t3bc-ns-preview-card"},[d("div",{className:"t3bc-ns-preview-info"},[d("div",{className:"t3bc-ns-card-title",text:"Live Clawd Preview (Works on All Themes)"}),d("div",{className:"t3bc-ns-row-desc",text:'Changes apply instantly to every chat pane regardless of your active T3 Code theme. Click "Save to Pure-CSS Theme" to also bake into your theme file.'}),d("div",{className:"t3bc-ns-btn-row"},[d("button",{type:"button",className:"t3bc-ns-btn is-primary",text:"Save to Pure-CSS Theme",onClick:async()=>{this.showToast("Rebuilding & activating theme...");try{let r=await fetch(`${this.bridgeUrl}/api/apply`,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(this.getConfig())});this.showToast(r.ok?"Theme updated in T3 Code!":"Apply failed")}catch{this.showToast("Could not reach Busy Clawd bridge")}}}),d("button",{type:"button",className:"t3bc-ns-btn",text:"Clear Outfit",onClick:()=>this.commitConfig((r)=>{r.him={},r.crew=""},{immediate:!0})})])]),e]);i.appendChild(n),this.startPreviewLoop(e);let s=a?.presets||[];i.appendChild(d("div",{className:"t3bc-ns-card"},[d("div",{className:"t3bc-ns-card-title",text:"One-Click Theme & Crew Presets"}),d("div",{className:"t3bc-ns-preset-grid"},s.map((r)=>d("button",{type:"button",className:`t3bc-ns-preset${t.base===r.base?" is-active":""}`,onClick:()=>this.applyThemePreset(r)},[d("span",{className:`t3bc-ns-swatch is-${r.id}`}),d("div",{},[d("div",{className:"t3bc-ns-preset-name",text:r.name.replace("Busy Clawd: ","")}),d("div",{className:"t3bc-ns-preset-meta",text:r.id==="matrix"?"Terracotta Clawd · Matrix Coat + Shades":`FX: ${r.fx}`})])])))]));let o=[{id:"hat",label:`Hats (${a?.hat?.length||0})`},{id:"clothes",label:`Clothes (${a?.clothes?.length||0})`},{id:"accessory",label:`Accessories (${a?.accessory?.length||0})`},{id:"crews",label:`Crews (${a?.crews?.length||0})`}],c=d("div",{className:"t3bc-ns-chip-grid"});if(this.wardrobeSlot==="crews")for(let r of a?.crews||[])c.appendChild(d("button",{type:"button",className:`t3bc-ns-chip${t.crew===r.id?" is-active":""}`,text:r.name,onClick:()=>this.commitConfig((l)=>{l.crew=r.id,l.him={...r.him},l.minis=r.minis.map((p)=>({...p}))},{immediate:!0})}));else{let r=this.wardrobeSlot;c.appendChild(d("button",{type:"button",className:`t3bc-ns-chip${!t.him?.[r]?" is-active":""}`,text:"None",onClick:()=>this.commitConfig((l)=>{delete l.him[r],l.crew=""},{immediate:!0})}));for(let l of a?.[r]||[])c.appendChild(d("button",{type:"button",className:`t3bc-ns-chip${t.him?.[r]===l.id?" is-active":""}`,text:l.name,onClick:()=>this.commitConfig((p)=>{p.him[r]=l.id,p.crew=""},{immediate:!0})}))}return i.appendChild(d("div",{className:"t3bc-ns-card"},[d("div",{className:"t3bc-ns-card-title",text:"Wardrobe & Outfits"}),this.renderSegment(o,this.wardrobeSlot,(r)=>{this.wardrobeSlot=r,this.renderPanel()}),c])),i.appendChild(d("div",{className:"t3bc-ns-card"},[d("div",{className:"t3bc-ns-card-title",text:"Clawd Placement, Size & Desk"}),d("div",{className:"t3bc-ns-field"},[d("span",{className:"t3bc-ns-label",text:"Composer position"}),this.renderSegment([{id:"right",label:"Right"},{id:"center",label:"Center"},{id:"left",label:"Left"}],t.position||"right",(r)=>this.commitConfig((l)=>{l.position=r},{immediate:!0}))]),d("div",{className:"t3bc-ns-field"},[d("span",{className:"t3bc-ns-label",text:`Scale: ${t.size||100}%`}),d("input",{type:"range",min:"60",max:"160",step:"5",value:String(t.size||100),onInput:(r)=>this.commitConfig((l)=>{l.size=Number(r.target.value)},{rerender:!1}),onChange:(r)=>this.commitConfig((l)=>{l.size=Number(r.target.value)},{immediate:!0})})]),d("div",{className:"t3bc-ns-field"},[d("span",{className:"t3bc-ns-label",text:"Sprite color FX"}),this.renderSegment([{id:"none",label:"Natural (Terracotta)"},{id:"blue-team",label:"Blue Team"},{id:"red-team",label:"Red Team"},{id:"hacked",label:"Hacked Glitch"}],t.fx||"none",(r)=>this.commitConfig((l)=>{l.fx=r},{immediate:!0}))]),d("div",{className:"t3bc-ns-field"},[d("span",{className:"t3bc-ns-label",text:"Desk / Computer"}),this.renderSegment((a?.computers||[]).map((r)=>({id:r.id,label:r.name})),Number(t.computer)||0,(r)=>this.commitConfig((l)=>{l.computer=r},{immediate:!0}))])])),i}renderTickerTab(t,a){let i=t.ticker||{},e=d("div",{className:"t3bc-ns-stack"});e.appendChild(d("div",{className:"t3bc-ns-card"},[d("div",{className:"t3bc-ns-card-title",text:"Status Ticker & Token Counter"}),this.renderToggleRow("Enable status ticker","Shows Claude-style live status quips and token usage on all T3 Code themes.",i.enabled!==!1,(c)=>this.commitConfig((r)=>{r.ticker.enabled=c},{immediate:!0})),d("div",{className:"t3bc-ns-field"},[d("span",{className:"t3bc-ns-label",text:"Ticker placement"}),this.renderSegment([{id:"bottom-bar",label:"Bottom Composer Bar"},{id:"top-left",label:"Top-Left Rim"},{id:"floating-hud",label:"Floating HUD"},{id:"hidden",label:"Hidden"}],i.placement||"bottom-bar",(c)=>this.commitConfig((r)=>{r.ticker.placement=c},{immediate:!0}))]),this.renderToggleRow("Show live tokens in / out","Displays ↓ in · ↑ out token counts (or context used / max when providers omit split counts).",i.showTokens!==!1,(c)=>this.commitConfig((r)=>{r.ticker.showTokens=c},{immediate:!0})),this.renderToggleRow("Show elapsed turn timer","Displays a live ticking duration clock while an agent turn is active.",i.showElapsed!==!1,(c)=>this.commitConfig((r)=>{r.ticker.showElapsed=c},{immediate:!0})),d("div",{className:"t3bc-ns-field"},[d("span",{className:"t3bc-ns-label",text:`Quip rotation speed: ${Number(i.rotateSec??4.5).toFixed(1)}s`}),d("input",{type:"range",min:"1.5",max:"15",step:"0.5",value:String(i.rotateSec??4.5),onChange:(c)=>this.commitConfig((r)=>{r.ticker.rotateSec=Number(c.target.value)},{immediate:!0})})])]));let n=d("input",{type:"text",className:"t3bc-ns-input",placeholder:'Add a custom quip (e.g. "Megacooking...", "Pwn-compiling...")'}),s=()=>{let c=n.value.trim();if(!c)return;n.value="",this.commitConfig((r)=>{if(!r.ticker.customQuips.includes(c))r.ticker.customQuips.unshift(c)},{immediate:!0})};n.addEventListener("keydown",(c)=>{if(c.key==="Enter")c.preventDefault(),s()});let o=d("div",{className:"t3bc-ns-quip-list"});if((i.customQuips||[]).length===0)o.appendChild(d("span",{className:"t3bc-ns-row-desc",text:"No custom quips added yet. Using built-in defaults."}));else for(let c of i.customQuips)o.appendChild(d("span",{className:"t3bc-ns-quip-pill"},[d("span",{text:c}),d("button",{type:"button",className:"t3bc-ns-quip-del",text:"×",title:"Remove quip",onClick:()=>this.commitConfig((r)=>{r.ticker.customQuips=r.ticker.customQuips.filter((l)=>l!==c)},{immediate:!0})})]));return e.appendChild(d("div",{className:"t3bc-ns-card"},[d("div",{className:"t3bc-ns-card-title",text:"Custom Status Quips"}),d("div",{className:"t3bc-ns-input-row"},[n,d("button",{type:"button",className:"t3bc-ns-btn is-primary",text:"Add Entry",onClick:s})]),o,this.renderToggleRow("Exclude default quips",`Only cycle through your custom entries above (hides the ${a?.defaultQuips?.length||32} built-in Claude-style quips).`,Boolean(i.excludeDefaults),(c)=>this.commitConfig((r)=>{r.ticker.excludeDefaults=c},{immediate:!0}))])),e}renderHyperspaceTab(t){let a=t.hyperspace||{},i=this.getState()||{},e=d("div",{className:"t3bc-ns-stack"});return e.appendChild(d("div",{className:"t3bc-ns-card"},[d("div",{className:"t3bc-ns-card-title",text:"Purple Hyperspace Ultracode & Workflow Visuals"}),d("div",{className:"t3bc-ns-field"},[d("span",{className:"t3bc-ns-label",text:"Hyperspace look"}),this.renderSegment([{id:"backdrop-rail",label:"Backdrop + Slim Rail"},{id:"stage",label:"Expandable Stage"},{id:"ribbon",label:"Compact Ribbon"},{id:"off",label:"Off"}],a.style||"backdrop-rail",(n)=>this.commitConfig((s)=>{s.hyperspace.style=n},{immediate:!0}))]),d("div",{className:"t3bc-ns-field"},[d("span",{className:"t3bc-ns-label",text:"When Hyperspace activates"}),this.renderSegment([{id:"auto",label:"Auto (Ultracode / Workflows / 2+ Agents)"},{id:"ultracode-workflow",label:"Ultracode & Workflows Only"},{id:"always",label:"Always On"}],a.trigger||"auto",(n)=>this.commitConfig((s)=>{s.hyperspace.trigger=n},{immediate:!0}))]),this.renderToggleRow("Show live agent-to-agent interaction beams","Draws glowing neon arcs and flying data packets between collaborating agents.",a.showInteractions!==!1,(n)=>this.commitConfig((s)=>{s.hyperspace.showInteractions=n},{immediate:!0})),this.renderToggleRow("Live Megacooking Preview mode","Simulates a 5-agent Ultracode hyperspace workflow on your active chat so you can preview styles immediately.",Boolean(a.previewMode),(n)=>{if(this.commitConfig((s)=>{s.hyperspace.previewMode=n},{immediate:!0}),n&&this.sound)this.sound.play("hyperspace",this.getConfig())}),d("div",{className:"t3bc-ns-field"},[d("span",{className:"t3bc-ns-label",text:`Hyperspace glow opacity: ${Math.round((a.opacity??0.72)*100)}%`}),d("input",{type:"range",min:"0.2",max:"1",step:"0.05",value:String(a.opacity??0.72),onChange:(n)=>this.commitConfig((s)=>{s.hyperspace.opacity=Number(n.target.value)},{immediate:!0})})]),d("div",{className:"t3bc-ns-field"},[d("span",{className:"t3bc-ns-label",text:`Warp starfield speed: ${Number(a.warpSpeed??1).toFixed(1)}x`}),d("input",{type:"range",min:"0.4",max:"2.5",step:"0.1",value:String(a.warpSpeed??1),onChange:(n)=>this.commitConfig((s)=>{s.hyperspace.warpSpeed=Number(n.target.value)},{immediate:!0})})])])),e.appendChild(d("div",{className:"t3bc-ns-card"},[d("div",{className:"t3bc-ns-card-title",text:`Subagent Squad & Overflow (${i.totalActiveSubagents||0} active now)`}),this.renderToggleRow("Show helper mini Clawds","Spawn animated helper minis next to Clawd for active subagents.",t.showMinis!==!1,(n)=>this.commitConfig((s)=>{s.showMinis=n},{immediate:!0})),d("div",{className:"t3bc-ns-field"},[d("span",{className:"t3bc-ns-label",text:"Max visible minis before overflow"}),this.renderSegment([1,2,3,4].map((n)=>({id:n,label:`${n} mini${n>1?"s":""}`})),Number(t.maxMinis)||4,(n)=>this.commitConfig((s)=>{s.maxMinis=n},{immediate:!0}))]),d("div",{className:"t3bc-ns-field"},[d("span",{className:"t3bc-ns-label",text:"Overflow strategy (> max minis)"}),this.renderSegment([{id:"swarm",label:"Swarm + Tiny Riders + Badge"},{id:"compact",label:"Compact Minis + Badge"},{id:"badge",label:"Single Mini + ×N Pill"}],t.overflowMode||"swarm",(n)=>this.commitConfig((s)=>{s.overflowMode=n},{immediate:!0}))])])),e}renderEffectsTab(t,a){let i=t.effects||{},e=d("div",{className:"t3bc-ns-stack"});e.appendChild(d("div",{className:"t3bc-ns-card"},[d("div",{className:"t3bc-ns-card-title",text:"Universal Animations & Interactive FX (All Themes)"}),this.renderToggleRow("Enable live Busy Clawd overlay on ALL themes","Renders the interactive high-FPS Clawd canvas on Stock T3 Code, Ocean, Iris, Matrix, and custom themes.",i.enabled!==!1,(s)=>this.commitConfig((o)=>{o.effects.enabled=s},{immediate:!0})),this.renderToggleRow("Flying paper planes & data packets","Clawd throws pixel-art paper planes that land on helper minis laptops when delegating or messaging.",i.paperPlanes!==!1,(s)=>this.commitConfig((o)=>{o.effects.paperPlanes=s},{immediate:!0})),this.renderToggleRow("Full idle life, silly thinking & arrival portals","Rotates all 27 upstream idle antics, 6 silly thinking animations, and 9 arrival entrances.",i.idleLife!==!1,(s)=>this.commitConfig((o)=>{o.effects.idleLife=s},{immediate:!0})),this.renderToggleRow("Interactive clickable Clawd & hover status card","Click Clawd to pet for pixel heart/cheer reactions; hover to inspect live tokens and active subagents.",i.interactive!==!1,(s)=>this.commitConfig((o)=>{o.effects.interactive=s},{immediate:!0})),this.renderToggleRow("Turn-complete pixel confetti & fireworks","Celebrates finished runs and workflows with confetti bursts and Clawd cheer animations.",i.celebrations!==!1,(s)=>this.commitConfig((o)=>{o.effects.celebrations=s},{immediate:!0})),this.renderToggleRow("Live intensity scaling & typing sparks","Typing sparks, animation cadence, and hyperspace warp speed scale with active tools and subagents.",i.intensityScaling!==!1,(s)=>this.commitConfig((o)=>{o.effects.intensityScaling=s},{immediate:!0}))])),e.appendChild(d("div",{className:"t3bc-ns-card"},[d("div",{className:"t3bc-ns-card-title",text:"Matrix Digital-Rain Backdrop"}),d("div",{className:"t3bc-ns-field"},[d("span",{className:"t3bc-ns-label",text:"Digital rain mode"}),this.renderSegment([{id:"auto",label:"Auto (Matrix Theme)"},{id:"on",label:"Always On (All Themes)"},{id:"off",label:"Off"}],i.matrixRain||"auto",(s)=>this.commitConfig((o)=>{o.effects.matrixRain=s},{immediate:!0}))]),d("div",{className:"t3bc-ns-field"},[d("span",{className:"t3bc-ns-label",text:`Digital rain opacity: ${Math.round((i.matrixRainOpacity??0.24)*100)}%`}),d("input",{type:"range",min:"0.06",max:"0.6",step:"0.02",value:String(i.matrixRainOpacity??0.24),onChange:(s)=>this.commitConfig((o)=>{o.effects.matrixRainOpacity=Number(s.target.value)},{immediate:!0})})])])),e.appendChild(d("div",{className:"t3bc-ns-card"},[d("div",{className:"t3bc-ns-card-title",text:"Optional Retro Sound Cues"}),this.renderToggleRow("Enable soft chiptune sound cues","Off by default. Plays gentle Web Audio retro blips on turn completion, subagent spawns, and petting.",Boolean(i.sound),(s)=>this.commitConfig((o)=>{o.effects.sound=s},{immediate:!0})),d("div",{className:"t3bc-ns-field"},[d("span",{className:"t3bc-ns-label",text:`Volume: ${Math.round((i.soundVolume??0.25)*100)}%`}),d("input",{type:"range",min:"0.05",max:"1",step:"0.05",value:String(i.soundVolume??0.25),onChange:(s)=>this.commitConfig((o)=>{o.effects.soundVolume=Number(s.target.value)},{immediate:!0})})]),d("div",{className:"t3bc-ns-btn-row"},[d("button",{type:"button",className:"t3bc-ns-btn",text:"Test Turn-Done Chime",onClick:()=>this.sound?.playForced("done",Number(i.soundVolume??0.25))}),d("button",{type:"button",className:"t3bc-ns-btn",text:"Test Spawn Blip",onClick:()=>this.sound?.playForced("spawn",Number(i.soundVolume??0.25))})])]));let n=d("select",{className:"t3bc-ns-select",onChange:(s)=>this.commitConfig((o)=>{o.idle=s.target.value},{immediate:!0})},[d("option",{value:"default",text:"Auto-rotate all 27 idles (Recommended)"}),d("option",{value:"stand",text:"Stand still & blink only"}),...(a?.idles||[]).map((s)=>d("option",{value:s.id,text:`Pin: ${s.name}`}))]);return n.value=t.idle||"default",e.appendChild(d("div",{className:"t3bc-ns-card"},[d("div",{className:"t3bc-ns-card-title",text:"Idle Antic Behavior"}),n])),e}renderPluginTab(){let t=this.pluginStatus,a=d("div",{className:"t3bc-ns-stack"});return a.appendChild(d("div",{className:"t3bc-ns-card"},[d("div",{className:"t3bc-ns-card-title",text:"Update-Proof Electron Startup Plugin"}),d("div",{className:"t3bc-ns-row-desc",text:"Loaded via a user-level NODE_OPTIONS launcher shim. Never modifies app.asar or system packages, scrubs NODE_OPTIONS before T3 Code spawns child shells, and survives every T3 Code update."}),d("div",{className:"t3bc-ns-kv"},[d("div",{text:`Hook status: ${t?t.installed?"Installed & Active":"Not Installed (running via bridge/launch)":"Checking..."}`}),d("div",{text:`Local bridge: ${this.bridgeUrl}`}),t?.paths?.wrapperBin?d("div",{text:`Wrapper: ${t.paths.wrapperBin}`}):null,t?.paths?.desktopOverride?d("div",{text:`Desktop entry: ${t.paths.desktopOverride}`}):null]),d("div",{className:"t3bc-ns-btn-row"},[d("button",{type:"button",className:"t3bc-ns-btn is-primary",text:t?.installed?"Reinstall Startup Hook":"Install Startup Hook",onClick:async()=>{if((await fetch(`${this.bridgeUrl}/api/plugin-hook`,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({action:"install"})})).ok)this.showToast("Update-proof startup hook installed!"),this.refreshPluginStatus()}}),d("button",{type:"button",className:"t3bc-ns-btn is-danger",text:"Uninstall Hook",onClick:async()=>{if((await fetch(`${this.bridgeUrl}/api/plugin-hook`,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({action:"uninstall"})})).ok)this.showToast("Startup hook removed."),this.refreshPluginStatus()}})])])),a}renderPanel(){if(!this.panelEl||!this.active)return;if(this.previewRaf)cancelAnimationFrame(this.previewRaf),this.previewRaf=null;let t=this.getConfig(),a=this.getCatalog(),i=[{id:"wardrobe",label:"Wardrobe & Themes"},{id:"ticker",label:"Ticker & Quips"},{id:"hyperspace",label:"Hyperspace & Subagents"},{id:"effects",label:"Animations & FX"},{id:"plugin",label:"Plugin Status"}];this.panelEl.textContent="";let e=d("div",{className:"t3bc-ns-top"},[d("div",{className:"t3bc-ns-tabs"},i.map((o)=>d("button",{type:"button",className:`t3bc-ns-tab${this.subtab===o.id?" is-active":""}`,text:o.label,onClick:()=>{this.subtab=o.id,this.renderPanel()}}))),d("div",{className:`t3bc-ns-toast${this.toastMsg?" is-show":""}`,text:this.toastMsg})]),n;if(this.subtab==="wardrobe")n=this.renderWardrobeTab(t,a);else if(this.subtab==="ticker")n=this.renderTickerTab(t,a);else if(this.subtab==="hyperspace")n=this.renderHyperspaceTab(t);else if(this.subtab==="effects")n=this.renderEffectsTab(t,a);else n=this.renderPluginTab();let s=d("div",{className:"t3bc-ns-scroll"},[d("div",{className:"t3bc-ns-inner"},[n])]);this.panelEl.append(e,s)}}var yt=`
/* Universal Busy Clawd Plugin Styles (adapts cleanly to ALL T3 Code themes) */
[data-slot="composer-host"],
[data-slot="composer-host"] > div:has([data-chat-composer-form]),
[data-chat-composer-form="true"] {
  overflow: visible !important;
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
.t3bc-ticker[data-placement="bottom-bar"] {
  flex: 0 1 auto;
  height: 26px;
  padding: 0 8px;
  margin-right: 6px;
  border-radius: 8px;
  background: color-mix(in srgb, var(--secondary, #16161c) 76%, transparent);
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
`;function lt(){let a=(location.pathname||"").split("/").filter(Boolean);for(let i=a.length-1;i>=0;i--){let e=decodeURIComponent(a[i]);if(/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(e)||e.startsWith("thread:"))return e}return null}function wt(t,a){let i=!1,e=null,n=!1,s=!1,o=0;if(t){if(t.querySelector('[data-pending-user-input-options], [data-thread-now-line="true"] svg.lucide-user-exclamation'))i=!0,e="shielded";else if(t.querySelector("[data-streaming]"))i=!0,e="reply";else if(t.querySelector('[data-timeline-row-kind="working"], [data-timeline-row-kind="thinking"], [data-timeline-row-kind="work-live"], [data-thread-now-line="true"] svg.lucide-circle-dashed')||a?.querySelector('button[aria-label="Stop generation"], button[aria-label="Stopping"]'))i=!0,e="think";if(t.querySelector("[data-workflow-expanded], [data-workflow-opening]"))s=!0;let l=t.querySelectorAll('[data-v2-item-type="subagent"]:is([aria-description="Running"],[aria-description="Waiting"],[aria-description="Queued"])').length,p=document.querySelectorAll('[data-testid="thread-subagents-panel"] .bg-info').length,x=Boolean(t.querySelector('[data-thread-now-line="true"] svg.lucide-circle-dashed'));o=Math.max(l,p,x?1:0)}if(a)for(let l of a.querySelectorAll('button, [role="switch"]')){if(!(l.textContent||l.getAttribute("aria-label")||l.getAttribute("title")||"").toLowerCase().includes("ultracode"))continue;if(l.getAttribute("aria-pressed")==="true"||l.getAttribute("aria-checked")==="true"||l.getAttribute("data-state")==="on"||l.getAttribute("data-state")==="checked"||l.getAttribute("data-pressed")==="true"||l.dataset.active==="true"){n=!0;break}}let r=(getComputedStyle(document.documentElement).getPropertyValue("--t3bc-theme-tag")||"").replace(/["'\s]/g,"")==="matrix";return{workingDom:i,sceneDom:e,ultracodeDomActive:n,workflowDomActive:s,domSubagentCount:o,isMatrixCss:r}}function Ct(){if(typeof window>"u"||window.__T3BC_PLUGIN_V1__)return;window.__T3BC_PLUGIN_V1__=!0;let t=(window.__T3BC_BRIDGE_URL__||"http://127.0.0.1:4193").replace(/\/+$/,"");if(!document.getElementById("t3bc-plugin-style")){let b=document.createElement("style");b.id="t3bc-plugin-style",b.textContent=yt,document.head.appendChild(b)}let a={themeId:"t3-busy-clawd",base:"t3-code",fx:"none",him:{},minis:[{},{},{},{},{}],idle:"default",computer:0,size:100,position:"right",showMinis:!0,maxMinis:4,overflowMode:"swarm",ticker:{enabled:!0,placement:"bottom-bar",showTokens:!0,showElapsed:!0,rotateSec:4.5,excludeDefaults:!1,customQuips:[]},hyperspace:{style:"backdrop-rail",trigger:"auto",opacity:0.72,warpSpeed:1,showInteractions:!0,previewMode:!1},effects:{enabled:!0,paperPlanes:!0,idleLife:!0,interactive:!0,celebrations:!0,intensityScaling:!0,matrixRain:"auto",matrixRainOpacity:0.24,sound:!1,soundVolume:0.25}},i=null,e={working:!1,scene:"idle",toolLabel:"Standing by",startedAt:null,activeSubagentCount:0,totalActiveSubagents:0,activeSubagents:[],tokens:{},workflows:[],interactions:[],activityIntensity:0,activeThemeId:null},n={...e,hyperspaceActive:!1,isMatrixTheme:!1},s=new J,o=new K,c=new Z,r=null,l=new Y({sound:s,onOpenSettings:()=>r?.openNativeTab(),onToggleHyperspacePreview:()=>{a={...a,hyperspace:{...a.hyperspace,previewMode:!a.hyperspace?.previewMode}},fetch(`${t}/api/config`,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(a)}).catch(()=>{})}});r=new tt({bridgeUrl:t,getConfig:()=>a,setConfig:(b)=>{a=b,p()},getCatalog:()=>i,getState:()=>n,sound:s});function p(){if(a?.effects?.enabled===!1)delete document.documentElement.dataset.t3bcPlugin;else document.documentElement.dataset.t3bcPlugin="1"}p(),fetch(`${t}/api/state`).then((b)=>b.ok?b.json():null).then((b)=>{if(b?.config){if(a=b.config,p(),r.active)r.renderPanel()}}).catch(()=>{}),fetch(`${t}/api/catalog`).then((b)=>b.ok?b.json():null).then((b)=>{if(b){if(i=b,r.active)r.renderPanel()}}).catch(()=>{});let x=null;function m(){try{x=new EventSource(`${t}/api/events`),x.addEventListener("config",(b)=>{try{let k=JSON.parse(b.data);if(k&&typeof k==="object"){if(a=k,p(),r.active)r.renderPanel()}}catch{}}),x.onerror=()=>{try{x.close()}catch{}setTimeout(m,4000)}}catch{}}m();let h=!1;async function u(){if(document.hidden||h)return;h=!0;try{let b=lt(),k=b?`?threadId=${encodeURIComponent(b)}`:"",S=await fetch(`${t}/api/telemetry${k}`);if(S.ok){let M=await S.json();if(M&&typeof M==="object")e=M}}catch{}h=!1}u(),setInterval(u,750),new MutationObserver(()=>{r.scanAndMount()}).observe(document.body,{childList:!0,subtree:!0});let f=window.matchMedia("(prefers-reduced-motion: reduce)"),v=!1;function C(b){if(!document.hidden){let k=document.querySelector("[data-chat-canvas]")||document.querySelector("[data-side-chat-pane]"),S=k?.querySelector('[data-chat-composer-form="true"]')||document.querySelector('[data-chat-composer-form="true"]'),M=S?.closest('[data-slot="composer-host"] > div')||S?.parentElement||null,P=wt(k,S),O=Math.max(Number(e.activeSubagentCount)||0,P.domSubagentCount),D=Boolean(e.working||P.workingDom),q=P.sceneDom==="shielded"?"shielded":e.working?e.scene:P.sceneDom||e.scene||"idle",W=a?.hyperspace||{},F=W.trigger||"auto",G=Boolean(P.workflowDomActive||e.workflows&&e.workflows.length>0),z=W.style!=="off"&&(Boolean(W.previewMode)||F==="always"||P.ultracodeDomActive||G||F==="auto"&&O>=2);if(z&&!v)s.play("hyperspace",a);v=z;let N=Boolean(P.isMatrixCss||e.activeThemeId==="matrix");n={...e,threadId:lt()||e.threadId,working:D,scene:q,activeSubagentCount:O,ultracodeDomActive:P.ultracodeDomActive,hyperspaceActive:z,isMatrixTheme:N,celebrating:b<l.celebrateUntil};let U=Boolean(f.matches);l.update({composerAnchor:M,config:a,state:n,nowMs:b,reducedMotion:U}),o.update({pane:k,composerAnchor:M,composerForm:S,config:a,state:n,nowMs:b}),c.update({pane:k,composerAnchor:M,config:a,state:n,nowMs:b,reducedMotion:U}),r.scanAndMount()}requestAnimationFrame(C)}requestAnimationFrame(C),window.__T3BC_RUNTIME__={getConfig:()=>a,getState:()=>n,openSettings:()=>r.openNativeTab(),pet:()=>l.hitEl?.click()}}Ct();})();
