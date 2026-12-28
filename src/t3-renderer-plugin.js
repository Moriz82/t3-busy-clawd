(()=>{var P={idle:{label:"Standing by",scene:"idle",group:"Resting"},sleep:{label:"Out of usage",scene:"sleep",group:"Resting"},done:{label:"Finished",scene:"done",group:"Resting"},think:{label:"Thinking",scene:"think",group:"Thinking"},plan:{label:"Drafting a plan",scene:"plan",group:"Thinking"},todo:{label:"Updating the to-do list",scene:"plan",group:"Thinking"},compact:{label:"Compacting context",scene:"compact",group:"Thinking"},skill:{label:"Reading a skill",scene:"read",group:"Thinking"},read:{label:"Reading files",scene:"read",group:"Code"},search:{label:"Searching the code",scene:"read",group:"Code"},edit:{label:"Editing a file",scene:"code",group:"Code"},write:{label:"Writing a new file",scene:"code",group:"Code"},command:{label:"Running a command",scene:"command",group:"Code"},test:{label:"Running tests",scene:"command",group:"Code"},build:{label:"Building",scene:"command",group:"Code"},install:{label:"Installing packages",scene:"command",group:"Code"},git:{label:"Using Git",scene:"command",group:"Code"},web:{label:"Searching the web",scene:"web",group:"Web and desktop"},browser:{label:"Driving a browser",scene:"mouse",group:"Web and desktop"},desktop:{label:"Using the desktop",scene:"mouse",group:"Web and desktop"},image:{label:"Working on an image",scene:"code",group:"Web and desktop"},reply:{label:"Writing a reply",scene:"reply",group:"T3 Code"},message:{label:"Messaging a thread",scene:"reply",group:"T3 Code"},delegate:{label:"Starting an agent",scene:"team",group:"T3 Code"},wait:{label:"Waiting for agents",scene:"team",group:"T3 Code"},thread:{label:"Organizing threads",scene:"read",group:"T3 Code"},handoff:{label:"Handing off",scene:"reply",group:"T3 Code"},schedule:{label:"Scheduling a task",scene:"plan",group:"T3 Code"},preview:{label:"Showing a visual",scene:"web",group:"T3 Code"},pr:{label:"Working on a pull request",scene:"code",group:"T3 Code"},issue:{label:"Working on an issue",scene:"reply",group:"T3 Code"},checkpoint:{label:"Saving a checkpoint",scene:"command",group:"T3 Code"},approval:{label:"Waiting for approval",scene:"shielded",group:"Needs you"},question:{label:"Asking you a question",scene:"shielded",group:"Needs you"},secret:{label:"Waiting for a secret",scene:"shielded",group:"Needs you"},error:{label:"Hit an error",scene:"stuck",group:"Needs you"}};var zt=24;function he(t,e,a){let s=[],o=new Map;for(let n=0;n<e;n++){let i=new Map;for(let l=0;l<t;){let r=a(l,n),c=l+1;while(c<t&&a(c,n)===r)c++;if(r!==null){let d=`${l},${c},${r}`,p=o.get(d)??[l,n,c-l,0,r];if(p[3]===0)s.push(p);p[3]++,i.set(d,p)}l=c}o=i}return s}function As(t,e){let a=24/e,s=t.findIndex((o)=>/[#@_]/.test(o));return{left:(t[0].length-a)/2,top:s===-1?t.length:s,wide:a}}function Cs(t,e){let a=t[0]?.length??0,s=new Set,o=new Set,n=(i,l)=>i>=0&&i<a&&l>=0&&l<t.length&&t[l][i]!=="."&&t[l][i]!=="_";for(let i=0;i<a*t.length;i++){if(o.has(i)||!n(i%a,Math.floor(i/a)))continue;let l=[i];o.add(i);for(let r of l)for(let c=-1;c<=1;c++)for(let d=-1;d<=1;d++){let[p,u]=[r%a+d,Math.floor(r/a)+c];if(!n(p,u)||o.has(u*a+p))continue;o.add(u*a+p),l.push(u*a+p)}if(l.filter((r)=>e(r%a)).length*2>l.length)l.forEach((r)=>s.add(r))}return s}function pe({colors:t,art:e=[],dot:a=2}){let s={body:t.body,hands:t.hands,eyes:t.eyes??null,cut:null,front:[],crown:[],around:[]};if(e.length===0)return s;let{left:o,top:n,wide:i}=As(e,a),l=(u,h)=>h>=n&&u>=o&&u<o+i,r=(u,h)=>{let b=e[h][u];if(b==="."||b==="_")return null;if(b==="#"||b==="@")return l(u,h)?null:t.body;return b==="-"?t.hands:t[b]},c=(u)=>he(e[0].length,e.length,(h,b)=>u(h,b)?r(h,b):null).map(([h,b,m,v,f])=>[(h-o)*a,(b-n)*a,m*a,v*a,f]),d=Cs(e.slice(0,n),(u)=>(u-o)*a>=4&&(u-o)*a<20),p=(u,h)=>d.has(h*e[0].length+u);if(s.front=c(l),s.crown=c(p),s.around=c((u,h)=>!l(u,h)&&!p(u,h)),e.some((u)=>u.includes("_"))){let u=e.slice(n);s.cut=he(i,u.length,(h,b)=>u[b][o+h]==="_"?null:t.body).map(([h,b,m,v,f])=>[h*a,b*a,m*a,v*a,f]),s.cut.push([0,u.length*a,24,48,t.body])}return s}var Ns=(t,e)=>t<=20&&e<=22?2:t<=48&&e<=44?1:0.5;function Xe({frameWidth:t,frameHeight:e,rows:a,fps:s,dot:o,hat:n},i){let l=o??Ns(t,e),r=Object.keys(a),c=new Map,d=(p,u,h)=>{let b=`${p}/${u}/${h}`,m=c.get(b);if(m)return m;let[v,f]=[u*t,r.indexOf(p)*e],w=(x,k)=>{let S=((f+k*h)*i.width+v+x*h)*4;if(i.data[S+3]<128)return null;return`#${(i.data[S]<<16|i.data[S+1]<<8|i.data[S+2]).toString(16).padStart(6,"0")}`},y=l*h;return m=he(Math.floor(t/h),Math.floor(e/h),w).map(([x,k,S,A,R])=>[(x*h-t/2)*l,(k*h-e)*l,S*y,A*y,R]),c.set(b,m),m};return{rows:a,row:(p)=>p.find((u)=>Object.hasOwn(a,u)),hat(p){let u=Array.isArray(n)?n:n?.[p]??n?.idle;return u?[(u[0]-t/2)*l,(u[1]-e)*l]:null},at(p,u,h){return d(p,Math.floor(Math.max(0,u)*s/10)%a[p],h&&l<1?2:1)}}}var be="#d97757",sa="#bf5f3e",Ts="#1f1e1d",Ms="#7f958a",Je=38,Ps=2,Ls=12,ue=17,Is=33.4,ht=(t)=>Math.round(t*2)/2,Ze=new WeakMap,ta=(t,{isMini:e,isBare:a,hasHat:s,hat:o,t:n,names:i})=>({look:t,isMini:e,isBare:a,hasHat:s,hat:o,t:n,names:i,isSheet:t!==null&&"rows"in t,at:null,laptop:null});function Rs(t){let e=Ze.get(t.paint);if(e)return e;let{paint:a}=t,{parts:s,origin:o,head:n}=a,i={now:null,props:0};Object.defineProperties(a,{parts:{get:()=>s,set(l){if(s=l,i.now!==null&&i.now.parts===null)i.now.parts=l,l.push=(r)=>Os(t,i,r)}},origin:{get:()=>o,set(l){o=l;let{now:r}=i;if(r!==null&&r.who!==r.lead)r.who=l===r.leadAt?r.lead:r.minis.get(l)??r.who}},head:{get:()=>n,set(l){if(n=l,i.now!==null&&i.props===0)Bs(t,i.now,l)}}});for(let{desk:l}of t.COMPUTER.turns)for(let r of["behind","keys"]){let c=l[r];l[r]=(...d)=>{i.props++,c(...d),i.props--}}return Ze.set(a,i),i}var Y=(t,e)=>{t[t.length]=e};function Os(t,e,a){let{now:s}=e,{parts:o,who:n}=s,i=a[4];if(s.isRaw||e.props>0)return Y(o,a);if(n!==null&&n.isMini)return $s(t,s,n,a);let l=s.scene==="bar"?Ds(s,a[0]):n;if(l===null||l.look===null)return Y(o,a);if(l!==n&&i===be&&a[2]===12)return na(t,s,l,a);let[,,r,c]=a;if(i===be){if(fe(r,c)||_s(t,s))return Y(o,a);if(s.body=a,!l.isSheet)Y(o,[a[0],a[1],r,c,l.look.body]);return}if(s.body=null,i===sa&&r>1){if(!l.isSheet)Y(o,[a[0],a[1],r,c,l.look.hands]);return}oa(o,l,a,24,12,4)}var fe=(t,e)=>t===3&&e===3||e===1&&(t===3||t===6),_s=(t,e)=>e.scene==="compact"&&e.press>=10&&t.paint.drop===e.down,Ds=(t,e)=>e<t.leadAt+5?t.guests[0]:e>=t.leadAt+43?t.guests[1]:t.lead;function oa(t,e,a,s,o,n){let[i,l,r,c,d]=a,{at:p,look:u,isSheet:h}=e;if(!(d===Ts&&p!==null&&(h||u.eyes)&&r<=n&&c<=n&&r>=1&&c>=1&&i>=p[0]&&i+r<=p[0]+s+p[2]&&l>=p[1]&&l+c<=p[1]+o))Y(t,a);else if(!h)Y(t,[i,l,r,c,u.eyes])}function $s(t,e,a,s){let{parts:o}=e,[n,i,l,r,c]=s;if(a.look===null)return Y(o,s);let d=n-ht(t.paint.origin),p=d>=ue&&i-ht(t.paint.drop)>=Is;if(c===be){let u=p?r>1?e.lead.look:null:a.look;if(p||fe(l,r)||d>=ue)return Y(o,u?.body&&!fe(l,r)?[n,i,l,r,u.body]:s);if(l===12)return na(t,e,a,s);if(!a.isSheet)Y(o,[n,i,l,r,a.look.body]);return}if(c===sa){if(!a.isSheet)Y(o,[n,i,l,r,a.look.hands]);return}if(c===Ms&&l===16&&d===ue)a.laptop=o.length;if(a.isBare&&a.at!==null&&Hs(a.at,s)){if(a.laptop!==null)o[a.laptop]=[...o[a.laptop].slice(0,4),c];a.laptop=null;return}oa(o,a,s,12,9,2)}var Hs=([t,e],[a,s,o])=>s<e&&(o===4&&a===t+4||o===8&&a===t+2);function me(t,e){t.isRaw=!0,e(),t.isRaw=!1}function na(t,e,a,s){let{paint:o}=t,[n,i,,l]=s;if(a.at=[n,i,0],!a.isSheet&&a.look.cut===null)Y(e.parts,[n,i,12,l,a.look.body]);me(e,()=>{let{fit:r}=o;if(o.fit=[n-ht(o.origin),i-ht(o.drop)],a.isSheet)ra(t,a,0,0,22);else{if(a.look.cut!==null)ft(t,a.look.cut,0,0,l*2);ia(t,a,0,0,l*2)}o.fit=r})}function Bs(t,e,[a,s]){let o=e.who,{body:n}=e;if(n===null||o===null||o.isMini||o.look===null)return;e.body=null;let{paint:i}=t,[l,r]=[Math.round(a),Math.round(s)],[c,d,,p]=n;o.at=[ht(i.origin)+l,ht(i.drop)+r,i.wider],me(e,()=>{if(o.isSheet)return ra(t,o,l+Math.round(i.wider/2),r,Math.min(48-r,20));let u=d+p-ht(i.drop)-r;if(o.look.cut!==null&&d===o.at[1]&&c<=o.at[0])e.parts.length--,ft(t,o.look.cut,l,r,u);ia(t,o,l,r,u)})}var ea=(t,e)=>t<8?t:t>16?t+e:t+Math.round(e/2);function ft(t,e,a,s,o,n=0){let{wider:i}=t.paint;for(let[l,r,c,d,p]of e){let u=Math.min(d,o-r);if(u<=0)continue;let[h,b]=[ea(l,i)+n,ea(l+c,i)+n];t.put(a+h,s+r,b-h,u,p)}}function ia(t,{look:e,hasHat:a},s,o,n){if(ft(t,e.around,s,o,n),!a)ft(t,e.crown,s,o,n);if(e.front.length===0||t.isBack())return;let{turned:i,wider:l}=t.paint;if(i===0)ft(t,e.front,s,o,n);else t.within(s,o,s+zt+l,o+n,()=>ft(t,e.front,s,o,n,i))}function ra(t,e,a,s,o){let[n,i]=[a+zt/2,s+o],l=e.look.row(e.names);for(let[c,d,p,u,h]of e.look.at(l,e.t,e.isMini))t.put(n+c,i+d,p,u,h);let r=e.hat?e.look.hat(l):null;if(r)t.WARDROBE.hat[e.hat].draw(Math.round(n+r[0]-zt/2),Math.round(i+r[1]))}var aa=(t,e)=>[...t&&t!=="idle"?[t,P[t]?.scene]:[],e,"idle"];function la(t,e,{lead:a,minis:s,action:o,miniActions:n=[]}){let[i,l,r,c,d={helpers:[],room:0},p=0,u,h,b={}]=e;if(a===null&&s.every((M)=>M===null))return t.frame(...e);let m=Rs(t),{WARDROBE:v}=t,f=(M,F)=>F!==void 0&&Object.hasOwn(v[M],F)?F:void 0,w=(M)=>Boolean(s[M]&&"rows"in s[M]),y=(M,F={},ut)=>{let tt=f("hat",F.hat),Et=w(M)||!tt&&!f("clothes",F.clothes)&&!f("accessory",F.accessory);return ta(s[M]??null,{isMini:!0,isBare:Et,hasHat:tt!==void 0,hat:tt,t:ut,names:aa(n[M],n[M]?void 0:"idle")})},x=b.outfit??{},k=f("hat",x.hat),S=i==="spent"||i==="sleep"&&(b.cap??0)>0,A=ta(a,{isMini:!1,isBare:!1,hasHat:k!==void 0||S,hat:k,t:l,names:aa(o,i)}),[R,D]=b.guests??[],{helpers:E}=d;if(E.some((M)=>w(M.place)))E=E.map((M)=>w(M.place)?{...M,wears:void 0}:M);let T=d.room*Je,I={parts:null,isRaw:!1,who:null,body:null,lead:A,leadAt:T+Ls,minis:new Map(d.helpers.map((M)=>[T-(M.place+1)*Je+Ps,y(M.place,M.wears,M.age)])),guests:i==="bar"?[y(0,R,l),y(1,D,l)]:null,scene:i,down:p,press:b.press?.p??l%t.ROUND},{planes:B=[]}=b,O=Object.assign([...B],{forEach:(M)=>me(I,()=>B.forEach(M))}),G={...b,planes:O,...A.isSheet&&{outfit:{},silly:void 0}};m.now=I;try{t.frame(i,l,r,c,E===d.helpers?d:{...d,helpers:E},p,A.isSheet?void 0:u,h,G)}finally{m.now=null,m.props=0}return delete I.parts.push,I.parts}var ge=[{id:"clawd",name:"Clawd",group:"Claude",about:"The original, just as he always was."},{id:"opus",name:"Opus",group:"Claude",about:"Plum, with the golden horns of a lyre.",colors:{body:"#93406f",hands:"#742d56",a:"#f0c04c",b:"#c98f2b"},art:[".aa..........aa.","aa............aa","aa............aa","bab..........bab",".bbb########bbb.","..############..","..##@######@##..","..##@######@##.."]},{id:"sonnet",name:"Sonnet",group:"Claude",about:"Rose, with a long white quill behind the ear.",colors:{body:"#d27088",hands:"#b2536c",a:"#fbf7ef",b:"#8e9bb8",c:"#4d566b"},art:["..............bb","............baab","...........baab.","..........baab..",".........caab...",".........cbb....","..#######c####..","..############..","..##@######@##..","..##@######@##.."]},{id:"haiku",name:"Haiku",group:"Claude",about:"A small round bud with two leaves.",colors:{body:"#79ad5c",hands:"#5c8d43",a:"#3f7d3c",b:"#a5d67c"},art:[".aaa....bbb.","aaaaa..bbbbb","..aaaabbbb..",".....aa.....","_##########_","############","##@######@##","##@######@##"]},{id:"fable",name:"Fable",group:"Claude",about:"The fox from the oldest stories.",colors:{body:"#a8432f",hands:"#5a2a26",a:"#a8432f",b:"#f3dcc3",c:"#5a2a26"},art:["c..........c","cc........cc","aba......aba","abba....abba","############","############","##@######@##","bb@######@bb","bbbb#cc#bbbb","bbbbbbbbbbbb"]},{id:"mythos",name:"Mythos",group:"Claude",about:"A violet unicorn with a mane of stars.",colors:{body:"#7752d1",hands:"#5a3aa8",a:"#fff0b8",b:"#e6b94a",c:"#e58bd8",d:"#63d2e8"},art:[".......a........",".......a........","......bb........","......aaa.ccc...","......bbbcccddd.","..######ccccddd.","..############dc","..##@######@##dc","..##@######@##dc"]},{id:"codex",name:"Codex",group:"Codex",about:"A steel robot with a lit visor and an antenna.",colors:{body:"#8d9bab",hands:"#66758a",eyes:"#7df5d2",a:"#25303d",b:"#ff6b57",c:"#66758a"},art:["..bb............","..bb............","..c.............","..c.............","..############..","cc#aaaaaaaaaa#cc","cc#a@aaaaaa@a#cc","..#a@aaaaaa@a#..","..#aaaaaaaaaa#.."]},{id:"astra",name:"Astra",group:"Codex",about:"Night blue, with a bright star overhead.",colors:{body:"#354a9c",hands:"#25357a",eyes:"#fff3c4",a:"#ffd95a",b:"#fff6d0",c:"#8ea6f2"},art:[".....aa.....",".....aa.....","..aaabbaaa..","....abba....","...aa..aa...","#c########c#","############","##@######@##","c#@######@##","####c####c##","############","##c####c####"]},{id:"sol",name:"Sol",group:"Codex",about:"A little sun with rays all round.",colors:{body:"#f4b32e",hands:"#d98a1c",a:"#ef7b22",b:"#f9d66e"},art:["..a....aa....a..","...a...aa...a...","...aa.aaaa.aa...","a..aaaaaaaaaa..a",".aa_########_aa.","..a##########a..","..##@######@##..","aa##@######@##aa"]},{id:"terra",name:"Terra",group:"Codex",about:"A small blue planet with a pine wood on top.",colors:{body:"#3b8fd0",hands:"#2a6c9f",a:"#2f7a45",b:"#8a5a35",c:"#4fa75b"},art:["...a........","..aaa....a..","..aaa...aaa.",".aaaaa..aaa.","...b.....b..","cccccccccccc","cc##cccc##cc","##@######@##","##@######@##","##ccc#######","###cc###ccc#"]},{id:"luna",name:"Luna",group:"Codex",about:"The silver rabbit in the moon.",colors:{body:"#aab2d6",hands:"#8089b3",a:"#aab2d6",b:"#eec3d8",c:"#8089b3"},art:["..aa....aa..","..aba...aba.","..aba...aba.","..aba...aba.","..aa....aa..","_##########_","#######cc###","##@####cc@##","##@######@##","#cc#########"]},{id:"antigravity",name:"Antigravity",group:"Antigravity",about:"Bright blue, with a golden ring round the head.",colors:{body:"#3f73ee",hands:"#2c53b8",a:"#ffcf4a",b:"#e59a2f",c:"#9dbcff"},art:["....bbbbbbbbbb....","..bbb........bbb..",".ab............ba.","aaa############aaa",".aaaaaaaaaaaaaaaa.","...##@######@##...","...##@######@##...","...############...","...########cc##..."]},{id:"neon",name:"Neon",group:"Antigravity",about:"Hot pink with a buzzing cyan mohawk.",colors:{body:"#f0439b",hands:"#b92873",a:"#38e8f0",b:"#d6fdff"},art:[".....a...a..","...a.aa..aa.","...aaaba.aba","....abbaabba","....abbbbba.","############","############","##@######@##","##@######@##"]},{id:"carbon",name:"Carbon",group:"Antigravity",about:"Dark and cut like a gem, wearing its diamond.",colors:{body:"#59616d",hands:"#3f4650",eyes:"#eafcff",a:"#c9f4ff",b:"#7fd3ee",c:"#4aa3c7",d:"#ffffff",e:"#7b8593"},art:["...dabbbbc..","..daabbbbcc.","...aabbbcc..","....abbcc...",".....bc.....","__########__","_###ee#####_","##@ee####@##","##@######@##"]},{id:"helium",name:"Helium",group:"Antigravity",about:"Lilac, and held up by a red balloon.",colors:{body:"#c3a4ea",hands:"#9d7cc9",a:"#f2545b",b:"#ffc2c4",c:"#8d93a3"},art:[".........aaaa...","........abaaaa..","........abaaaa..","........aaaaaa..",".........aaaa...","..........c.....",".........c......","..############.."]},{id:"hydrogen",name:"Hydrogen",group:"Antigravity",about:"The lightest: one drop and one electron.",colors:{body:"#4fc6e8",hands:"#2f9ec2",a:"#ffffff",b:"#ff7a59",c:"#4fc6e8"},art:[".......cc.......","......cccc....bb",".....cccccc...bb","...cccccccccc...","..############..","..#aa#########..","..##@######@##..","..##@######@##.."]},{id:"grok",name:"Grok",group:"Cursor",about:"A lime green visitor with two feelers.",colors:{body:"#b5cf3a",hands:"#8ba324",a:"#e4f58a",b:"#8ba324"},art:["aa..........aa","aa..........aa","..b........b..","...b......b...","...b......b...","._##########_.",".############.",".##@######@##.",".##@######@##."]},{id:"deepseek",name:"DeepSeek",group:"DeepSeek",about:"An anglerfish with its own lamp.",colors:{body:"#1d7f86",hands:"#125a61",eyes:"#e9fff2",a:"#fff2a0",b:"#125a61",c:"#4fb3ad",d:"#f4f1ea"},art:[".........bbbbb......","........b.....b.....","........b......b....",".......bb......aa...","....############aa..","cc..############....",".ccc##@######@##....",".ccc##@######@##....","cc..############....","....#d#d#dd#d#d#...."]},{id:"gx10",name:"GX10",group:"GX10",about:"The machine under the desk: fins, vents and lights.",colors:{body:"#b08d57",hands:"#836539",a:"#5c4a30",b:"#7ef08a",c:"#d9bb85"},art:["..cccccccccccc..","aa############aa","..############..","aa##@######@##aa","..##@######@##..","aa############aa","..#a#a#a#a#bb#..","..#a#a#a#a####.."]},{id:"opencode",name:"OpenCode",group:"OpenCode",about:"Stands between two brackets.",colors:{body:"#c9bda6",hands:"#a19377",a:"#e2703a"},art:["aaa..............aaa","aa................aa","aa..############..aa","aa..############..aa","aa..##@######@##..aa","aa..##@######@##..aa","aa..############..aa","aa..############..aa","aa..############..aa","aaa.############.aaa"]},{id:"generic",name:"Visitor",group:"Other",about:"Whoever this is. For models nobody has met yet.",colors:{body:"#8e8ba0",hands:"#6c697e",a:"#6f93e6"},art:["....aaaa....","...a...aa...","......aa....",".....aa.....","............",".....aa.....","############","############","##@######@##","##@######@##"]}];var Gs=ge.map(({id:t,name:e,group:a,about:s})=>({id:t,name:e,group:a,about:s})),Ut=[{id:"opus",label:"Opus",group:"Claude",avatar:"opus"},{id:"sonnet",label:"Sonnet",group:"Claude",avatar:"sonnet"},{id:"haiku",label:"Haiku",group:"Claude",avatar:"haiku"},{id:"fable",label:"Fable",group:"Claude",avatar:"fable"},{id:"mythos",label:"Mythos",group:"Claude",avatar:"mythos"},{id:"claude",label:"Other Claude models",group:"Claude",avatar:"clawd"},{id:"astra",label:"Astra",group:"Codex",avatar:"astra"},{id:"sol",label:"Sol",group:"Codex",avatar:"sol"},{id:"terra",label:"Terra",group:"Codex",avatar:"terra"},{id:"luna",label:"Luna",group:"Codex",avatar:"luna"},{id:"gpt",label:"Other GPT models",group:"Codex",avatar:"codex"},{id:"neon",label:"Neon",group:"Antigravity",avatar:"neon"},{id:"carbon",label:"Carbon",group:"Antigravity",avatar:"carbon"},{id:"helium",label:"Helium",group:"Antigravity",avatar:"helium"},{id:"hydrogen",label:"Hydrogen",group:"Antigravity",avatar:"hydrogen"},{id:"gemini",label:"Other Gemini models",group:"Antigravity",avatar:"antigravity"},{id:"grok",label:"Grok",group:"Cursor",avatar:"grok"},{id:"composer",label:"Composer",group:"Cursor",avatar:"grok"},{id:"deepseek",label:"DeepSeek",group:"Open models",avatar:"deepseek"},{id:"gx10",label:"GX10",group:"Open models",avatar:"gx10"}],mt=[{id:"claudeAgent",label:"Claude",avatar:"clawd"},{id:"codex",label:"Codex",avatar:"codex"},{id:"cursor",label:"Cursor",avatar:"grok"},{id:"opencode",label:"OpenCode",avatar:"opencode"},{id:"antigravity",label:"Antigravity",avatar:"antigravity"},{id:"acpRegistry",label:"Other agents",avatar:"generic"},{id:"remote",label:"Remote",avatar:"generic"}],we=new Map(ge.map((t)=>[t.id,t.colors?pe(t):null])),Ct=new Map;function K(){return[...Gs,...[...Ct.values()].map(({info:t})=>t)]}async function Ws(t){let e=Uint8Array.from(atob(t),(i)=>i.charCodeAt(0)),a=await createImageBitmap(new Blob([e],{type:"image/png"}),{premultiplyAlpha:"none",colorSpaceConversion:"none"}),{width:s,height:o}=a,n=new OffscreenCanvas(s,o).getContext("2d",{willReadFrequently:!0});return n.drawImage(a,0,0),a.close(),{width:s,height:o,data:n.getImageData(0,0,s,o).data}}async function ha(t,e=Ws){let a=new Map,s=[];for(let{id:o,rev:n,name:i,about:l,type:r,manifest:c,png:d}of t??[]){let p=Ct.get(o);if(p?.rev===n){a.set(o,p);continue}let u={rev:n,info:{id:o,name:i,group:"Your sprites",about:l,custom:!0},look:we.get("generic")};if(a.set(o,u),r==="skin")u.look=pe(c);else s.push(e(d).then((h)=>u.look=Xe(c,h)))}Ct=a,await Promise.all(s)}var Fs=(t)=>we.has(t)||Ct.has(t),ca=(t)=>(Ct.get(t)??{look:we.get(t)??null}).look,pa=(t)=>String(t??"").toLowerCase().split(/[^a-z0-9]+/),da=(t)=>{let e=pa(t);return Ut.find(({id:a})=>e.includes(a))};function at({driver:t,provider:e,model:a}={},{lead:s,providers:o={},models:n={}}={}){let i=da(a),l=(d,p)=>p!=null&&Object.hasOwn(d,p)?d[p]:void 0,r=mt.find(({id:d})=>d===t)??mt.find(({id:d})=>d===e);return[s,l(n,String(a??"")),l(n,i?.id),l(o,e),l(o,t),i?.avatar,r?.avatar==="generic"?void 0:r?.avatar,da(e)?.avatar,mt.find(({id:d})=>pa(e).includes(d))?.avatar].find((d)=>d!==void 0&&Fs(d))??"generic"}function J(t,e,{lead:a="clawd",minis:s=[],action:o,miniActions:n}={}){return la(t,e,{lead:ca(a),minis:s.map(ca),action:o,miniActions:n})}var zs=new Set(["draft","settings"]);function ve({pathname:t="",hash:e=""}){return e.startsWith("#/")?e.slice(1).split(/[?#]/)[0]:t}function ye(t){let e=ve(t).split("/").filter(Boolean);if(!(e[0]==="linked"?e.length===4:e.length===2&&!zs.has(e[0])))return null;try{return decodeURIComponent(e.at(-1))}catch{return null}}function ua(t,e){if(t.style==="off")return!1;return Boolean(t.previewMode||t.trigger==="always"||e.ultracode&&e.working||e.workflows?.length>0||t.trigger==="auto"&&e.activeSubagentCount>=2)}function xe(t){if(t.workflows?.length>0)return"Workflow";return t.ultracode?"Ultracode":"Agents at work"}class ke{constructor(){this.ctx=null}ensureCtx(){if(typeof window>"u")return null;let t=window.AudioContext||window.webkitAudioContext;if(!t)return null;if(!this.ctx)try{this.ctx=new t}catch{return null}if(this.ctx.state==="suspended")this.ctx.resume().catch(()=>{});return this.ctx}tone(t,e,a,s,o="triangle",n=null){let i=this.ensureCtx();if(!i)return;let l=i.currentTime+e,r=i.createOscillator(),c=i.createGain();if(r.type=o,r.frequency.setValueAtTime(t,l),n)r.frequency.exponentialRampToValueAtTime(n,l+a);c.gain.setValueAtTime(0.0001,l),c.gain.linearRampToValueAtTime(Math.max(0.01,Math.min(0.4,s*0.25)),l+0.012),c.gain.exponentialRampToValueAtTime(0.0001,l+a),r.connect(c),c.connect(i.destination),r.start(l),r.stop(l+a+0.02)}play(t,e){if(!e?.effects?.sound)return;let a=Number(e.effects.soundVolume??0.25);this.playForced(t,a)}playForced(t,e=0.25){try{if(t==="done")this.tone(523.25,0,0.09,e,"triangle"),this.tone(659.25,0.08,0.09,e,"triangle"),this.tone(783.99,0.16,0.16,e,"triangle");else if(t==="spawn")this.tone(440,0,0.07,e*0.85,"sine",660);else if(t==="approval")this.tone(659.25,0,0.1,e,"sine"),this.tone(523.25,0.11,0.14,e,"sine");else if(t==="pet")this.tone(740,0,0.06,e*0.9,"triangle",988),this.tone(988,0.06,0.08,e*0.8,"triangle",1175);else if(t==="hyperspace")this.tone(220,0,0.26,e*0.7,"sawtooth",880)}catch{}}}var Us={c:"#d97757",h:"#bf5f3e",k:"#1f1e1d",w:"#f4f1ea",l:"#9aa8a0",g:"#2f8560",m:"#8fd0b1",o:"#f2bd4b",r:"#c8323c",b:"#6aabf1",p:"#c9d6ce",y:"#7f958a",v:"#a89af0",e:"#e0676f",s:"#f0d9b5",d:"#26343c"};var it=26,qt=(t)=>Math.round(t*2)/2,qs=(t)=>Math.max(0,Math.min(1,t)),z=(t,e,a)=>qs((t-e)/(a-e)),H=(t,e,a)=>(1-Math.cos(z(t,e,a)*Math.PI))/2,U=(t,e,a)=>t+(e-t)*a;class rt{constructor(){this.parts=[],this.dx=0,this.dy=0,this.window=[-1/0,-26,1/0,48]}r(t,e,a,s,o){let[n,i,l,r]=this.window,c=Math.max(n,qt(t+this.dx)),d=Math.max(i,qt(e+this.dy)),p=Math.min(l,qt(t+a+this.dx)),u=Math.min(r,qt(e+s+this.dy));if(p>c&&u>d)this.parts.push([c,d,p-c,u-d,o])}art(t,e,a,s=!1){a.forEach((o,n)=>{let i=s?[...o].reverse().join(""):o;for(let l of i.matchAll(/([^.])\1*/g))this.r(t+l.index,e+n,l[0].length,1,Us[l[1]])})}at(t,e,a){this.dx+=t,this.dy+=e,a(),this.dx-=t,this.dy-=e}within(t,e,a,s,o){let n=this.window;this.window=[Math.max(n[0],t+this.dx),Math.max(n[1],e+this.dy),Math.min(n[2],a+this.dx),Math.min(n[3],s+this.dy)],o(),this.window=n}line(t,e,a,s,o,n){let i=Math.max(1,Math.round(Math.max(Math.abs(a-t),Math.abs(s-e))));if(t===a||e===s)return this.r(Math.min(t,a),Math.min(e,s),Math.abs(a-t)+o,Math.abs(s-e)+o,n);for(let l=0;l<=i;l++)this.r(Math.round(U(t,a,l/i)),Math.round(U(e,s,l/i)),o,o,n)}}var Ee=["......g",".....gg","g...gg.","gg.gg..",".ggg...","..g...."],js=Ee.map((t)=>t.replaceAll("g","m")),ba=["......ee.",".....yeee","....ooye.","...ooooo.","..ooooo..",".soooo...",".ssoo....","kks......","k........"],Ys=["w........","ww.......","wkw......","wkkw.....","wkkkw....","wkkkkw...","wkkkkkw..","wkkkkkkw.","wkkkkwwww","wkwkkw...","ww.wkkw..","....www.."],Ks=["...kkkkk...","..kbbbbbk..",".kbbbbbbbk.","kbbbbbbbbbk","kbbbbbbbbbk","kbbbbbbbbbk","kbbbbbbbbbk","kbbbbbbbbbk",".kbbbbbbbk.","..kbbbbbk..","...kkkkk..."],Vs=["....wwwwww...",".....pwwp....",".....pwwp....",".....pwwp....","....pwwwwp...","...pwwwwwwp..","..pggggggggp.",".pggggggggggp",".pggggggggggp",".pppppppppppp"],Qs=[".cccccc.","cccccccc","cc....cc","......cc","....cccc","...ccc..","...cc...","........","...cc...","...cc..."],Xs=["........hh",".......hh.","......hh..",".....hh...","...yyh....","..yyy.....",".ooy......","ooo.......","oo........"],Js=["....pppp....","...pppppp...","..pp....pp..","..pp....pp..","..pp....pp..","oooooooooooo","oooooooooooo","oooookkooooo","oooookkooooo","oooookkooooo","oooooooooooo","oooooooooooo"],Zs=[".........www.","........wwwww","wwwwwwwwww.ww","wwwwwwwwww.ww","w.w.....wwwww","w.w......www."],to=["..ggggg..",".ggggggg.","gg.....gg","gg.....gg","gg..g..gg","gg.....gg","gg.....gg",".ggggggg.","..ggggg.."];function eo([t,e,a,s],o){let n=Math.floor((s-1)/4)-2,i=Math.floor(o/56),l=o%56,r=i+1,c=[0,3,3,6,6,3,0,3][r%8],d=(a-5-c)*[0.6,0.8,0.5,0.75,0.9,0.6,0.4,0.8][r%8],p=l<23?d*(1-z(l,16,23)):Math.min(d*1.1,(l-23)*1.2);return[t+2+c+p,e+3+(1+i%n)*4]}function fa(t,e,a,s,o){if(t.r(e+1,a,7,9,s),t.r(e,a+1,9,7,s),t.r(e+2,a+4,5,1,"#f4f1ea"),o)t.r(e+4,a+2,1,5,"#f4f1ea")}var Nt=(t,e,a,s,o)=>{t.r(e+1,a,5,7,s),t.r(e,a+1,7,5,s),t.r(e+2,a+2,3,3,o)};function ma(t){let e=[0,1,2];for(let a=0;a<t%6;a++){let s=a%2;[e[s],e[s+1]]=[e[s+1],e[s]]}return e}var jt={plan:{still:90},done:{still:6},edit:{still:38,over(t,e,a){let[s,o]=eo(e,a);t.art(s+1,o-8+(a%4<2?0:1),ba)}},write:{still:44,back:"#26343c",glass(t,e){let a=e%80,s=26*H(a,72,80),o=-26*(1-H(a,0,7));t.at(0,s+o,()=>{t.r(3,1,15,22,"#f4f1ea"),t.r(18,6,5,17,"#f4f1ea"),t.r(18,1,1,5,"#9aa8a0"),t.r(18,5,5,1,"#9aa8a0");for(let r=1;r<5;r++)t.r(18,1+r,r,1,"#c9d6ce");let n=[10,15,12,16,9];n.forEach((r,c)=>t.r(5,4+c*4,r*z(a,8+c*11,17+c*11),2,c===0?"#d97757":"#7f958a"));let i=Math.min(4,Math.floor(Math.max(0,a-8)/11)),l=n[i]*z(a,8+i*11,17+i*11);if(a<64)t.art(5+l,-3+i*4,ba)}),fa(t,23,14,"#2f8560",!0)}},test:{still:46,back:"#0c0c0c",glass(t,e){let a=e%64;for(let s=0;s<3;s++){let o=a>=12+s*13,n=1+s*8;if(o)t.art(2,n,js);else t.r(4,n+2,a>=s*13&&a%4<2?4:2,2,"#f2bd4b");t.r(12,n+2,[17,12,15][s],2,o?"#2f8560":"#4a5450")}},perch(t,e){t.art(-7,-10,Vs);for(let[a,s]of[[-2,0],[1,6],[-1,12]]){let o=(e+s)%18;t.r(a,-11-o*0.5,o>9?1:2,o>9?1:2,"#2f8560")}t.r(-4+Math.floor(e/4)%3*3,-3,1,1,"#8fd0b1")}},build:{still:56,back:"#26343c",glass(t,e){let a=e%84,s=["#d97757","#f2bd4b","#6aabf1","#8fd0b1"];for(let o=0;o<9;o++){let[n,i]=[o%3,Math.floor(o/3)],l=z(a,o*8,o*8+6)**2;if(a<o*8)break;let[r,c]=[1+n*10,U(-8,13-i*6,l)];t.r(r,c,9,5,s[(o+i)%4]),t.r(r+1,c,2,1,"#f4f1ea"),t.r(r+6,c,2,1,"#f4f1ea")}t.r(1,20,30,3,"#1f1e1d"),t.r(1,20,30*z(a,0,74),3,a>74?"#8fd0b1":"#2f8560")}},install:{still:30,back:"#0c0c0c",glass(t,e){let a=e%60,s=2*Math.abs(Math.sin(e*0.35));t.r(13,s,6,7,"#8fd0b1");for(let o=0;o<6;o++)t.r(10+o,7+s+o,12-o*2,1,"#8fd0b1");t.r(4,19,24,4,"#3a4742"),t.r(4,19,24*z(a,4,50),4,"#f2bd4b")},perch(t,e){let a=e%60,s=a<8?-30*(1-(a/8)**2):-3*Math.sin(Math.PI*z(a,8,13));t.at(0,s+16*H(a,50,58),()=>{t.r(-9,-14,18,14,"#c49a66"),t.r(-9,-14,18,3,"#a5784a"),t.r(-2,-14,4,7,"#f4f1ea"),t.r(-7,-4,5,1,"#8f6a41"),t.r(-7,-2,3,1,"#8f6a41")})}},git:{still:58,back:"#1f1e1d",glass(t,e){let s=e*0.55,o=Math.floor(s/9)-1;t.r(-4,17,40,2,"#8fd0b1");for(let n=o;n<o+8;n++){let i=n*9-s+4,l=(n%4+4)%4;if(l===0)t.line(i+3,17,i+9,5,2,"#f2bd4b");if(l===1)t.r(i,5,13,2,"#f2bd4b");if(l===2)t.line(i+3,5,i+9,17,2,"#f2bd4b")}for(let n=o;n<o+8;n++){let i=n*9-s+4,l=(n%4+4)%4;if(l===1||l===2)Nt(t,i,2.5,"#f2bd4b","#1f1e1d");else Nt(t,i,14.5,"#8fd0b1","#1f1e1d")}}},search:{still:12,over(t,[e,a,s,o],n){let i=e+s/2-7+Math.sin(n*0.13)*(s/2-8),l=a+o/2-7+Math.sin(n*0.21)*(o/2-7);t.at(Math.round(i),Math.round(l),()=>{for(let r=0;r<5;r++)t.r(8+r,8+r,3,3,"#bf5f3e");t.art(0,0,Ks),t.r(2,3,5,2,"#f4f1ea"),t.r(2,6,7,2,"#1f1e1d")})}},skill:{still:10,back:"#4b3b63",glass(t,e){let a=e%40;t.r(1,4,30,18,"#d97757"),t.r(2,3,13.5,17,"#f4f1ea"),t.r(16.5,3,13.5,17,"#f4f1ea"),t.r(15.5,3,1,18,"#bf5f3e");for(let s=0;s<4;s++)t.r(4,6+s*3.5,[9,8,9,5][s],1,"#7f958a"),t.r(19,6+s*3.5,[9,6,8,9][s],1,s===0?"#d97757":"#7f958a");if(a>26){let s=Math.cos(H(a,26,40)*Math.PI)*14;t.r(s>0?16:16+s,1,Math.abs(s),18,"#c9d6ce"),t.r(s>0?15+s:16+s,1,1,18,"#f2bd4b")}},perch(t,e){for(let[a,s,o]of[[-9,-9,0],[0,-13,8],[9,-8,16]]){let n=(e+o)%24;if(n>14)continue;let i=n>3&&n<11;t.r(a,s-(i?2:1),1,i?5:3,"#f2bd4b"),t.r(a-(i?2:1),s,i?5:3,1,"#f2bd4b")}}},todo:{still:40,back:"#4a6b86",glass(t,e){let a=e%66;t.r(4,1,24,23,"#bf5f3e"),t.r(5,3,22,21,"#f4f1ea"),t.r(11,0,10,4,"#7f958a");for(let s=0;s<3;s++){let o=6+s*6,n=a>10+s*15;if(t.r(7,o,5,5,"#1f1e1d"),t.r(8,o+1,3,3,"#f4f1ea"),t.r(15,o+1.5,[10,7,9][s],2,n?"#c9d6ce":"#7f958a"),n)t.art(7,o-2,Ee)}}},browser:{still:34,back:"#f4f1ea",bleed:!0,glass(t,e,a,s){let o=e%70,n=o>34;t.r(0,0,a,6,"#7f958a"),t.r(2,2,2,2,"#c8323c"),t.r(5,2,2,2,"#f2bd4b"),t.r(8,2,2,2,"#2f8560"),t.r(12,1.5,a-14,3,"#f4f1ea"),t.r(2,8,9,13,n?"#f2bd4b":"#6aabf1"),t.r(13,8,a-16,2,"#9aa8a0"),t.r(13,12,14,6,n&&o<40?"#bf5f3e":"#d97757"),t.r(15,14.5,10,1,"#f4f1ea"),t.r(13,20,a-19,2,"#9aa8a0");let i=[[0,a-10,s-9],[16,19,14],[40,19,14],[54,6,12],[70,a-10,s-9]],l=Math.max(1,i.findIndex(([u])=>o<u)),[r,c]=[i[l-1],i[l]],d=H(o,r[0],c[0]),p=o>30&&o<36?1:0;if(o>33&&o<40){let u=(o-33)*1.2+3;for(let[h,b]of[[-1,0],[0,-1],[-0.8,-0.8],[0.8,-0.8],[-0.8,0.8]])t.r(19+h*u,14+b*u,1.5,1.5,"#1f1e1d")}t.art(U(r[1],c[1],d)+p,U(r[2],c[2],d)+p,Ys)}},image:{still:52,back:"#5d4634",glass(t,e){let a=e%90,s=20*z(a,4,64);t.r(0,0,32,24,"#f2bd4b"),t.r(2,2,28,20,"#f4f1ea");let o=(r,c)=>t.within(2,2+r,30,2+r+c,()=>{t.r(2,2,28,20,"#6aabf1"),t.r(21,4,6,4,"#f2bd4b"),t.r(22,3,4,6,"#f2bd4b");for(let d=0;d<13;d++)t.r(11-d,7+d,1+d*2,1,d<3?"#f4f1ea":"#2f8560");for(let d=0;d<9;d++)t.r(23-d,12+d,1+d*2,1,"#8fd0b1");t.r(2,19,28,3,"#3f70b8")});o(0,Math.floor(s/4)*4);let n=Math.floor(s/4),i=s/4%1,l=n%2?28-i*28:i*28;if(s<20)t.within(n%2?2+l:2,0,n%2?30:2+l,24,()=>o(n*4,4)),t.art(1+l,n*4-5,Xs)}},message:{still:40,back:"#2c4a6e",glass(t,e){let a=e%70,s=z(a,24,32);t.at(0,-28*H(a,58,70)+26*(1-H(a,0,7)),()=>{if(s<1)for(let o=0;o<9*(1-s);o++)t.r(4+o*1.4,8-o,24-o*2.8,1,"#9aa8a0");t.at(0,-9*(1-H(a,12,23)),()=>{t.r(7,6,18,12,"#f4f1ea");for(let o=0;o<3;o++)t.r(9,8+o*3,[12,14,9][o],1,o?"#9aa8a0":"#d97757")}),t.r(4,8,24,15,"#f4f1ea"),t.r(4,22,24,1,"#9aa8a0");for(let o=0;o<8;o++)t.r(4+o,22-o,1.5,1,"#9aa8a0"),t.r(26.5-o,22-o,1.5,1,"#9aa8a0");if(s>0){for(let o=0;o<10*s;o++)t.r(4+o*1.2,8+o,24-o*2.4,1,o>8*s?"#9aa8a0":"#c9d6ce");if(s===1)t.art(13,14,[".cccc.","cccccc","cccccc",".cccc."])}})}},delegate:{still:26,back:"#26343c",hasHelper:!0,glass(t,e){let a=e%50;if(t.at(0,26*(1-H(a,0,7))-30*H(a,14,24),()=>{t.r(3,5,26,14,"#f2bd4b"),t.r(1,8,30,8,"#f2bd4b"),t.r(6,8,13,2,"#bf5f3e"),t.r(6,12,9,2,"#bf5f3e"),fa(t,19,8,"#2f8560",!0)}),a>24)for(let s=0;s<3;s++){let o=(a-24+s*5)%15;for(let n=0;n<4;n++)t.r(15-n*2,18-o*1.5+n,2+n*4,1,"#8fd0b1")}}},wait:{still:26,alone(t,e){for(let a=0;a<3;a++)t.r(7+a*7,11-(Math.floor(e/4)%4===a?2:0),4,4,Math.floor(e/4)%4===a?"#f2bd4b":"#7f958a")},back:"#1f1e1d",perch(t,e){let a=e%64;if(a>59){t.r(-9,-14,3,13,"#bf5f3e"),t.r(6,-14,3,13,"#bf5f3e"),t.r(-6,-13,5,11,"#c9d6ce"),t.r(1,-13,5,11,"#c9d6ce"),t.r(-1,-9,2,3,"#c9d6ce"),t.r(-6,-7,5,5,"#f2bd4b");return}let s=a/59;t.r(-7,-19,14,3,"#bf5f3e"),t.r(-7,-3,14,3,"#bf5f3e"),[10,10,8,6,3].forEach((n,i)=>{if(t.r(-n/2,-16+i,n,1.5,"#c9d6ce"),t.r(-n/2,-4-i,n,1.5,"#c9d6ce"),i>=s*5)t.r(-n/2+1,-16+i,n-2,1,"#f2bd4b");if(i<s*5)t.r(-n/2+1,-4-i,n-2,1,"#f2bd4b")}),t.r(-1,-11.5,2,4,"#c9d6ce"),t.r(-0.5,-12+e%2,1,8-e%2,"#f2bd4b")}},thread:{still:7,back:"#26343c",glass(t,e){let a=Math.floor(e/16),s=H(e%16,3,13),[o,n]=[ma(a),ma(a+1)],i=a%6%2,l=[0,1,2].sort((r,c)=>(n.indexOf(c)<o.indexOf(c))-(n.indexOf(r)<o.indexOf(r))).reverse();for(let r of l){let c=r===o[i+1],d=1+U(o.indexOf(r),n.indexOf(r),s)*8,p=1+(c?5*Math.sin(s*Math.PI):0);t.r(p,d,27,7,c?"#f4f1ea":"#c9d6ce"),t.r(p,d,4,7,["#d97757","#6aabf1","#f2bd4b"][r]),t.r(p+6,d+1.5,[15,11,17][r],1.5,"#1f1e1d"),t.r(p+6,d+4.5,[9,14,7][r],1,"#7f958a")}}},handoff:{still:17,back:"#33443c",glass(t,e){let a=e%46,s=H(a,0,12),o=U(-10,0,s)-14*H(a,24,36),n=U(42,32,s),i=34*H(a,30,44),l=(c)=>{t.r(c,9,16,5,"#c8323c"),t.r(c+3,9,3,5,"#f4f1ea"),t.r(c+10,9,3,5,"#f4f1ea"),t.r(c,9,16,1,"#e0676f")},r=a>20;if(l(r?n-24+i:o+6),t.r(o-4,8,9,8,"#d97757"),t.r(o+4,7,5,4,"#d97757"),t.r(o+4,12,5,4,"#bf5f3e"),t.r(n-5+i,8,14,8,"#6aabf1"),t.r(n-10+i,7,5,4,"#6aabf1"),t.r(n-10+i,12,5,4,"#3f70b8"),a>14&&a<26)for(let[c,d]of[[11,3],[16,1],[21,3]])t.r(c,d,1.5,3,"#f2bd4b")}},schedule:{still:36,back:"#4a6b86",glass(t,e){t.r(1,2,24,21,"#f4f1ea"),t.r(1,2,24,6,"#c8323c"),t.r(6,0,2,4,"#c9d6ce"),t.r(18,0,2,4,"#c9d6ce");let a=Math.floor(e/12)%10;for(let s=0;s<12;s++){let[o,n]=[3+s%4*5.5,10+Math.floor(s/4)*4.5];if(s===a)t.r(o-1,n-1,5,5,"#f2bd4b");t.r(o,n,3,3,s<a?"#c9d6ce":s===a?"#d97757":"#9aa8a0")}t.at(18,10,()=>{t.r(3,0,8,14,"#1f1e1d"),t.r(0,3,14,8,"#1f1e1d"),t.r(1,1,12,12,"#1f1e1d"),t.r(3,1,8,12,"#f4f1ea"),t.r(1,3,12,8,"#f4f1ea"),t.r(2,2,10,10,"#f4f1ea");let s=e/12*Math.PI*2;t.line(6,6,6+Math.sin(s)*5,6-Math.cos(s)*5,2,"#1f1e1d"),t.line(6,6,6+Math.sin(s/12)*3,6-Math.cos(s/12)*3,2,"#c8323c")})}},preview:{still:40,back:"#f4f1ea",bleed:!0,glass(t,e,a,s){let o=e%80;t.r(0,0,a,4,"#7f958a"),t.r(a-4,1,2,2,"#d97757"),t.r(3,6,1,s-9,"#9aa8a0"),t.r(3,s-3,a-6,1,"#9aa8a0");let n=1-H(o,72,80);[7,12,9,15].forEach((i,l)=>{let r=i*H(o,3+l*5,14+l*5)*n;t.r(6+l*6.5,s-3-r,5,r,["#6aabf1","#d97757","#f2bd4b","#2f8560"][l])})}},pr:{still:38,back:"#1f1e1d",glass(t,e){let a=e%64,s=a>40,[o,n]=["#8fd0b1",s?"#a89af0":"#f2bd4b"];t.r(5.5,4,2,16,o),t.r(24,7,2,12,n),t.r(14,3,9,2,n),t.r(22,4,3,2,n),t.r(24,5,2,3,n);for(let i=0;i<5;i++)t.r(11+i,3.5-i,1,1+i*2,n);if(Nt(t,3,0.5,s?"#a89af0":o,s?"#f4f1ea":"#1f1e1d"),Nt(t,3,16.5,o,"#1f1e1d"),Nt(t,21.5,16.5,n,"#1f1e1d"),!s){let i=z(a,8,38),[l,r]=i<0.55?[23.5,U(17,3,i/0.55)]:[U(23,6,(i-0.55)/0.45),2.5];t.r(l,r,3,3,"#f4f1ea")}else if(a<48){let i=5+(a-40)*0.6;for(let[l,r]of[[1,0.6],[0.2,1.1],[1,-0.3]])t.r(6+l*i,4+r*i,1.5,1.5,"#f2bd4b")}}},issue:{still:40,back:"#4b3b63",glass(t,e){let a=e%70;t.r(1,3,30,18,"#f4f1ea"),t.r(12.5,1.5,3,3,"#4b3b63"),t.r(12.5,19.5,3,3,"#4b3b63");for(let o=0;o<4;o++)t.r(13.5,6+o*3.5,1,2,"#9aa8a0");let s=Math.floor(e/6)%3===0;t.art(2.5,7.5,to),t.r(s?5.5:6,s?10.5:11,s?3:2,s?3:2,"#2f8560"),[11,13,8].forEach((o,n)=>t.r(17,7+n*4,o*z(a,4+n*14,16+n*14),2,n?"#7f958a":"#d97757"))}},checkpoint:{still:40,back:"#26343c",glass(t,e){let a=e%60;if(t.r(5,1,20,22,"#6aabf1"),t.r(25,3,2,20,"#6aabf1"),t.r(10,1,12,8,"#c9d6ce"),t.r(17,2,3,6,"#3f70b8"),t.r(8,12,16,11,"#f4f1ea"),a<34)t.r(10,16,12,3,"#9aa8a0"),t.r(10,16,12*z(a,4,32),3,"#2f8560");else t.art(12.5,14.5-2*Math.sin(Math.PI*z(a,34,40)),Ee)},perch(t,e){let a=H(e%60,26,36)*(1-H(e%60,54,60));t.r(-7,-19,2,19,"#c9d6ce"),t.r(-8,-20,4,2,"#f2bd4b");for(let s=0;s<12;s++)t.r(-5+s,U(-9,-18,a)+Math.round(Math.sin(e*0.5-s*0.6))*(s>2?1:0),1,8,s>9?"#b85f43":"#d97757")}},error:{still:12,perch(t,e){let a=e%20<6?-2*Math.abs(Math.sin(e%20*0.52)):0;t.at(0,a,()=>{for(let s=0;s<8;s++)t.r(-1.5-s,-17+s*2,3+s*2,2,"#f2bd4b");t.r(-1.5,-12,3,6,"#1f1e1d"),t.r(-1.5,-4.5,3,2.5,"#1f1e1d")})}},question:{still:20,back:"#33443c",glass(t,e){let a=Math.floor(e/14)%3;for(let s=0;s<3;s++){let o=1+s*8;t.r(1,o,30,6,s===a?"#f2bd4b":"#4d5f57"),t.r(3,o+1.5,3,3,s===a?"#d97757":"#9aa8a0"),t.r(8,o+2,[18,13,16][s],2,s===a?"#1f1e1d":"#9aa8a0")}},perch(t,e){t.at(0,-1+Math.round(Math.sin(e*0.25)),()=>{t.r(-10,-21,20,16,"#9aa8a0"),t.r(-11,-20,22,14,"#9aa8a0"),t.r(-9,-20,18,14,"#f4f1ea"),t.r(-10,-19,20,12,"#f4f1ea");for(let a=0;a<4;a++)t.r(-8,-6+a,5-a,1,a===3?"#9aa8a0":"#f4f1ea");t.art(-4,-18,Qs)})}},secret:{still:18,back:"#1f1e1d",glass(t,e){let a=e%50,s=H(a,2,12)*(1-H(a,28,40)),o=a>14&&a<26?[0,0.5,0,-0.5][Math.floor(e)%4]:0;t.art(2+o,2,Js),t.art(U(24,17,s),8+o,Zs);for(let n=0;n<5;n++)t.r(5+n*5,19,3,3,a>8+n*6?"#f2bd4b":"#3a4742")}}},Se={think:[".........","..wwwww..",".wwwwwww.","wwkwkwkww","wwwwwwwww",".wwwwwww.","..www....",".........","ww......."],plan:["bbbbbbbbb","bbbbwbbbb","bbbwbwbbb","bbwbbbwbb","bwwwwwwwb","bbwbbbwbb","bbwbwbwbb","bbwwwwwbb","bbbbbbbbb"],todo:["wwwwwwwww","wwwwwwwgw","wwwwwwggw","wgwwwggww","wggwggwww","wwgggwwww","wwwgwwwww","wwwwwwwww","lllllllll"],compact:["rrrrrrrrr",".........","...www...","..wwwww..",".wwwwwww.","..wwwww..","...www...",".........","rrrrrrrrr"],skill:[".........","ccccccccc","cwwwcwwwc","cllwcwllc","cwwwcwwwc","cllwcwllc","cwwwcwwwc","ccccccccc","....c...."],read:[".wwwwww..",".wwwwwww.",".wllllww.",".wwwwwww.",".woooooo.",".wwwwwww.",".wlllllw.",".wwwwwww.",".wwwwwww."],search:["..kkkk...",".kbbbbk..","kbwbbbbk.","kbbbbbbk.","kbbbbbbk.",".kbbbbk..","..kkkkhh.","......hhh",".......hh"],edit:["......ee.",".....yeee","....ooye.","...ooooo.","..ooooo..",".soooo...",".ssoo....","kks......","k........"],write:["wwwwww...","wllllww..","wwwwwww..","wlllllw..","wwwwggggg","wlllggwgg","wwwwgwwwg","wwwwggwgg","....ggggg"],command:["kkkkkkkkk","kmkkkkkkk","kkmkkkkkk","kkkmkkkkk","kkkkmkkkk","kkkmkkkkk","kkmkkkkkk","kmkkmmmmk","kkkkkkkkk"],test:["..wwwww..","...pwp...","...pwp...","...pwp...","..pwwwp..","..pgggp..",".pgggggp.",".pgggggp.",".ppppppp."],build:[".........","...cccc..","...cccc..",".........","oooo.bbbb","oooo.bbbb",".........","mmmm.cccc","mmmm.cccc"],install:[".........","hhhhhhhhh","sssswssss","sssswssss","sssssssss","sssssssss","shhhsssss","sssssssss","........."],git:[".......oo",".......oo",".mm...oo.",".mm..oo..",".mm.oo...",".mmmo....",".mm......",".mm......",".mm......"],web:["..bbbbb..",".bbbmbbb.","bbmmmmbbb","bmmmmbbmb","bbmmbbmmb","bbbbbmmmb","bbmbbmmbb",".bmmbbbb.","..bbbbb.."],browser:["w........","ww.......","wkw......","wkkw.....","wkkkw....","wkkkkw...","wkkwwww..","wwkkw....","..wkkw..."],desktop:["yyyyyyyyy","ybbbbbbby","yboobbbby","yboobbbby","ybbbbbbby","yyyyyyyyy","....y....","..yyyyy..","........."],image:["ooooooooo","obbbbbbbo","obbbbobbo","obbbbbbbo","obgbbbbbo","ogggbmbbo","oggggmmbo","oggggmmmo","ooooooooo"],reply:[".wwwwwww.","wwwwwwwww","wllllllww","wwwwwwwww","wllllwwww","wwwwwwwww",".wwwwwww.",".ww......",".w......."],message:[".........","lllllllll","llwwwwwll","wllwwwllw","wwllwllww","wwwlclwww","wwwwwwwww","wwwwwwwww","........."],delegate:[".........","..ccccc..","..ckckc..","..ccccc..","..c...c..",".........","ppppppppp",".........","........."],wait:[".hhhhhhh.","..ooooo..","..pooop..","...pop...","....o....","...pop...","..ppopp..","..ooooo..",".hhhhhhh."],thread:[".........","cwwwwwwww","cwwwwwwww",".........","bwwwwwwww","bwwwwwwww",".........","owwwwwwww","owwwwwwww"],handoff:["......rr.",".....rrrr","....rrrrr","...wwrr..","..wwww...",".rrww....","rrrr.....","rrr......",".r......."],schedule:["..kkkkk..",".kwwkwwk.","kwwwkwwwk","kwwwkwwwk","kwwwkkkwk","kwwwwwwwk","kwwwwwwwk",".kwwwwwk.","..kkkkk.."],preview:[".......gg",".......gg","..cc...gg","..cc...gg","..cc.oogg","bbcc.oogg","bbcc.oogg","bbcc.oogg","wwwwwwwww"],pr:["mm..o....","mm.oooo..",".m..o..o.",".m.....o.",".m.....o.",".m.....o.",".m.....o.","mm....ooo","mm....ooo"],issue:["..ggggg..",".gg...gg.","gg.....gg","g.......g","g...g...g","g.......g","gg.....gg",".gg...gg.","..ggggg.."],checkpoint:[".pcccc...",".pccccccc",".pccccccc",".pccccccc",".pccccccc",".p...cccc",".p.......",".p.......",".p......."],approval:[".ppppppp.","pyyyyyyyp","pyyyyyyyp","pyyyyyyyp","pyyyyyyyp",".pyyyyyp.","..pyyyp..","...pyp...","....p...."],question:["..oooo...",".oooooo..",".oo..oo..",".....oo..","....oo...","...oo....",".........","...oo....","...oo...."],secret:["...ppp...","..p...p..","..p...p..",".ooooooo.",".ooooooo.",".oookooo.",".oookooo.",".ooooooo.","........."],error:["....r....","...rrr...","...rrr...","..rrwrr..","..rrwrr..",".rrrwrrr.",".rrrrrrr.","rrrrwrrrr","rrrrrrrrr"]},ga={command:0,code:2,read:1,web:1,reply:1,plan:1,think:1,team:0,mouse:1,shielded:0,stuck:0},ao={level:["........ww",".....wwww.","..wwwwwww.","wwwwwwww..","..lllllll.",".....llll.","........ll"],climb:["ww........",".wwww.....",".lwwwwww..","..lwwwwwww","..llwwww..","..llll....","...ll.....","...ll.....","....l....."],dive:["....w.....","...ww.....","...ww.....","..wwww....","..wwwwll..","..wwllllll",".wwwllll..",".wwww.....","ww........"]};function Yt(t,{from:e,to:a,lift:s},o){let n=(h)=>[U(e[0],a[0],h),U(e[1],a[1],h)-s*Math.sin(h*Math.PI)],[i,l]=n(o),[r,c]=n(o+0.05),d=(c-l)/Math.max(0.01,Math.abs(r-i)),p=ao[d<-0.6?"climb":d>0.6?"dive":"level"],u=a[0]>e[0];p.forEach((h,b)=>{let m=u?[...h].reverse().join(""):h,v=m.search(/[^.]/);t.r(i+v-0.5,l+b-0.5,m.replace(/^\.+|\.+$/g,"").length+1,2,"#7f958a")}),t.art(i,l,p,u)}var so=350,Kt=330,Vt=160,Qt={},gt=(t)=>Object.hasOwn(P,t)?t:"think",va=(t)=>Math.floor(t*2.5);function oo({action:t,t:e,screen:a},s,o){let{scene:n}=P[t];if(n==="plan")return{scene:"think",shown:{act:"plan",t:va(e)},between:{aloft:0}};if(n==="think")return{scene:n,shown:a?Tt(a):{act:"code",t:18},between:{aloft:1}};if(n==="shielded")return{scene:n,shown:Tt({action:t,t:e,screen:a})};if(n==="compact")return{scene:n,between:{press:{n:Math.floor(e/o.ROUND),p:s%o.ROUND,up:1,sat:1}}};if(n==="mouse")return{scene:n,shown:{act:"mouse",t:s,way:0}};if(n==="sleep")return{scene:n,between:{cap:1,aloft:1}};if(n==="idle"||n==="done")return{scene:n};return{scene:n,shown:{act:n,t:s}}}function Tt({action:t,t:e,screen:a}){let{scene:s}=P[t];if(s==="plan")return{act:"plan",t:va(e)};if(s==="shielded")return{act:"shield",t:Math.floor(e),before:a?Tt(a):{act:"command",t:16}};return{act:s,t:Math.floor(e),way:0}}var Mt=(t)=>["idle","done","sleep","compact"].includes(P[t].scene),lt=(t)=>P[t.action].scene==="think"?t.screen:t;function ya(t,e){let a=t&&!Mt(t.action)?lt(t):null;return{action:e,t:0,screen:a&&{action:a.action,t:a.t}}}function no(t,e,a,s,o){let n=jt[a.action];if(!n)return;let[i,l,r,c]=e.computerAt(s).place.glass;n.over?.(t,[i,l,r,c],a.t);let d=n.glass??(o.helpers.length===0?n.alone:void 0);if(!d)return;if(t.r(i,l,r,c,n.back),n.bleed)t.at(i,l,()=>d(t,a.t,r,c));else t.at(i+(r-32)/2,l+(c-24)/2,()=>d(t,a.t))}function Ae(t,e,a,s,o,n){let i=jt[a.action];if(o<=0||!(i?.perch||i?.hasHelper))return;let{id:l,place:r}=e.computerAt(s),[c,d,p]=r.glass,u=d-(l==="behind"?4:2);t.within(-1/0,-1/0,1/0,u,()=>t.at(c+p/2,u+26*(1-o),()=>{if(i.perch)return i.perch(t,a.t);let h=a.t%50,b=18*(1-H(h,16,26)+H(h,44,50)),m=wt(e,{...n,key:0,age:a.t,colour:1,action:"think",stride:0},{size:100,actOut:!1,showStatus:!1});for(let[v,f,w,y,x]of m)t.r(v-19,f-48+b,w,y,x)}))}function Pt(t,{pose:e,from:a=null,since:s=1/0,computer:o=0,outfit:n=Qt,avatar:i="clawd",helpers:l=[],swarm:r,helper:c={},idle:d,isBlinking:p=!1,between:u=Qt,scene:h}){let b={helpers:l,room:0,most:4,...r&&{swarm:r}},m=new rt;m.dx=t.LEFT;let v={lead:i,minis:[]},f=Mt(e.action),w=a?Mt(a.action):f,y=(T,I,B=Qt)=>{let O=Math.floor(T.t),G=oo(T,O,t),M=T===e;return J(t,[h&&M?h:G.scene,O,o,G.shown,b,I,M?d:void 0,p,{outfit:n,...G.between,...M&&u,...B}],{...v,action:T.action})},x=(T,I,B=1)=>{let O=lt(T);m.at(0,I,()=>{if(O)k(O);Ae(m,t,T,o,B,c)})},k=(T,I=0,B=1)=>{let[O,G,M,F]=t.computerAt(o).place.glass;m.within(O,G+F*I,O+M,G+F*B,()=>no(m,t,T,o,b))};if(f&&!w&&s<Kt){let T=s/Kt*t.STANDS_UP,I=lt(a),B={which:0,t:T,up:{down:0,desk:{computer:o,beat:0,shown:I?Tt(I):void 0}}},O=J(t,["idle",0,o,void 0,b,0,void 0,!1,{outfit:n,arriving:B}],v);return x(a,t.HEIGHT*(T/t.STANDS_UP)**2,1-s/Kt),O.concat(m.parts)}if(!f&&w&&a&&s<Vt)return y(a,t.HEIGHT*H(s,0,Vt));let S=!f&&w&&a?t.HEIGHT*(1-H(s,Vt,Vt+Kt)):0;if(f)return y(e,0);let A=a&&!w?Math.min(1,s/so):1,R=A<1&&lt(e)?.action===lt(a)?.action,D=A<1&&!R?lt(a):null,E=y(e,S,D?{cover:{from:Tt(D),by:A}}:Qt);if(D){if(k(D,A,1),lt(e))k(lt(e),0,A);Ae(m,t,a,o,1-A*2,c),Ae(m,t,e,o,A*2-1,c)}else x(e,S,1);return E.concat(m.parts)}var io=Array.from({length:8},(t,e)=>[0,1,2].map((a)=>[0,8,16].map((s)=>s+e).find((s)=>s%3===a))),wa={running:"#38bdf8",waiting:"#f472b6",pending:"#fbbf24"};function wt(t,e,{size:a,actOut:s,showStatus:o}){let{colour:n,age:i,drop:l=0,tiny:r=[]}=e,c=gt(e.action),d=s&&e.leaving===void 0&&l===0,p=io[n][s?ga[P[c].scene]??n%3:n%3],u={id:p,age:Math.floor(i)+13*(24-p),place:0,wears:e.outfit??{},drop:l,stride:e.stride??0,isBlinking:e.isBlinking??!1,...e.reads&&{reads:e.reads},...e.leaving!==void 0&&{leaving:e.leaving}},h=J(t,["idle",0,0,void 0,{helpers:[u],tiny:r.map((f)=>({...f,of:p})),room:1},t.HEIGHT],{lead:"clawd",minis:[e.avatar??"clawd"],miniActions:[s?c:"idle"]}),b=new rt;if(d&&Se[c]&&!e.reads){let[f,w]=[22,(r.length?11:20)-Math.floor(i/8)%2/2];b.r(f-1,w-1,11,11,"#26343c"),b.r(f-2,w,13,9,"#26343c"),b.r(f+3,w+10,3,1,"#26343c"),b.art(f,w,Se[c])}if(o&&e.status&&e.leaving===void 0){let f=40+l,w=e.status==="running"&&Math.floor(i/6)%3===0;b.r(34,f,4,4,"#1f1e1d"),b.r(34.5,f+0.5,3,3,w?"#0b6d99":wa[e.status]??wa.running)}let m=b.parts.length?h.concat(b.parts):h;if(a===100)return m;let v=a/100;return m.map(([f,w,y,x,k])=>[f*v,t.HEIGHT-(t.HEIGHT-w)*v,y*v,x*v,k])}var Ce=(t,e)=>t.HELPER_WIDTH*e/100;function Lt(t,e,a,{scale:s,left:o=0,top:n=0,fx:i="none",jitter:l}){for(let[r,c,d,p,u]of a){let h=l&&c>=14&&c<=24?l:0,b=Math.round(o+r*s),m=Math.round(n+c*s);t.fillStyle=e.remapSpriteColor(u,i),t.fillRect(b+h,m,Math.max(1,Math.round(o+(r+d)*s)-b),Math.max(1,Math.round(n+(c+p)*s)-m))}}function Xt(t){let e=t.subagents.outfitMode;return[0,1,2,3,4].map((a)=>(e==="none"?{}:e==="lead"?t.him:t.minis[a])??{})}var ro=(t,e)=>{let a=e/100,{scene:s}=P[t];return{action:t,t:s==="done"?a%40:a,screen:null}},lo=()=>typeof matchMedia==="function"&&matchMedia("(prefers-reduced-motion: reduce)").matches,It=(t)=>jt[t]?.still??30;function co(t,e,a,s,o){let n=t.getContext("2d");n.clearRect(0,0,t.width,t.height);let i=Math.min(t.width/s,t.height/(e.HEIGHT+it-4)),l=i>=1?Math.floor(i*2)/2:i;Lt(n,e,a,{scale:l,fx:o,left:Math.round((t.width-s*l)/2),top:t.height-e.HEIGHT*l})}var ho=()=>globalThis.__T3BC_ENGINE__,po=(t,e)=>e??(t.avatars?.lead&&t.avatars.lead!=="auto"?t.avatars.lead:"clawd");function xa(t,{action:e,config:a,avatar:s,nowMs:o}){uo(t,{action:e,config:a,avatar:s,nowMs:o,minis:[]})}function uo(t,{action:e="idle",config:a,avatar:s,outfit:o,miniAvatars:n,minis:i,computer:l,nowMs:r=0}){let c=ho();if(!c)return;let d=gt(e),p=ro(d,lo()?It(d)*100:r),u=i??(n?Xt(a).slice(0,n.length):[]),h=a.subagents.size,b=Ce(c,h),m=po(a,s),v=a.subagents.avatarMode==="fixed"?a.subagents.avatar:m,f=u.map((k,S)=>({colour:S+1,age:p.t+S*9,action:["edit","search","test","web","git"][S%5],status:"running",avatar:n?.[S]??v,outfit:k,isBlinking:(Math.floor(p.t)+S*19)%74===0})),w=f.flatMap((k,S)=>{let A=(u.length-1-S)*b;return wt(c,k,a.subagents).map(([R,...D])=>[R+A,...D])}),y=Pt(c,{pose:p,computer:l??a.computer??0,outfit:o??a.him??{},avatar:m,helpers:f.map(({colour:k,age:S},A)=>({id:k,age:200+S,place:A})),helper:{avatar:n?.[0]??v,outfit:Xt(a)[0]},isBlinking:Math.floor(p.t)%62===0,between:{cheer:0}}),x=u.length*b;co(t,c,w.concat(y.map(([k,...S])=>[k+x,...S])),x+c.WIDTH,a.fx??"none")}var bo=1000,fo=1e4,ka=260,Ea=1300,Sa=260,mo=500;function Ne(t,e,a){return P[t].group==="Needs you"||t==="done"||a-e>=bo}class Jt{constructor(t){this.shownAt=t,this.seen=new Set,this.last=null}take(t,e){if(t===this.last)return[];this.last=t;let a=t.filter((s)=>!this.seen.has(s.id)&&+new Date(s.ts)>Math.max(this.shownAt,e-fo));return this.seen=new Set(t.map((s)=>s.id)),a}}class Rt{constructor(){this.minis=[]}sync(t,e,a,s=!1){let o=new Map(t.filter(Boolean).map((l)=>[l.id,l]));for(let l of this.minis){if(l.goneAt!==null||l.agent===null)continue;let r=o.get(l.agent.id);if(r)l.agent=r;else l.goneAt=a}for(let l of o.values()){if(this.of(l.id)?.goneAt===null)continue;let r=this.present().find((c)=>c.agent===null);if(r)r.agent=l;else if(this.present().length<e)this.hire(l,a,s)}let n=t.filter((l)=>l===null).length,i=this.present().filter((l)=>l.agent===null);for(let l of i.slice(n))l.goneAt=a;for(let l=i.length;l<n&&this.present().length<e;l++)this.hire(null,a,s);for(let l of this.present().slice(e))l.goneAt=a}hire(t,e,a){let s=new Set(this.minis.map((n)=>n.look)),o=[0,1,2,3,4,5,6,7].find((n)=>!s.has(n))??0;this.minis.push({agent:t,look:o,at:this.minis.length,bornAt:e,risesAt:a?-1/0:e,goneAt:null,reads:null,action:null,actionAt:0})}of(t){return this.minis.findLast((e)=>e.agent?.id===t)}present(){return this.minis.filter((t)=>t.goneAt===null)}step(t,e){this.minis=this.minis.filter((a)=>a.goneAt===null||t-a.goneAt<Ea+Sa),this.minis.forEach((a,s)=>{a.at=Math.max(s,a.at-e/mo);let o=a.agent?.action;if(o&&o in P&&o!==a.action&&(a.action===null||Ne(o,a.actionAt,t)))a.action=o,a.actionAt=t})}room(){return this.minis.reduce((t,e)=>Math.max(t,e.at+1),0)}isMoving(t){return this.minis.some((e,a)=>e.goneAt!==null||e.reads||e.at!==a||t-e.risesAt<ka)}static stance(t,e,a){let s=Math.max(0,Math.min(1,(e-t.risesAt)/ka));if(t.goneAt===null)return{drop:a*(1-s)**2,stride:t.at%1?1+Math.floor(e/120)%2:0};let o=e-t.goneAt;return{drop:a*Math.max(0,(o-Ea)/Sa)**2,stride:0,leaving:Math.min(13,o/100)}}}var go=["Clauding...","Megacooking...","Orchestrating...","Reticulating...","Synthesizing...","Percolating...","Spelunking...","Architecting...","Choreographing...","Noodling...","Concocting...","Pondering...","Tinkering...","Crunching...","Weaving...","Hyperspacing...","Scheming...","Wrangling...","Simmering...","Manifesting...","Delegating...","Calibrating...","Unravelling...","Juggling...","Refactoring...","Shipping...","Quantumizing...","Marinating...","Compiling...","Beaming...","Brewing...","Vibing..."];function st(t){if(typeof t!=="number"||!Number.isFinite(t)||t<0)return null;if(t>=1e6)return`${(t/1e6).toFixed(2).replace(/\.?0+$/,"")}M`;if(t>=1000)return`${(t/1000).toFixed(t>=1e5?0:1).replace(/\.0$/,"")}k`;return String(Math.round(t))}function Te(t,e){if(!t||!Number.isFinite(t))return"";let a=Math.max(0,Math.floor((e-t)/1000)),s=Math.floor(a/60),o=a%60;return s>0?`${s}:${String(o).padStart(2,"0")}`:`${o}s`}function Me(t){let e=Array.isArray(t?.customQuips)?t.customQuips.map((a)=>String(a??"").trim()).filter(Boolean):[];if(t?.excludeDefaults)return e.length>0?e:["Working..."];return[...e,...go]}function wo(t){let e=P[t.action];if(!t.working||!e||e.group==="Resting"||t.action==="think")return null;return e.group==="Needs you"||!t.toolLabel||t.toolLabel===P.idle.label?e.label:t.toolLabel}function ct(t,e){if(t.textContent!==e)t.textContent=e}class Ot{constructor(){this.el=null,this.dotEl=null,this.quipEl=null,this.actionEl=null,this.tokEl=null,this.timeEl=null,this.placement=null,this.mountHost=null,this.quipIndex=0,this.lastRotateAt=0,this.localWorkStart=null,this.wasWorking=!1,this.lastLiftAt=0}ensureElement(){if(this.el)return this.el;let t=document.createElement("div");t.className="t3bc-ticker",t.setAttribute("data-t3bc-ticker","true");let e=document.createElement("span");e.className="t3bc-ticker-dot";let a=document.createElement("span");a.className="t3bc-ticker-quip",a.textContent="Ready";let s=document.createElement("span");s.className="t3bc-ticker-action";let o=document.createElement("span");o.className="t3bc-ticker-sep",o.textContent="·";let n=document.createElement("span");n.className="t3bc-ticker-tokens";let i=document.createElement("span");return i.className="t3bc-ticker-time",t.append(e,a,s,o,n,i),this.el=t,this.dotEl=e,this.quipEl=a,this.actionEl=s,this.sepEl=o,this.tokEl=n,this.timeEl=i,t}unmount(){if(this.el&&this.el.parentNode)this.el.parentNode.removeChild(this.el);this.mountHost=null,this.placement=null}ensureMounted(t,e,a,s){let o=this.ensureElement();if(!t||!a||s==="hidden")return this.unmount(),!1;let n=s==="bottom-bar"?"below-bar":s;if(o.dataset.placement=n,n==="top-left"||n==="below-bar"){let i=e||a.parentElement;if(!i)return!1;if(this.el.parentNode!==i||this.placement!==n){if(n==="below-bar")i.appendChild(o);else i.appendChild(o);this.mountHost=i,this.placement=n}return!0}if(n==="floating-hud"){if(this.el.parentNode!==t||this.placement!==n)t.appendChild(o),this.mountHost=t,this.placement=n;return!0}return!1}liftOver(t){let e=this.el.getBoundingClientRect(),a=t?.isConnected?t.getBoundingClientRect():null,s=a!==null&&e.left<a.right&&a.left<e.right;this.el.style.setProperty("--t3bc-lift",s?`${Math.round(a.height*0.52)}px`:"0px")}update({pane:t,composerAnchor:e,composerForm:a,config:s,state:o,nowMs:n,stageEl:i}){let l=s?.ticker||{},r=l.enabled===!1?"hidden":l.placement||"top-left";if(r==="hidden"||!t||!a){this.unmount();return}if(!this.ensureMounted(t,e,a,r))return;let c=Boolean(o.working),d=Date.now();if(c&&!this.wasWorking){let x=o.startedAt?Date.parse(o.startedAt):NaN;this.localWorkStart=Number.isFinite(x)?x:d,this.lastRotateAt=0}else if(c&&o.startedAt){let x=Date.parse(o.startedAt);if(Number.isFinite(x))this.localWorkStart=x}else if(!c)this.localWorkStart=null;this.wasWorking=c;let p=Me(l),u=Math.max(1500,(Number(l.rotateSec)||4.5)*1000);if(c&&n-this.lastRotateAt>=u)if(this.lastRotateAt=n,p.length>1)this.quipIndex=(this.quipIndex+1)%p.length;else this.quipIndex=0;let h=p[this.quipIndex%p.length]||"Clauding...",b=this.el;b.dataset.working=c?"1":"0",b.dataset.hyperspace=o.hyperspaceActive?"1":"0",b.dataset.scene=o.scene||"idle";let m=wo(o),v=m!==null&&P[o.action].group==="Needs you";if(this.quipEl.style.display=v?"none":"",ct(this.actionEl,m??""),this.actionEl.style.display=m?"":"none",c)ct(this.quipEl,h);else if(o.celebrating)ct(this.quipEl,"Cooked!");else ct(this.quipEl,"Idle");let f="",w=[m??(c?P.think.label:"Ready")],y=o.tokens||{};if(l.showTokens!==!1){let x=st(y.inputTokens),k=st(y.outputTokens),S=st(y.usedTokens),A=st(y.maxTokens);if(x&&k){if(f=`↓${x} ↑${k}`,w.push(`Input: ${y.inputTokens.toLocaleString()} tokens`),typeof y.cachedInputTokens==="number"&&y.cachedInputTokens>0)w.push(`Cached: ${y.cachedInputTokens.toLocaleString()} tokens`);w.push(`Output: ${y.outputTokens.toLocaleString()} tokens`)}else if(S&&A){let R=y.maxTokens>0?Math.round(y.usedTokens/y.maxTokens*100):0;f=`${S}/${A} (${R}%)`,w.push(`Context: ${y.usedTokens.toLocaleString()} / ${y.maxTokens.toLocaleString()} (${R}%)`)}else if(S)f=`${S} tok`,w.push(`Tokens: ${y.usedTokens.toLocaleString()}`)}if(f)ct(this.tokEl,f),this.tokEl.style.display="",this.sepEl.style.display="";else ct(this.tokEl,""),this.tokEl.style.display="none",this.sepEl.style.display="none";if(l.showElapsed!==!1&&c&&this.localWorkStart){let x=Te(this.localWorkStart,d);ct(this.timeEl,x),this.timeEl.style.display=x?"":"none"}else ct(this.timeEl,""),this.timeEl.style.display="none";if(o.activeSubagentCount>0)w.push(`Active subagents: ${o.activeSubagentCount}`);if(b.title=w.join(`
`),this.placement==="top-left"&&n-this.lastLiftAt>400)this.lastLiftAt=n,this.liftOver(i)}}var et=2,vo=new Set(["edit","write","command","test","git","reply","message","issue","pr"]),Aa=2500;class _t{constructor({sound:t,onOpenSettings:e,onToggleHyperspacePreview:a}){this.sound=t,this.onOpenSettings=e,this.onToggleHyperspacePreview=a,this.hostEl=null,this.wrapEl=null,this.canvas=null,this.ctx=null,this.hitEl=null,this.badgeEl=null,this.namesEl=null,this.tooltipEl=null,this.lastFrameAt=0,this.lastThreadId=void 0,this.feed=new Jt(Date.now()),this.crew=new Rt,this.isNewThread=!0,this.pose={action:"idle",t:0,screen:null},this.from=null,this.changedAt=-1/0,this.clock=0,this.arrival=null,this.activeIdle=null,this.nextIdleAt=performance.now()+4500,this.thinkStartMs=null,this.activeSilly=null,this.nextSillyAt=0,this.planes=[],this.awaiting=[],this.wasWorking=!1,this.workBeganAt=0,this.celebrateUntil=0,this.celebrateCheer=0,this.petUntil=0,this.petCount=0,this.particles=[],this.hoverVisible=!1,this.hoverHideTimer=null,this.lastTooltipUpdate=0,this.lastSparkAt=0}getEngine(){return typeof window<"u"?window.__T3BC_ENGINE__:null}triggerArrival(t,e){let a=this.getEngine();if(!a||!a.ARRIVALS?.length)return;if(e?.effects?.idleLife===!1)return;let s=Math.floor(Math.random()*a.ARRIVALS.length);this.arrival={which:s,startMs:t}}spawnParticles(t,e,a,s=14){let o={confetti:["#d97757","#a855f7","#38bdf8","#00ff66","#fbbf24","#f472b6","#ffffff"],pet:["#fb7185","#f472b6","#fde047","#f9a8d4","#ffffff"],spark:["#38bdf8","#c084fc","#fde047","#00ff66","#ffffff"]},n=o[t]||o.spark;for(let i=0;i<s;i++){let l=t==="spark"?-Math.PI*(0.25+Math.random()*0.5):-Math.PI*(0.1+Math.random()*0.8),r=t==="confetti"?1.4+Math.random()*2.8:t==="pet"?0.7+Math.random()*1.4:0.9+Math.random()*1.6;this.particles.push({x:e+(Math.random()-0.5)*20,y:a+(Math.random()-0.5)*8,vx:Math.cos(l)*r,vy:Math.sin(l)*r-(t==="confetti"?1:0.4),color:n[i%n.length],size:t==="confetti"?3:t==="pet"?4:2,life:0,maxLife:t==="confetti"?42+Math.random()*24:t==="pet"?34+Math.random()*16:16+Math.random()*10,kind:t})}}playEvents(t,e){let a=this.awaiting.concat(this.feed.take(t.events,Date.now()).map((s)=>({event:s,until:e+Aa})));this.awaiting=[];for(let s of a){let{kind:o,agentId:n}=s.event,i=n?this.crew.of(n):void 0;if(o==="delegate"&&n&&!i&&this.crew.present().length<this.cap&&e<s.until){this.awaiting.push(s);continue}let l=i?n:"away",r=i?750+this.crew.minis.indexOf(i)*140:900;if(this.planes.push({from:o==="result"?l:"lead",to:o==="result"?"lead":l,startMs:e,lasts:r}),o==="delegate"&&i&&e-i.bornAt<Aa)i.risesAt=e+r}}planeSpot(t,e,a,s){if(t==="lead"){let[n,i]=Mt(this.pose.action)?[8,36]:e.computerAt(this.computer).place.stub;return[a+e.LEFT+n-9,i-5]}let o=this.crew.of(t);if(!o)return[a-26,-44];return[a-(o.at+1)*s+s*20/38,48-23*s/38]}ensureMounted(t,e){if(!t)return this.unmount(),!1;if(!this.wrapEl){let s=document.createElement("div");s.className="t3bc-live-stage",s.setAttribute("data-t3bc-stage","true");let o=document.createElement("canvas");o.className="t3bc-live-canvas";let n=document.createElement("button");n.type="button",n.className="t3bc-clawd-hit",n.setAttribute("aria-label","Pet Busy Clawd or view live status");let i=document.createElement("div");i.className="t3bc-overflow-badge",i.style.display="none";let l=document.createElement("div");l.className="t3bc-hover-card",l.style.display="none",n.addEventListener("click",(p)=>{if(p.preventDefault(),p.stopPropagation(),this.latestConfig?.effects?.interactive===!1)return;let u=performance.now();this.petCount++,this.petUntil=u+1800,this.celebrateCheer=0;let h=this.canvas?this.canvas.width:128;if(this.spawnParticles("pet",h-60*et,(it+20)*et,12),this.sound)this.sound.play("pet",this.latestConfig)});let r=()=>{if(this.latestConfig?.effects?.interactive===!1)return;if(this.hoverHideTimer)clearTimeout(this.hoverHideTimer);this.hoverVisible=!0,l.style.display="block",this.renderTooltip(this.latestState,this.latestConfig)},c=()=>{if(this.hoverHideTimer)clearTimeout(this.hoverHideTimer);this.hoverHideTimer=setTimeout(()=>{this.hoverVisible=!1,l.style.display="none"},220)};n.addEventListener("mouseenter",r),n.addEventListener("mouseleave",c),l.addEventListener("mouseenter",r),l.addEventListener("mouseleave",c);let d=document.createElement("div");d.className="t3bc-mini-names",s.append(i,o,d,n,l),this.wrapEl=s,this.canvas=o,this.ctx=o.getContext("2d"),this.hitEl=n,this.badgeEl=i,this.namesEl=d,this.tooltipEl=l}if(this.wrapEl.parentNode!==t){if(getComputedStyle(t).position==="static")t.style.position="relative";t.appendChild(this.wrapEl),this.hostEl=t,this.triggerArrival(performance.now(),e)}let a=e?.position||"right";return this.wrapEl.dataset.position=a,!0}unmount(){if(this.wrapEl&&this.wrapEl.parentNode)this.wrapEl.parentNode.removeChild(this.wrapEl);this.hostEl=null}renderTooltip(t,e){if(!this.tooltipEl||!this.hoverVisible||!t)return;let a=t.tokens||{},s=st(a.inputTokens),o=st(a.outputTokens),n=st(a.usedTokens),i=st(a.maxTokens),l=s&&o?`↓ ${s} in · ↑ ${o} out`:n&&i?`${n} / ${i} ctx`:n?`${n} tokens`:"No token data yet",r=Array.isArray(t.activeSubagents)?t.activeSubagents:[],c=Boolean(e?.hyperspace?.previewMode);this.tooltipEl.textContent="";let d=document.createElement("div");d.className="t3bc-hc-head";let p=document.createElement("strong");p.textContent=Ca(t.action,t.actionDetail);let u=document.createElement("span");u.className="t3bc-hc-tag",u.textContent=P[gt(t.action)].group,d.append(p,u);let h=document.createElement("div");if(h.className="t3bc-hc-meta",h.textContent=`${l} · ${r.length} active subagent${r.length===1?"":"s"}`,this.tooltipEl.append(d,h),r.length>0){let w=document.createElement("div");w.className="t3bc-hc-subs";for(let y of r.slice(0,5)){let x=document.createElement("div");x.className="t3bc-hc-sub";let k=document.createElement("span");k.className=`t3bc-hc-dot is-${y.status||"running"}`;let S=document.createElement("span");S.className="t3bc-hc-name",S.textContent=y.title||"Agent";let A=document.createElement("span");A.className="t3bc-hc-does",A.textContent=y.action?Ca(y.action,y.actionDetail):"",x.append(k,S,A),w.appendChild(x)}if(r.length>5){let y=document.createElement("div");y.className="t3bc-hc-more",y.textContent=`+${r.length-5} more running`,w.appendChild(y)}this.tooltipEl.appendChild(w)}let b=document.createElement("div");b.className="t3bc-hc-actions";let m=document.createElement("button");m.type="button",m.className="t3bc-hc-btn",m.textContent="Pet",m.addEventListener("click",(w)=>{w.stopPropagation(),this.hitEl?.click()});let v=document.createElement("button");v.type="button",v.className=`t3bc-hc-btn${c?" is-on":""}`,v.textContent=c?"Hyperspace: On":"Preview Hyperspace",v.addEventListener("click",(w)=>{w.stopPropagation(),this.onToggleHyperspacePreview?.()});let f=document.createElement("button");f.type="button",f.className="t3bc-hc-btn is-primary",f.textContent="Settings",f.addEventListener("click",(w)=>{w.stopPropagation(),this.hoverVisible=!1,this.tooltipEl.style.display="none",this.onOpenSettings?.()}),b.append(m,v,f),this.tooltipEl.appendChild(b)}pastime(t,e,a,s){let o=e.effects.idleLife!==!1,{action:n}=this.pose;if(n!=="think")this.thinkStartMs=this.activeSilly=null;if(n==="think"){if(this.thinkStartMs===null)this.thinkStartMs=a,this.nextSillyAt=a+4500+Math.random()*4000;if(!o)return{};if(!this.activeSilly&&a>=this.nextSillyAt)this.activeSilly={which:Math.floor(Math.random()*t.SILLIES.length),startMs:a};if(!this.activeSilly)return{};let d=(a-this.activeSilly.startMs)/100;if(d<t.SILLIES[this.activeSilly.which].lasts)return{between:{silly:{which:this.activeSilly.which,t:d,into:1}}};return this.activeSilly=null,this.nextSillyAt=a+6000+Math.random()*5000,{}}if(n!=="idle")return this.activeIdle=this.arrival=null,{};if(this.arrival){let d=(a-this.arrival.startMs)/33.3;if(d<t.ARRIVALS[this.arrival.which].lasts)return{between:{arriving:{which:this.arrival.which,t:d}}};this.arrival=null}let i=e.idle&&e.idle!=="default"?e.idle:null;if(i){let d=t.IDLES.findIndex((p)=>p.id===i);return d<0?{}:{idle:{which:d,t:s%t.IDLES[d].lasts,into:1,free:0}}}if(!o)return{};if(!this.activeIdle&&a>=this.nextIdleAt)this.activeIdle={which:Math.floor(Math.random()*t.IDLES.length),startMs:a};if(!this.activeIdle)return{};let{which:l,startMs:r}=this.activeIdle,c=(a-r)/100;if(c<t.IDLES[l].lasts)return{idle:{which:l,t:c,into:1,free:0}};return this.activeIdle=null,this.nextIdleAt=a+3200+Math.random()*4800,{}}renderNames(t,e,a){let s=t?this.crew.present().filter((o)=>o.agent?.title):[];while(this.namesEl.childElementCount>s.length)this.namesEl.lastElementChild.remove();s.forEach((o,n)=>{let i=this.namesEl.children[n]??this.namesEl.appendChild(document.createElement("span"));if(i.textContent!==o.agent.title)i.textContent=i.title=o.agent.title;let l=`${Math.round((96+o.at*a)*e)}px`;if(i.style.right!==l)i.style.right=l;i.style.width=`${Math.round(a*e)-3}px`,i.style.bottom=`${Math.round(a/38*31*e)}px`})}update({composerAnchor:t,config:e,state:a,nowMs:s,reducedMotion:o}){this.latestConfig=e,this.latestState=a;let n=this.getEngine();if(!n||!t||e?.effects?.enabled===!1){this.unmount();return}if(!this.ensureMounted(t,e))return;if(a.threadId!==this.lastThreadId)this.triggerArrival(s,e),this.wasWorking=!1,this.feed=new Jt(Date.now()),this.crew=new Rt,this.planes=[],this.awaiting=[],this.isNewThread=!0,this.lastThreadId=a.threadId;let i=e.effects||{},l=e.subagents,r=Boolean(a.working);if(this.computer=Math.max(0,Math.min(n.COMPUTERS-1,Number(e.computer)||0)),r&&!this.wasWorking)this.workBeganAt=s,this.celebrateUntil=0;else if(!r&&this.wasWorking){if(i.celebrations!==!1&&s-this.workBeganAt>1200){if(this.celebrateUntil=s+3400,this.celebrateCheer=Math.floor(Math.random()*n.CHEER.turns.length),!o)this.spawnParticles("confetti",this.canvas.width-60*et,(it+16)*et,24);if(this.sound)this.sound.play("done",e)}}this.wasWorking=r;let c=Math.max(0,Number(a.activeSubagentCount)||0),d=e.overflowMode||"swarm",p=e.showMinis===!1?0:Math.max(1,Math.min(4,Number(e.maxMinis)||4));this.cap=d==="badge"?Math.min(1,p):p;let u=c>this.cap&&this.cap>0,h=a.activeSubagents.concat(Array(Math.max(0,c-a.activeSubagents.length)).fill(null)),b=this.isNewThread&&h.length>0,m=this.crew.present().length;if(this.crew.sync(h,this.cap,s,this.isNewThread||o),b||r)this.isNewThread=!1;if(!b&&this.crew.present().length>m&&this.sound)this.sound.play("spawn",e);if(i.paperPlanes!==!1&&!o)this.playEvents(a,s);let v=s<this.celebrateUntil||s<this.petUntil,f=v&&!r?"done":gt(a.action);if(f!==this.pose.action&&Ne(f,this.changedAt,s))this.from=this.pose,this.pose=ya(this.pose,f),this.changedAt=s,this.arrival=null;let w=r||v||this.particles.length>0||this.planes.length>0||this.arrival!==null||s-this.changedAt<600||this.crew.isMoving(s),y=o?250:w?33:80;if(s-this.lastFrameAt<y)return;let x=Math.min(250,s-this.lastFrameAt);this.lastFrameAt=s;let k=i.intensityScaling!==!1?1+(a.activityIntensity||0)*0.45:1;if(this.clock+=x/100*k,this.pose.t=o?It(this.pose.action):this.pose.t+x/100*k,this.crew.step(s,o?1/0:x),this.hoverVisible&&s-this.lastTooltipUpdate>700)this.lastTooltipUpdate=s,this.renderTooltip(a,e);let S=Ce(n,l.size),A=Math.ceil(this.crew.room()*S),R=A+n.WIDTH,D=n.HEIGHT+it,E=Boolean(t.closest("[data-side-chat-pane]")),T=1.3333333333333333*Math.max(50,Math.min(200,Number(e.size)||100))*(E?0.78:1)/100,I=R*et,B=D*et;if(this.canvas.width!==I||this.canvas.height!==B){for(let C of this.particles)C.x+=I-this.canvas.width;this.canvas.width=I,this.canvas.height=B}if(this.canvas.style.width=`${Math.round(R*T)}px`,this.canvas.style.height=`${Math.round(D*T)}px`,this.hitEl.style.width=`${Math.round(n.WIDTH*T)}px`,this.hitEl.style.height=`${Math.round(n.HEIGHT*T)}px`,this.hitEl.style.pointerEvents=i.interactive===!1?"none":"auto",this.renderNames(l.showNames,T,S),u)this.badgeEl.textContent=d==="badge"?`×${c}`:`+${c-this.cap} (${c})`,this.badgeEl.style.display="inline-flex";else this.badgeEl.style.display="none";this.planes=this.planes.filter((C)=>{if(s<C.startMs+C.lasts)return!0;let N=C.to==="lead"?void 0:this.crew.of(C.to);if(N&&N.goneAt===null&&N.risesAt+200<s)N.reads={how:"page",at:s};return!1});let O=Math.floor(this.clock),G=at(a,e.avatars),M={...e.avatars,lead:"auto"},F=(C)=>l.avatarMode==="lead"?G:l.avatarMode==="fixed"?l.avatar:C?at(C,M):G,ut=Xt(e),tt=[],Et=[];this.crew.minis.forEach((C,N)=>{if(C.reads&&s-C.reads.at>n.READS.page*100)C.reads=null;let{drop:dt,stride:Q,leaving:X}=Rt.stance(C,s,n.HEIGHT),Ve=(u&&d!=="badge"&&C.goneAt===null?N<2?[0,1]:[N%2]:[]).map((bt)=>{let At=100+N*2+bt;return{id:At,of:0,age:20+O+At*5,seat:bt,isBlinking:(O+At*11)%63===0}});Et.push(...Ve.map((bt)=>({...bt,of:C.look})));let Qe=C.reads?(s-C.reads.at)/100:0,ys=wt(n,{colour:C.look,age:o?40:this.clock+C.look*7,action:C.action,status:C.agent?.status,avatar:F(C.agent),outfit:ut[C.look%5],reads:C.reads?{how:C.reads.how,age:Qe,t:Qe}:void 0,drop:dt,stride:Q,leaving:X,isBlinking:(O+C.look*19)%74===0,tiny:Ve},{size:l.size,actOut:l.actOut&&C.action!==null,showStatus:l.showStatus}),xs=A-(C.at+1)*S;for(let[bt,At,ks,Es,Ss]of ys)tt.push([bt+xs,At,ks,Es,Ss])});let{idle:St,between:de}=o?{}:this.pastime(n,e,s,O),Ft=Pt(n,{pose:this.pose,from:this.from,since:o?1/0:s-this.changedAt,computer:this.computer,outfit:e.him??{},avatar:G,helpers:this.crew.minis.map((C,N)=>({id:C.look,age:(s-C.bornAt)/100+40,place:N,...C.goneAt!==null&&{leaving:(s-C.goneAt)/100}})),swarm:u&&d==="swarm"?n.swarmOf(0,c,O):void 0,helper:{avatar:F(null),outfit:ut[this.crew.minis.length%5]},idle:St,isBlinking:O%62===0,between:{cheer:this.celebrateCheer,...de}});for(let[C,N,dt,Q,X]of Ft)tt.push([C+A,N,dt,Q,X]);if(this.planes.length>0){let C=new rt;for(let N of this.planes){let dt=this.planeSpot(N.from,n,A,S),Q=this.planeSpot(N.to,n,A,S),X=N.from==="away"||N.to==="away";Yt(C,{from:dt,to:Q,lift:X?0:16},(s-N.startMs)/N.lasts)}tt.push(...C.parts)}if(i.intensityScaling!==!1&&!o&&r&&vo.has(this.pose.action)&&s-this.lastSparkAt>Math.max(180,750-(a.activityIntensity||0.3)*520)){this.lastSparkAt=s;let[C,N]=n.computerAt(this.computer).place.hands[1]??[18,38];this.spawnParticles("spark",(A+n.LEFT+C+2)*et,(it+N)*et,2+Math.round((a.activityIntensity||0)*3))}let V=this.ctx;V.clearRect(0,0,I,B);let Ke=e.fx||"none";if(Lt(V,n,tt,{scale:et,top:it*et,fx:Ke,jitter:Ke==="hacked"&&O%47===0?4:0}),this.particles.length>0){let C=[];for(let N of this.particles){if(N.life++,N.x+=N.vx,N.y+=N.vy,N.vy+=N.kind==="pet"?-0.025:0.085,N.life>=N.maxLife)continue;C.push(N);let dt=Math.max(0,1-N.life/N.maxLife);if(V.globalAlpha=dt,V.fillStyle=N.color,N.kind==="pet"){let Q=Math.round(N.x),X=Math.round(N.y);V.fillRect(Q-3,X-2,2,2),V.fillRect(Q+1,X-2,2,2),V.fillRect(Q-4,X,8,2),V.fillRect(Q-2,X+2,4,2),V.fillRect(Q-1,X+4,2,1)}else V.fillRect(Math.round(N.x),Math.round(N.y),N.size,N.size)}V.globalAlpha=1,this.particles=C}}}function Ca(t,e){let{label:a}=P[gt(t)];return e?`${a}: ${e}`:a}function vt(t,e){let{clientWidth:a,clientHeight:s}=t,o=t.getContext("2d");if(!a||!s)return{ctx:o,w:0,h:0};let n=Math.min(e,window.devicePixelRatio||1,Math.sqrt(2600000/(a*s))),i=Math.round(a*n),l=Math.round(s*n);if(t.width!==i||t.height!==l)t.width=i,t.height=l,o.setTransform(n,0,0,n,0,0);return{ctx:o,w:a,h:s}}var Dt=null;function Na(t){return Dt??=Object.assign(document.createElement("canvas"),{width:1,height:1}).getContext("2d",{willReadFrequently:!0}),Dt.clearRect(0,0,1,1),Dt.fillStyle=t,Dt.fillRect(0,0,1,1),Dt.getImageData(0,0,1,1).data}function Pe(t){for(let e=t.parentElement;e;e=e.parentElement){let[a,s,o,n]=Na(getComputedStyle(e).backgroundColor);if(n>200)return a*0.299+s*0.587+o*0.114<128}return!1}class Le{constructor(){this.canvas=document.createElement("canvas"),this.canvas.className="t3bc-backdrop",this.canvas.setAttribute("aria-hidden","true"),this.pane=null,this.cleared=[],this.lane=null,this.dark=!0,this.checkedMs=0}mount(t,e,a){if(this.canvas.parentNode===t&&this.cleared.every((i)=>i.isConnected)&&a-this.checkedMs<500)return;if(this.checkedMs=a,this.pane!==t)this.unmount();if(this.pane=t,this.canvas.parentNode!==t)t.prepend(this.canvas);t.dataset.t3bcBackdrop="1",this.dark=Pe(this.canvas);let o=t.getBoundingClientRect(),n=e?.getBoundingClientRect();this.lane=n?.width?{left:n.left-o.left,right:n.right-o.left}:{left:0,right:o.width},this.clearCovers(t,e,o)}clearCovers(t,e,{width:a,height:s}){this.cleared=this.cleared.filter((n)=>n.isConnected);let o=[...t.children].flatMap((n)=>[n,...n.children]);for(let n of o){if(this.cleared.includes(n)||n.contains(e)||e?.contains(n))continue;if(n.clientWidth*n.clientHeight<a*s/2)continue;let i=getComputedStyle(n);if(i.position==="absolute"||i.position==="fixed"||Na(i.backgroundColor)[3]===0)continue;n.dataset.t3bcClear="1",this.cleared.push(n)}}unmount(){if(this.canvas.remove(),this.pane)delete this.pane.dataset.t3bcBackdrop;for(let t of this.cleared)delete t.dataset.t3bcClear;this.cleared=[],this.pane=null}}var yo=33.333333333333336,Ta=55,Ma=18,xo=8000,ko=10,Pa="アイウエオカキクケコサシスセソタチツテトナニヌネノハヒフヘホマミムメモヤユヨラリルレロワン0123456789",Ie={message:"#38bdf8",delegate:"#c084fc",result:"#4ade80",step:"#f0abfc"},Eo=[18,14,36,34],So=[{id:"sample-1",title:"Architect",status:"running",driver:"claudeAgent",provider:"claudeAgent",model:"claude-opus-5",action:"plan"},{id:"sample-2",title:"Code writer",status:"running",driver:"codex",provider:"codex",model:"gpt-5-codex",action:"edit"},{id:"sample-3",title:"Test runner",status:"running",driver:"antigravity",provider:"antigravity",model:"gemini-3-pro",action:"test"},{id:"sample-4",title:"Reviewer",status:"waiting",driver:"claudeAgent",provider:"claudeAgent",model:"claude-sonnet-5",action:"read"}],Z=(t,e)=>t+Math.random()*(e-t),Zt=(t)=>Math.max(0,Math.min(1,t));function Re(t,e,a){if(!e)return 1;let s=Math.max(e.left-t,t-e.right);return a+(1-a)*Zt(s/70)}var La=(t)=>({x:Z(-1,1),y:Z(-1,1),z:t,hue:Math.random()<0.75?Z(262,295):Z(305,325),size:Z(0.8,2.2)});function Ao(t,e,a,s,o,n){let i=t.createRadialGradient(s,o,0,s,o,Math.max(e,a)*0.75);return i.addColorStop(0,`rgba(168, 85, 247, ${0.2*n})`),i.addColorStop(0.5,`rgba(109, 40, 217, ${0.2*n})`),i.addColorStop(1,`rgba(109, 40, 217, ${0.05*n})`),i}function Co(t,e,a,s){let o=t.createLinearGradient(0,0,e,0),n=(l,r)=>o.addColorStop(Zt(l/e),`rgba(139, 92, 246, ${r*s})`);if(!a)return n(0,0.3),n(e/2,0.14),n(e,0.3),o;let i=(l)=>0.045+0.3*Zt(l/260);return n(0,i(a.left)),n(a.left-10,0.045),n(a.right+10,0.045),n(e,i(e-a.right)),o}class $t{constructor(){this.stars=[],this.lastMs=0}draw(t,e,a,{dark:s,opacity:o,speed:n,nowMs:i,lane:l=null,horizon:r=0.46}){let c=Math.round(Math.max(45,Math.min(280,e*a/5000)));while(this.stars.length<c)this.stars.push(La(Z(0.05,1)));this.stars.length=c;let d=Math.min(100,Math.max(0,i-this.lastMs))*0.0004*n;this.lastMs=i;let p=l?(l.left+l.right)/2:e/2,u=a*r;t.clearRect(0,0,e,a),t.fillStyle=s?Ao(t,e,a,p,u,o):Co(t,e,l,o),t.fillRect(0,0,e,a),t.lineCap="round";let h=s?0.26:0.18,b=0.03+0.025*n;for(let m of this.stars){m.z-=d;let v=p+m.x/m.z*e*0.3,f=u+m.y/m.z*a*0.3;if(m.z<=0.03||v<-60||v>e+60||f<-60||f>a+60){Object.assign(m,La(Z(0.7,1)));continue}let w=1-m.z,y=m.z+b,x=p+m.x/y*e*0.3,k=Math.min(1,w*1.6)*o*Math.min(Re(v,l,h),Re(x,l,h));t.strokeStyle=s?`hsla(${m.hue}, 95%, 78%, ${k})`:`hsla(${m.hue-8}, 78%, 56%, ${k})`,t.lineWidth=Math.max(0.8,w*m.size*1.5),t.beginPath(),t.moveTo(x,u+m.y/y*a*0.3),t.lineTo(v,f),t.stroke()}}}class _e{constructor(){this.drops=[],this.size="",this.lastMs=-Ta}draw(t,e,a,{dark:s,opacity:o,nowMs:n,lane:i=null}){let l=`${e}x${a}`;if(l!==this.size){this.size=l,this.drops=Array.from({length:Math.ceil(e/Ma)},()=>({y:Z(0,a),speed:Z(6,14)}));for(let r=0;r<24;r++)this.step(t,e,a,s,o,i)}else if(n-this.lastMs>=Ta)this.step(t,e,a,s,o,i);else return;this.lastMs=n}step(t,e,a,s,o,n){t.globalCompositeOperation="destination-out",t.fillStyle="rgba(0, 0, 0, 0.1)",t.fillRect(0,0,e,a),t.globalCompositeOperation="source-over",t.font="13px ui-monospace, SFMono-Regular, Menlo, monospace",this.drops.forEach((i,l)=>{let r=l*Ma+3,c=o*Re(r,n,s?0.5:0.4),d=()=>Pa[Math.floor(Math.random()*Pa.length)];if(t.fillStyle=s?`rgba(180, 255, 200, ${Math.min(0.95,c*1.8)})`:`rgba(0, 95, 45, ${Math.min(0.95,c*1.8)})`,t.fillText(d(),r,i.y),t.fillStyle=s?`rgba(0, 255, 102, ${Math.min(0.85,c*1.2)})`:`rgba(0, 135, 62, ${Math.min(0.85,c*1.3)})`,t.fillText(d(),r,i.y-14),i.y+=i.speed,i.y>a+30)Object.assign(i,{y:Z(-120,-10),speed:Z(6,14)})})}}function No(t,e,a){let{avatarMode:s,avatar:o}=e.subagents;if(s==="lead")return a;if(s==="fixed")return o;return at(t,{...e.avatars,lead:"auto"})}function Oa(t,e,a){let s=at({driver:t.driver,provider:t.provider,model:t.model},e.avatars),o=[{id:"lead",title:K().find((r)=>r.id===s)?.name||"Lead",status:t.working||a?"running":"idle",doing:P[t.action]?.label,detail:t.actionDetail,avatar:s,outfit:e.him}],n=new Set,i=(r)=>{if(n.has(r.id))return;n.add(r.id);let{outfitMode:c}=e.subagents,d=o.length-1;o.push({id:r.id,title:r.title||"Agent",status:r.status||"running",doing:r.status==="waiting"?"Waiting":P[r.action]?.label,detail:r.actionDetail||r.progress,avatar:No(r,e,s),outfit:c==="lead"?e.him:c==="squad"?e.minis[d%e.minis.length]:{}})},l=new Map((t.activeSubagents||[]).map((r)=>[r.childThreadId||r.id,r]));for(let{step:r}of _a(t))i({status:r.status,title:r.name,progress:r.said||r.detail,...l.get(r.threadId),id:r.threadId||r.name});for(let r of t.activeSubagents||[])if(!n.has(r.childThreadId))i(r);if(o.length===1&&a)So.forEach(i);return o.slice(0,ko)}var _a=(t)=>(t.workflows||[]).flatMap((e)=>(e.steps||[]).filter((a)=>a.status==="running"||a.status==="waiting").map((a)=>({run:e,step:a})));class te{constructor(){this.flying=[],this.seen=new Set,this.lastSampleMs=0}launch(t,e,a,s){this.flying.push({from:t,to:e,color:a,startMs:s,durMs:1200})}update(t,e,a,s,o=Date.now()){this.flying=this.flying.filter((r)=>a-r.startMs<r.durMs);let n=(r,c)=>{if(this.seen.has(r))return!1;if(this.seen.add(r),this.seen.size>300)this.seen.delete(this.seen.values().next().value);return o-new Date(c).getTime()<xo},i=new Set(t.map((r)=>r.id)),l=(r)=>i.has(r)?r:(e.activeSubagents||[]).find((c)=>c.id===r)?.childThreadId;for(let r of e.events||[]){if(!n(r.id,r.ts))continue;let c=l(r.agentId);if(!i.has(c))continue;let[d,p]=r.kind==="result"?[c,"lead"]:["lead",c];this.launch(d,p,Ie[r.kind],a)}for(let{run:r,step:c}of _a(e)){let d=c.threadId||c.name;if(n(`${r.runId}:${c.name}`,c.startedAt)&&i.has(d))this.launch("lead",d,Ie.step,a)}if(s&&t.length>1&&a-this.lastSampleMs>1100){this.lastSampleMs=a;let r=t[1+Math.floor(a/1100)%(t.length-1)].id,c=Math.floor(a/3300)%2===1;this.launch(c?r:"lead",c?"lead":r,Ie[c?"result":"delegate"],a)}}draw(t,e,a,s,o=3){for(let{from:n,to:i,color:l,startMs:r,durMs:c}of this.flying){let d=e.get(n),p=e.get(i);if(!d||!p)continue;let u=Zt((s-r)/c),h=(d.x+p.x)/2,b=Math.min(d.y,p.y)-a(d,p)*2;t.globalAlpha=Math.sin(u*Math.PI),t.strokeStyle=l,t.lineWidth=o*0.6,t.beginPath(),t.moveTo(d.x,d.y),t.quadraticCurveTo(h,b,p.x,p.y),t.stroke();let m=1-u,v=Math.round(m*m*d.x+2*m*u*h+u*u*p.x),f=Math.round(m*m*d.y+2*m*u*b+u*u*p.y);t.globalAlpha=1,t.fillStyle=l,t.fillRect(v-o,f-o,o*2,o*2),t.fillStyle="#ffffff",t.fillRect(v-o/2,f-o/2,o,o)}t.globalAlpha=1}}class Oe{constructor(){this.last=[],this.leaving=new Map}add(t,e,a){let s=new Set(t.map((n)=>n.id)),o=new Set((e.events||[]).filter((n)=>n.kind==="result").map((n)=>n.agentId));for(let n of this.last)if(!s.has(n.id)&&o.has(n.id))this.leaving.set(n.id,{node:{...n,status:"done",doing:P.done.label},untilMs:a+2500});for(let[n,{untilMs:i}]of this.leaving)if(s.has(n)||a>i)this.leaving.delete(n);return this.last=t,[...t,...[...this.leaving.values()].map((n)=>n.node)]}}function De(t,e,a,s,o,n=!1){let i=globalThis.__T3BC_ENGINE__,[l,,r,c]=Eo,d=["idle",0,0,void 0,{helpers:[],room:0,most:i.MOST_HELPERS},0,void 0,n,{outfit:e.outfit}],p=o/c,u=(m)=>Math.round(m*p),h=Math.round(a-(l+r/2)*p),b=Math.round(s-i.HEIGHT*p);for(let[m,v,f,w,y]of J(i,d,{lead:e.avatar,minis:[]}))t.fillStyle=y,t.fillRect(h+u(m),b+u(v),Math.max(1,u(m+f)-u(m)),Math.max(1,u(v+w)-u(v)))}function To(t,e,a){if(t.measureText(e).width<=a)return e;let s=e.length;while(s>1&&t.measureText(`${e.slice(0,s)}…`).width>a)s--;return`${e.slice(0,s).trimEnd()}…`}function Da(t,e,a,{nodes:s,packets:o,showInteractions:n,font:i,nowMs:l,top:r=0,labels:c=!0}){let d=c?1:0.8,p=e*0.76/Math.max(1,s.length-1),u=new Map(s.map((h,b)=>{if(b===0)return[h.id,{x:e*0.1,y:r+(a-r)*(c?0.36:0.56)}];let m=!c?0.5:s.length>4?b%2===1?0.16:0.62:b%2===1?0.28:0.46;return[h.id,{x:e*0.2+p*(b-0.5),y:r+(a-r)*m}]}));if(n){let h=u.get("lead");t.strokeStyle="rgba(216, 180, 254, 0.2)",t.lineWidth=1;for(let b of s.slice(1)){let m=u.get(b.id);t.beginPath(),t.moveTo(h.x,h.y),t.quadraticCurveTo((h.x+m.x)/2,Math.min(h.y,m.y)-28,m.x,m.y),t.stroke()}}if(t.textAlign="center",s.forEach((h,b)=>{let{x:m,y:v}=u.get(h.id),f=(b===0?34:26)*d;if(De(t,h,m,v+f/2,f,Math.floor(l/100+b*19)%62===0),!c)return;let w=b===0?e*0.18:p*(s.length>4?1.7:0.95),y=(x,k,S,A)=>{t.font=`${k} 11px ${i}`;let R=To(t,x,w),D=t.measureText(R).width+8;t.fillStyle="rgba(28, 10, 56, 0.82)",t.fillRect(m-D/2,A-10,D,13),t.fillStyle=S,t.fillText(R,m,A)};if(y(h.title,600,"#f5f3ff",v+f/2+13),h.doing)y(h.doing,400,"#d8b4fe",v+f/2+26)}),n)o.draw(t,u,()=>14,l)}function $a(t,e,a,s,o,n){let i=Math.min(64,(e-60)/s.length),l=new Map(s.map((r,c)=>[r.id,{x:e-36-c*i,y:a-5}]));o.draw(t,l,()=>a*0.38,n,2)}function Mo(t){let e=document.createElement("div");e.className=`t3bc-hyper-chip is-${t.status}${t.id==="lead"?" is-lead":""}`,e.title=[t.title,t.doing,t.detail].filter(Boolean).join(" · ");let a=document.createElement("canvas");a.className="t3bc-hyper-face";let s=document.createElement("span");s.className="t3bc-hyper-name",s.textContent=t.title;let o=document.createElement("span");return o.className="t3bc-hyper-doing",o.textContent=t.doing||"",e.append(a,s,o),e}class Ht{constructor(){this.backdrop=new Le,this.scene=null,this.panel=null,this.collapsed=!1,this.packets=new te,this.farewells=new Oe,this.threadId=null,this.lastFrameMs=0}mountPanel(t,e){if(this.panel?.style===e&&this.panel.el.parentNode===t)return;this.removePanel();let a=document.createElement("div");a.className=`t3bc-hyper-panel t3bc-hyper-${e}`,a.dataset.t3bcHyperspace=e;let s=document.createElement("canvas");if(s.className="t3bc-hyper-canvas",s.setAttribute("aria-hidden","true"),a.append(s),this.panel={el:a,style:e,canvas:s,stars:new $t,key:""},e!=="ribbon"){let o=document.createElement("div");o.className="t3bc-hyper-head";let n=document.createElement("span");n.className="t3bc-hyper-badge";let i=document.createElement("button");i.type="button",i.className="t3bc-hyper-collapse";let l=()=>{a.dataset.collapsed=this.collapsed?"1":"0",i.textContent=this.collapsed?"Show":"Hide",i.setAttribute("aria-expanded",String(!this.collapsed)),i.setAttribute("aria-label",this.collapsed?"Show agents":"Hide agents")};i.addEventListener("click",()=>{this.collapsed=!this.collapsed,l()}),l(),o.append(n,i),a.append(o),this.panel.badge=n}if(e==="backdrop-rail")this.panel.chips=document.createElement("div"),this.panel.chips.className="t3bc-hyper-chips",a.append(this.panel.chips);t.prepend(a)}removePanel(){this.panel?.el.remove(),this.panel=null}drawPanel(t,{config:e,state:a,speed:s,opacity:o,showInteractions:n,nowMs:i}){let{el:l,style:r,canvas:c,stars:d,badge:p,chips:u}=this.panel;if(p){let v=Math.max(t.length-1,a.activeSubagentCount||0),f=v?`${xe(a)} · ${v} agent${v===1?"":"s"}`:xe(a);if(p.textContent!==f)p.textContent=f}if(u)this.renderChips(t,i);if(this.collapsed&&r!=="ribbon")return;let{ctx:h,w:b,h:m}=vt(c,2);if(!b)return;if(r==="backdrop-rail"){if(h.clearRect(0,0,b,m),!n||!this.packets.flying.length)return;let v=l.getBoundingClientRect(),f=new Map([...u.children].map((w,y)=>{let x=w.getBoundingClientRect();return[t[y].id,{x:x.left-v.left+x.width/2,y:x.top-v.top}]}));this.packets.draw(h,f,(w)=>w.y-4,i,2);return}if(d.draw(h,b,m,{dark:!0,opacity:Math.min(1,o+0.15),speed:s,nowMs:i,horizon:r==="ribbon"?0.85:0.5}),r==="stage")Da(h,b,m,{nodes:t,packets:this.packets,showInteractions:n,font:getComputedStyle(l).fontFamily,nowMs:i,top:24});else if(n)$a(h,b,m,t,this.packets,i)}renderChips(t,e){let{chips:a}=this.panel,s=JSON.stringify(t);if(s!==this.panel.key)this.panel.key=s,this.panel.facesMs=-1/0,a.replaceChildren(...t.map(Mo));if(e-this.panel.facesMs<1000)return;this.panel.facesMs=e,t.forEach((o,n)=>{let{ctx:i,w:l,h:r}=vt(a.children[n].firstChild,2);if(!l)return;i.clearRect(0,0,l,r),De(i,o,l/2,r,r)})}update({pane:t,composerAnchor:e,config:a,state:s,nowMs:o,reducedMotion:n}){let{hyperspace:i,effects:l}=a,r=Boolean(s.hyperspaceActive)&&!n&&Boolean(t),c=!r&&!n&&Boolean(t)&&(l.matrixRain==="on"||l.matrixRain==="auto"&&s.isMatrixTheme),d=r&&i.style==="backdrop-rail"?$t:c?_e:null;if(!d)this.backdrop.unmount(),this.scene=null;else{if(!(this.scene instanceof d))this.backdrop.unmount(),this.scene=new d;this.backdrop.mount(t,e,o)}if(r&&e)this.mountPanel(e,i.style);else this.removePanel();if(o-this.lastFrameMs<yo-2)return;this.lastFrameMs=o;let p=i.warpSpeed*(l.intensityScaling?1+(s.activityIntensity||0):1);if(d){let{ctx:u,w:h,h:b}=vt(this.backdrop.canvas,1.5),m=c?l.matrixRainOpacity:i.opacity;if(h&&b)this.scene.draw(u,h,b,{dark:this.backdrop.dark,lane:this.backdrop.lane,opacity:m,speed:p,nowMs:o})}if(this.panel){if(s.threadId!==this.threadId)this.threadId=s.threadId,this.packets=new te,this.farewells=new Oe;let u=this.farewells.add(Oa(s,a,i.previewMode),s,o);this.packets.update(u,s,o,i.previewMode),this.drawPanel(u,{config:a,state:s,speed:p,opacity:i.opacity,showInteractions:i.showInteractions,nowMs:o})}}destroy(){this.backdrop.unmount(),this.scene=null,this.removePanel()}}var Ia=new WeakMap;function Ha(t,e){let a=Ia.get(t);if(!a)a={stars:new $t,rain:new _e,panelStars:new $t,packets:new te,layer:document.createElement("canvas"),checkedMs:-1/0},Ia.set(t,a);if(Math.abs(e-a.checkedMs)>1000)a.checkedMs=e,a.dark=Pe(t);return a}function Ba(t,e,a,s,o,n,i,l){let r=t.getTransform().a;if(e.width!==Math.round(n*r)||e.height!==Math.round(i*r))e.width=Math.round(n*r),e.height=Math.round(i*r);let c=e.getContext("2d");c.setTransform(r,0,0,r,0,0),a.draw(c,n,i,l),t.drawImage(e,s,o,n,i)}function Ga(t,e,a,s){let o=s?"255, 255, 255":"20, 12, 40",n={x:e*0.14,y:a*0.76,w:e*0.72,h:a*0.17},i=(l,r,c,d,p=4)=>{t.fillStyle=`rgba(${o}, ${d})`,t.beginPath(),t.roundRect(l,r,c,p,p/2),t.fill()};return i(e*0.52,a*0.1,e*0.34,0.16,11),i(n.x,a*0.24,e*0.46,0.45),i(n.x,a*0.31,e*0.36,0.45),t.fillStyle=s?"#18181b":"#ffffff",t.strokeStyle=`rgba(${o}, 0.22)`,t.lineWidth=1,t.beginPath(),t.roundRect(n.x,n.y,n.w,n.h,6),t.fill(),t.stroke(),i(n.x+8,n.y+n.h/2-2,n.w*0.3,0.3),n}var Po={him:{},minis:[{}],avatars:{lead:"auto",providers:{},models:{}},subagents:{avatarMode:"auto",avatar:"clawd",outfitMode:"none"}},Ra={working:!0,action:"delegate",driver:"claudeAgent",provider:"claudeAgent",model:"claude-opus-5"};function Wa(t,{style:e,opacity:a,warpSpeed:s,showInteractions:o},n){let{ctx:i,w:l,h:r}=vt(t,2);if(!l||!r)return;let{stars:c,panelStars:d,packets:p,layer:u,dark:h}=Ha(t,n);if(e==="backdrop-rail")c.draw(i,l,r,{dark:h,opacity:a,speed:s,nowMs:n});else i.clearRect(0,0,l,r);let b=Ga(i,l,r,h);if(e==="off")return;let m=Oa(Ra,Po,!0);p.update(m,Ra,n,!0);let v={"backdrop-rail":24,stage:r*0.36,ribbon:16}[e],f={x:b.x,y:b.y-v-(e==="ribbon"?0:3),w:b.w,h:v};if(i.save(),i.beginPath(),i.roundRect(f.x,f.y,f.w,f.h,e==="ribbon"?[6,6,0,0]:6),i.clip(),i.fillStyle="#1c0a38",i.fillRect(f.x,f.y,f.w,f.h),e!=="backdrop-rail")Ba(i,u,d,f.x,f.y,f.w,f.h,{dark:!0,opacity:Math.min(1,a+0.15),speed:s,nowMs:n});if(i.translate(f.x,f.y),e==="stage")Da(i,f.w,f.h,{nodes:m,packets:p,showInteractions:o,nowMs:n,labels:!1});else if(e==="ribbon"){if(o)$a(i,f.w,f.h,m,p,n)}else{let w=f.w/m.length,y=new Map(m.map((x,k)=>[x.id,{x:w*(k+0.5),y:7}]));if(m.forEach((x,k)=>De(i,x,w*(k+0.5),f.h-2,17)),o)p.draw(i,y,()=>3,n,1.5)}i.restore(),i.strokeStyle="rgba(168, 85, 247, 0.65)",i.beginPath(),i.roundRect(f.x,f.y,f.w,f.h,e==="ribbon"?[6,6,0,0]:6),i.stroke()}function Fa(t,{opacity:e},a){let{ctx:s,w:o,h:n}=vt(t,2);if(!o||!n)return;let{rain:i,layer:l,dark:r}=Ha(t,a);s.clearRect(0,0,o,n),Ba(s,l,i,0,0,o,n,{dark:r,opacity:e,nowMs:a,lane:{left:o*0.14,right:o*0.86}}),Ga(s,o,n,r)}function g(t,e={},a=[]){let s=document.createElement(t);for(let[o,n]of Object.entries(e)){if(n===void 0||n===null)continue;if(o==="className")s.className=n;else if(o==="text")s.textContent=n;else if(o==="html")s.innerHTML=n;else if(o.startsWith("on")&&typeof n==="function")s.addEventListener(o.slice(2).toLowerCase(),n);else if(o==="checked"||o==="disabled"||o==="value"||o==="hidden")s[o]=n;else s.setAttribute(o,String(n))}for(let o of Array.isArray(a)?a:[a])if(o)s.append(o);return s}var yt=(t,e="")=>`<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" ${e}>${t}</svg>`,Lo={prev:yt('<path d="m15 18-6-6 6-6"/>'),next:yt('<path d="m9 18 6-6-6-6"/>'),minus:yt('<path d="M5 12h14"/>'),plus:yt('<path d="M5 12h14M12 5v14"/>'),play:yt('<path d="M6 4v16l14-8z" fill="currentColor"/>','style="width:12px"'),close:yt('<path d="M18 6 6 18M6 6l12 12"/>')};function L(t,e,a){return g("section",{className:"t3bc-ns-section"},[g("div",{className:"t3bc-ns-section-head"},[g("h2",{className:"t3bc-ns-section-title",text:t}),a&&g("p",{className:"t3bc-ns-row-desc",text:a})]),g("div",{className:"t3bc-ns-card"},e)])}var j=(t,e,a={})=>g("button",{type:"button",...a,className:`t3bc-ns-btn ${a.className||""}`,text:t,onClick:e}),Bt=(t,e,a)=>g("button",{type:"button",className:"t3bc-ns-icon-btn","aria-label":e,title:e,html:Lo[t],onClick:a}),W=(t)=>g("div",{className:"t3bc-ns-stack"},t),pt=(t,e,a)=>g("div",{className:"t3bc-ns-block"},[g("div",{},[g("div",{className:"t3bc-ns-row-title",text:t}),e&&g("div",{className:"t3bc-ns-row-desc",text:e})]),a]);class $e{constructor({getConfig:t,commit:e}){this.getConfig=t,this.commit=e,this.syncs=[]}onSync(t){this.syncs.push(t),t(this.getConfig())}sync(){let t=this.getConfig();for(let e of this.syncs)e(t)}toggle({title:t,desc:e,get:a,set:s,preview:o}){let n=g("input",{type:"checkbox",role:"switch",onChange:(i)=>this.commit((l)=>s(l,i.target.checked))});return this.onSync((i)=>{n.checked=Boolean(a(i))}),g("label",{className:"t3bc-ns-row"},[o,g("span",{className:"t3bc-ns-row-text"},[g("span",{className:"t3bc-ns-row-title",text:t}),e&&g("span",{className:"t3bc-ns-row-desc",text:e})]),g("span",{className:"t3bc-ns-switch"},[n,g("span",{className:"t3bc-ns-slider"})])])}pressed(t,e){return this.onSync((a)=>t.setAttribute("aria-pressed",String(Boolean(e(a))))),t}segment({title:t,desc:e,options:a,get:s,set:o}){return g("div",{className:"t3bc-ns-field"},[g("div",{className:"t3bc-ns-row-text"},[g("div",{className:"t3bc-ns-row-title",text:t}),e&&g("div",{className:"t3bc-ns-row-desc",text:e})]),g("div",{className:"t3bc-ns-seg",role:"group","aria-label":t},a.map((n)=>this.pressed(g("button",{type:"button",className:"t3bc-ns-seg-btn",text:n.label,onClick:()=>this.commit((i)=>o(i,n.id))}),(i)=>s(i)===n.id)))])}slider({title:t,desc:e,min:a,max:s,step:o,get:n,set:i,format:l}){let r=g("span",{className:"t3bc-ns-value"}),c=g("input",{type:"range",min:a,max:s,step:o,"aria-label":t}),d=!1,p=()=>{r.textContent=l(Number(c.value)),c.setAttribute("aria-valuetext",r.textContent),c.style.setProperty("--fill",`${(c.value-a)/(s-a)*100}%`)};return c.addEventListener("input",()=>{d=!0,p(),this.commit((u)=>i(u,Number(c.value)),{immediate:!1})}),c.addEventListener("change",()=>{d=!1,this.commit((u)=>i(u,Number(c.value)))}),this.onSync((u)=>{if(d)return;c.value=String(n(u)),p()}),g("div",{className:"t3bc-ns-field"},[g("div",{className:"t3bc-ns-row-text"},[g("div",{className:"t3bc-ns-row-title",text:t}),e&&g("div",{className:"t3bc-ns-row-desc",text:e})]),g("div",{className:"t3bc-ns-range"},[c,r])])}tile({label:t,desc:e,picture:a,isOn:s,onPick:o,className:n=""}){let i=g("button",{type:"button",className:`t3bc-ns-tile ${n}`,onClick:o},[a,g("span",{className:"t3bc-ns-tile-label",text:t}),e&&g("span",{className:"t3bc-ns-tile-desc",text:e})]);return s?this.pressed(i,s):i}}var _=(t,e="m",a={})=>g("div",{className:`t3bc-ns-tiles is-${e}`,role:"group",...a},t);var q=()=>window.__T3BC_ENGINE__,Gt={helpers:[],room:0},Ua=[15,10,42,38],qa=[4,10,70,38];function ja(t){let e=Math.round(t.clientWidth*devicePixelRatio),a=Math.round(t.clientHeight*devicePixelRatio);if(!e||!a)return!1;if(t.width!==e||t.height!==a)t.width=e,t.height=a;return!0}function xt(t,e,[a,s,o,n],i){if(!ja(t))return;let l=t.getContext("2d");l.clearRect(0,0,t.width,t.height);let r=Math.min(t.width/o,t.height/n),c=r>1?Math.floor(r*2)/2:r;Lt(l,q(),e,{scale:c,fx:i,left:Math.round((t.width-o*c)/2)-a*c,top:t.height-(s+n)*c})}function se(t,{ms:e,playing:a,...s}){if(ja(t))xa(t,{...s,nowMs:a?e:It(s.action)*100})}var Be=(t)=>K().find((e)=>e.id===t)?.name||t,Ya=(t,e)=>at(e,t.avatars),ot=(t,e)=>at(e,{...t.avatars,lead:"auto"});function nt(t,{avatar:e,outfit:a={},fx:s,ms:o,playing:n}){let i=Math.floor(o/100),l=n?["done",i%16,0,void 0,{...Gt,most:q().MOST_HELPERS},0,void 0,!1,{outfit:a,cheer:0}]:["idle",0,0,void 0,{...Gt,most:q().MOST_HELPERS},0,void 0,!1,{outfit:a}];xt(t,J(q(),l,{lead:e,minis:[]}),Ua,s)}var ae=20,Ka=(t,e,a)=>e.flatMap((s,o)=>wt(q(),{colour:o+1,age:40+a/100+o*9,avatar:s,outfit:t[o]},{size:100,actOut:!1,showStatus:!1}).filter(([n,,i])=>n+i<=ae).map(([n,...i])=>[n+o*ae,...i]));function Va(t,{outfits:e,avatars:a,config:s,ms:o}){xt(t,Ka(e,a,o),[0,q().HEIGHT-26,a.length*ae,26],s.fx)}function Qa(t,{avatar:e,look:a,avatars:s,fx:o,ms:n}){let i=J(q(),["idle",0,0,void 0,{...Gt,most:q().MOST_HELPERS},0,void 0,!1,{outfit:a.him}],{lead:e,minis:[]}),[l,r,c,d]=Ua,p=Ka(a.minis,s,n).map(([u,...h])=>[u+l+c,...h]);xt(t,i.concat(p),[l,r,c+s.length*ae,d],o)}function oe(t,{which:e,avatar:a,outfit:s,fx:o,ms:n,playing:i,room:l=qa}){let{IDLES:r,MOST_HELPERS:c}=q(),{lasts:d}=r[e],p=i?n/100%d:d*0.45,u=J(q(),["idle",Math.floor(p),0,void 0,{...Gt,most:c},0,{which:e,t:p,into:1,free:0},!1,{outfit:s}],{lead:a,minis:[]});xt(t,u,l,o)}function Xa(t,{which:e,avatar:a,outfit:s,fx:o,ms:n,playing:i}){let{ARRIVALS:l,MOST_HELPERS:r}=q(),{lasts:c}=l[e],d=i?n/33%(c+20):c*0.5,p=d<c?{outfit:s,arriving:{which:e,t:d}}:{outfit:s},u=J(q(),["idle",Math.floor(d/3),0,void 0,{...Gt,most:r},0,void 0,!1,p],{lead:a,minis:[]});xt(t,u,qa,o)}function He(t,{count:e,x:a,y:s,up:o,spread:n,fall:i},l){for(let r=0;r<e;r++){let c=(t/1500+r*0.618%1)%1;l(a+Math.sin(r*2.4)*n*c,s-o*c+i*c*c,r)}}var ee=["#d97757","#a855f7","#38bdf8","#fbbf24","#f472b6"],Io=[[0,0,2,2],[3,0,2,2],[0,1,5,2],[1,3,3,1],[2,4,1,1]],Ro={paperPlanes:(t,e)=>Yt(t,{from:[44,34],to:[68,10],lift:8},e%1800/1800),interactive:(t,e)=>He(e,{count:3,x:34,y:25,up:14,spread:14,fall:0},(a,s)=>Io.forEach(([o,n,i,l])=>t.r(a+o,s+n,i,l,"#fb7185"))),celebrations:(t,e)=>He(e,{count:16,x:36,y:24,up:34,spread:30,fall:42},(a,s,o)=>t.r(a,s,1.5,1.5,ee[o%ee.length])),intensityScaling:(t,e)=>He(e*2,{count:7,x:52,y:40,up:16,spread:10,fall:10},(a,s,o)=>t.r(a,s,1,1,ee[o%ee.length]))},za=[18,10,54,38];function Ja(t,e,{avatar:a,outfit:s,fx:o,ms:n,playing:i}){if(e==="idleLife"){let u=["wave","hum","butterfly","coffee"].map((h)=>q().IDLES.findIndex((b)=>b.id===h));return oe(t,{which:u[Math.floor(n/6000)%u.length],avatar:a,outfit:s,fx:o,ms:n%6000,playing:i,room:za})}let l=i?n:900,r=l/100,c={paperPlanes:"idle",intensityScaling:"command"}[e]||"done",d=Pt(q(),{pose:{action:c,t:c==="command"?r*1.6:r%40,screen:null},avatar:a,outfit:s,between:{cheer:0}}),p=new rt;Ro[e](p,l),xt(t,d.concat(p.parts),za,o)}class Ge{constructor(){this.items=new Map,this.reducedMotion=window.matchMedia("(prefers-reduced-motion: reduce)"),this.raf=null,this.last=0,this.observer=null,this.stage=null}reset(t){this.observer?.disconnect(),this.items.clear(),this.observer=new IntersectionObserver((e)=>{for(let a of e){let s=this.items.get(a.target);if(!s)continue;s.visible=a.isIntersecting,s.dirty=!0}},{root:t,rootMargin:"80px"})}add(t,e,a="live"){return this.items.set(t,{draw:e,mode:a,visible:!1,dirty:!0,startMs:0}),this.observer.observe(t),t}invalidate(){for(let t of this.items.values())t.dirty=!0;this.stage?.invalidate()}start(){if(this.raf)return;let t=(e)=>{if(this.raf=requestAnimationFrame(t),document.hidden)return;let a=this.reducedMotion.matches;if(this.stage?.draw(e,a),e-this.last<83.33333333333333)return;this.last=e;for(let[s,o]of this.items){if(!o.visible)continue;let n=!a&&(o.mode==="live"||s.closest("button, label")?.matches(":hover, :focus-visible"));if(o.mode==="hover"){if(n&&!o.startMs)o.startMs=e;if(!n&&o.startMs)o.startMs=0,o.dirty=!0}if(!n&&!o.dirty)continue;o.dirty=!1,o.draw(s,a?0:e-o.startMs*(o.mode==="hover"),n)}};this.raf=requestAnimationFrame(t)}stop(){cancelAnimationFrame(this.raf),this.raf=null,this.observer?.disconnect(),this.items.clear()}}var Oo=41.666666666666664,_o=9,Do={read:"config.mjs",edit:"ticker.js",write:"actions.js",search:"castFrame",web:"T3 Code docs",message:"Release notes",delegate:"Test runner",skill:"frontend-design",pr:"#42",issue:"#17",image:"icon.png"},kt=[{title:"Architect",driver:"claudeAgent",provider:"claude",model:"claude-opus-5-6",action:"plan"},{title:"Code writer",driver:"codex",provider:"codex",model:"gpt-5.5-codex",action:"edit"},{title:"Researcher",driver:"claudeAgent",provider:"claude",model:"claude-sonnet-5",action:"web"},{title:"Test runner",driver:"antigravity",provider:"antigravity",model:"gemini-3-pro",action:"test"},{title:"Reviewer",driver:"claudeAgent",provider:"claude",model:"claude-haiku-4-5",action:"read"}].map((t,e)=>({...t,id:`sample-${e}`,status:"running",actionDetail:null}));function $o({action:t,agents:e,turn:a=0,who:s,startedAt:o}){let{scene:n,group:i,label:l}=P[t],r=Array.from({length:e},(d,p)=>({...kt[p%kt.length],id:`sample-${p}`})),c={message:"message",delegate:"delegate",wait:"result"}[t];return{...s,threadId:"settings-preview",working:i!=="Resting",scene:n,action:t,actionDetail:Do[t]||null,actionId:`${t}-${a}`,events:c?[{id:`event-${t}-${a}`,kind:c,agentId:r[a%(e||1)]?.id||null,ts:Date.now()}]:[],toolLabel:l,startedAt:o,activeSubagentCount:e,totalActiveSubagents:e,activeSubagents:r,tokens:{inputTokens:48200,outputTokens:6400},workflows:[],interactions:[],ultracode:!1,activityIntensity:0.4,hyperspaceActive:!1,isMatrixTheme:!1,celebrating:t==="done"}}var Ho=5200;class ne{constructor({composer:t,ticker:e=!0}){this.composer=t,this.anchor=g("div",{className:"t3bc-ns-mock-anchor"},[t]),this.node=g("div",{className:"t3bc-ns-mock"},[this.anchor]),this.clawd=new _t({sound:null,onOpenSettings(){},onToggleHyperspacePreview(){}}),this.ticker=e?new Ot:null,this.space=null,this.startedAt=new Date(Date.now()-83000).toISOString()}draw({config:t,action:e,agents:a,who:s,nowMs:o,reducedMotion:n,backdrop:i=null}){let l=$o({action:e,agents:a,who:s,turn:Math.floor(o/Ho),startedAt:this.startedAt});if(n)this.clawd.lastFrameAt=0;if(this.clawd.update({composerAnchor:this.anchor,config:t,state:l,nowMs:o,reducedMotion:n}),this.ticker?.update({pane:this.node,composerAnchor:this.anchor,composerForm:this.composer,config:t,state:l,nowMs:o}),!i){this.space?.destroy();return}this.space??=new Ht;let r=i==="hyperspace"&&t.hyperspace.style!=="off";this.space.update({pane:this.node,composerAnchor:this.anchor,config:{...t,hyperspace:{...t.hyperspace,previewMode:!0},effects:{...t.effects,matrixRain:i==="rain"?"on":"off"}},state:{...l,ultracode:!0,hyperspaceActive:r},nowMs:o,reducedMotion:n})}destroy(){this.clawd.unmount(),this.ticker?.unmount(),this.space?.destroy()}}class We{constructor({getConfig:t,getWho:e,onTurnOn:a}){this.getConfig=t,this.getWho=e,this.who=null,this.action="edit",this.agents=2,this.backdrop=null,this.last=0,this.dirty=!0,this.select=g("select",{className:"t3bc-ns-select","aria-label":"Action to play",onChange:(o)=>this.play(o.target.value)},Object.entries(Object.groupBy(Object.entries(P),([,o])=>o.group)).map(([o,n])=>g("optgroup",{label:o},n.map(([i,l])=>g("option",{value:i,text:l.label}))))),this.agentText=g("output",{className:"t3bc-ns-value"});let s=g("div",{className:"t3bc-ns-composer",role:"group","aria-label":"Preview"},[Bt("prev","Previous action",()=>this.step(-1)),this.select,Bt("next","Next action",()=>this.step(1)),g("span",{className:"t3bc-ns-grow"}),Bt("minus","Fewer agents",()=>this.setAgents(this.agents-1)),this.agentText,Bt("plus","More agents",()=>this.setAgents(this.agents+1))]);this.chat=new ne({composer:s}),this.off=g("div",{className:"t3bc-ns-stage-off",hidden:!0},[g("span",{text:"Busy Clawd is turned off."}),g("button",{type:"button",className:"t3bc-ns-btn",text:"Turn on",onClick:a})]),this.chat.node.append(this.off),this.node=g("div",{className:"t3bc-ns-stage"},[this.chat.node]),this.play(this.action),this.setAgents(this.agents)}play(t){this.action=t,this.select.value=t,this.invalidate()}step(t){let e=Object.values(Object.groupBy(Object.keys(P),(a)=>P[a].group)).flat();this.play(e[(e.indexOf(this.action)+t+e.length)%e.length])}arrive(t){this.play("idle"),this.chat.clawd.arrival={which:t,startMs:performance.now()}}setAgents(t){this.agents=Math.max(0,Math.min(_o,t)),this.agentText.textContent=this.agents===1?"1 agent":`${this.agents} agents`,this.invalidate()}invalidate(){this.dirty=!0}draw(t,e){if(e?!this.dirty:t-this.last<Oo)return;this.last=t,this.dirty=!1;let a=this.getConfig(),s=a.effects.enabled!==!1;this.off.hidden=s;let o={...a,effects:{...a.effects,interactive:!1}};if(this.chat.draw({config:o,action:this.action,agents:this.agents,who:this.who||this.getWho(),nowMs:t,reducedMotion:e,backdrop:s?this.backdrop:null}),!s)this.chat.ticker.unmount()}showBackdrop(t){this.backdrop=t,this.node.classList.toggle("is-tall",t!==null),this.invalidate()}destroy(){this.chat.destroy()}}var Bo=[{key:"paperPlanes",title:"Paper planes",desc:"A plane flies when a message is really sent to an agent or a thread."},{key:"idleLife",title:"Idle life",desc:"Small antics while he waits, silly thinking, and an entrance when you open a thread."},{key:"interactive",title:"Petting and status card",desc:"Click Clawd to pet him. Point at him to see tokens and agents."},{key:"celebrations",title:"Celebrations",desc:"Confetti and a cheer when a turn finishes."},{key:"intensityScaling",title:"Busier when it is busy",desc:"Typing sparks and speed grow with the number of tools and agents."}],Go=[{id:"done",label:"Turn finished"},{id:"spawn",label:"Agent started"},{id:"approval",label:"Needs you"},{id:"pet",label:"Petting"},{id:"hyperspace",label:"Hyperspace"}];function Za(t){let{controls:e,stage:a}=t,s=window.__T3BC_ENGINE__,o=()=>({avatar:t.leadAvatar(),outfit:t.config().him,fx:t.config().fx}),n=(c)=>t.canvas((d,p,u)=>se(d,{action:c,config:t.config(),avatar:t.leadAvatar(),ms:p,playing:u}),"live","is-scene"),i=(c)=>{a.play(c),t.toast(`Playing "${P[c].label}" above`)},l=(c,d,p)=>e.tile({label:d,picture:t.canvas((u,h,b)=>p===null?oe(u,{...o(),which:0,ms:0,playing:!0}):oe(u,{...o(),which:p??Math.floor(h/4000)%s.IDLES.length,ms:h,playing:b}),"hover","is-portrait"),isOn:(u)=>u.idle===c,onPick:()=>{e.commit((u)=>{u.idle=c}),a.play("idle")}}),r=Object.entries(Object.groupBy(Object.entries(P),([,c])=>c.group));return W([L("Effects",Bo.map(({key:c,title:d,desc:p})=>e.toggle({title:d,desc:p,preview:t.canvas((u,h,b)=>Ja(u,c,{...o(),ms:h,playing:b}),"live","t3bc-ns-row-picture"),get:(u)=>u.effects[c],set:(u,h)=>{u.effects[c]=h}}))),L("Actions",r.map(([c,d])=>g("div",{className:"t3bc-ns-group"},[g("h3",{className:"t3bc-ns-tiles-title",text:c}),_(d.map(([p,u])=>e.tile({label:u.label,picture:n(p),onPick:()=>i(p)})),"m",{"aria-label":c})])),"Everything he acts out. Pick one to play it on the stage above."),L("While he waits",[_([l("default","Take turns",void 0),l("stand","Stand still",null),...s.IDLES.map((c,d)=>l(c.id,c.name,d))],"m",{"aria-label":"While he waits"})],`Let all ${s.IDLES.length} take turns, or keep one.`),L("Entrances",[_(s.ARRIVALS.map((c,d)=>e.tile({label:c.name,picture:t.canvas((p,u,h)=>Xa(p,{...o(),which:d,ms:u,playing:h}),"hover","is-portrait"),onPick:()=>a.arrive(d)})),"m",{"aria-label":"Entrances"})],"One is picked at random when you open a thread. Pick one to play it on the stage above."),L("Sounds",[e.toggle({title:"Play sounds",desc:"Soft chiptune cues.",get:(c)=>c.effects.sound,set:(c,d)=>{c.effects.sound=d}}),e.slider({title:"Volume",min:0.05,max:1,step:0.05,get:(c)=>c.effects.soundVolume,set:(c,d)=>{c.effects.soundVolume=d},format:(c)=>`${Math.round(c*100)}%`}),g("div",{className:"t3bc-ns-btn-row"},Go.map((c)=>j(`▶ ${c.label}`,()=>t.sound.playForced(c.id,t.config().effects.soundVolume),{"aria-label":`Play "${c.label}"`})))])])}var ts=()=>[{},{},{},{},{}],Fe=(t)=>["hat","clothes","accessory"].map((e)=>t?.[e]||"").join("|"),ie=(t)=>ts().map((e,a)=>Fe(t?.[a])).join("/");function ze(t,e){t.crew=e?.id||"",t.minis=e?structuredClone(e.minis):ts()}function es(t,e){ze(t,e),t.him=structuredClone(e.him)}var as=(t,e)=>ie(t.minis)===ie(e?.minis),Ue=(t,e)=>Fe(t.him)===Fe(e.him)&&ie(t.minis)===ie(e.minis);function qe(t,e,a,s){let o=e==="lead"?t.him:t.minis[e];if(s)o[a]=s;else delete o[a];if(e!=="lead")t.crew=""}function ss(t,e,a){let{him:s,minis:o,crew:n,fx:i,computer:l}=structuredClone(t);t.favorites.unshift({id:e,name:a,him:s,minis:o,crew:n,fx:i,computer:l})}function os(t,e){let{him:a,minis:s,crew:o="",fx:n=t.fx,computer:i=t.computer}=structuredClone(e);Object.assign(t,{him:a,minis:s,crew:o,fx:n,computer:i})}function ns(t,e){t.favorites=t.favorites.filter((a)=>a.id!==e)}var re=[{id:"hat",label:"Hats",none:"No hat"},{id:"clothes",label:"Clothes",none:"No clothes"},{id:"accessory",label:"Accessories",none:"No accessory"}],je=20;function Wt(t,{label:e,first:a,get:s,set:o}){let{controls:n}=t,i=(l,r,c,d)=>n.tile({label:l,desc:r,picture:t.canvas((p,u,h)=>nt(p,{avatar:c(t.config()),ms:u,playing:h}),"hover","is-portrait"),isOn:(p)=>s(p)===d,onPick:()=>n.commit((p)=>o(p,d))});return _([a&&i(a.label,a.desc,a.avatar,null),...K().map((l)=>i(l.name,l.custom?"Yours":l.group!==l.name&&l.group,()=>l.id,l.id))],"s",{"aria-label":e})}function le(t,e){let{controls:a,catalog:s}=t,o=(m)=>(e==="lead"?m.him:m.minis[e])||{},n="",i=t.memory.slot||"hat",l=!1,r=re.map((m)=>{let v=o(t.config())[m.id],f=[...s[m.id]].sort((k,S)=>(S.id===v)-(k.id===v)),w=[{id:"",name:m.none},...f].map((k)=>({name:k.name.toLowerCase(),node:a.tile({label:k.name,picture:t.canvas((S,A,R)=>nt(S,{avatar:t.leadAvatar(),outfit:k.id?{[m.id]:k.id}:{},fx:t.config().fx,ms:A,playing:R}),"hover","is-portrait"),isOn:(S)=>(o(S)[m.id]||"")===k.id,onPick:()=>a.commit((S)=>qe(S,e,m.id,k.id))})})),y=g("h3",{className:"t3bc-ns-tiles-title",text:m.label}),x=g("button",{type:"button",className:"t3bc-ns-link",text:`Show all ${f.length} ${m.label.toLowerCase()}`,onClick:()=>{l=!0,u(),w[je+1].node.focus()}});return{slot:m,tiles:w,heading:y,more:x,node:g("div",{className:"t3bc-ns-group"},[y,_(w.map((k)=>k.node),"s",{"aria-label":m.label}),x])}}),c=re.map((m)=>g("button",{type:"button",className:"t3bc-ns-seg-btn",text:`${m.label} (${s[m.id].length})`,onClick:()=>{i=t.memory.slot=m.id,l=!1,p.value=n="",u()}})),d=g("div",{className:"t3bc-ns-row-desc",role:"status"}),p=g("input",{type:"search",className:"t3bc-ns-input",placeholder:"Search everything","aria-label":"Search hats, clothes and accessories",onInput:()=>{n=p.value.trim().toLowerCase(),u()}});function u(){let m=0;r.forEach(({slot:v,tiles:f,heading:w,more:y,node:x},k)=>{let S=n?!0:v.id===i,A=0;f.forEach((R,D)=>{let E=S&&(n?D>0&&R.name.includes(n):l||D<=je);if(R.node.hidden=!E,E)A++}),m+=A,x.hidden=!A,w.hidden=!n,y.hidden=Boolean(n)||l||f.length<=je+1,c[k].setAttribute("aria-pressed",String(!n&&v.id===i))}),d.textContent=n&&!m?`Nothing matches "${p.value.trim()}".`:"",d.hidden=!d.textContent}u();let h=g("span",{className:"t3bc-ns-row-desc"}),b=j("Take it all off",()=>a.commit((m)=>re.forEach((v)=>qe(m,e,v.id,""))));return a.onSync((m)=>{let v=re.flatMap((f)=>s[f.id].find((w)=>w.id===o(m)[f.id])?.name||[]);h.textContent=v.length?`Wearing ${v.join(", ")}`:"Wearing nothing yet",b.disabled=!v.length}),g("div",{className:"t3bc-ns-block"},[g("div",{className:"t3bc-ns-toolbar"},[h,b]),g("div",{className:"t3bc-ns-toolbar"},[g("div",{className:"t3bc-ns-seg",role:"group","aria-label":"Kind"},c),p]),...r.map((m)=>m.node),d])}var Wo="https://github.com/Moriz82/t3-busy-clawd/blob/main/docs/SPRITES.md",Fo=(t)=>new Promise((e,a)=>{let s=new FileReader;s.onload=()=>e(s.result.split(",")[1]),s.onerror=()=>a(s.error),s.readAsDataURL(t)});async function zo(t){let e=t.find((o)=>o.name.toLowerCase().endsWith(".json")),a=t.find((o)=>o.name.toLowerCase().endsWith(".png"));if(!e)throw Error("Add the sprite.json too. It says how to use the picture.");let s;try{s=JSON.parse(await e.text())}catch{throw Error(`${e.name} is not valid JSON.`)}return{manifest:s,png:a&&await Fo(a)}}function is(t){let e=g("div",{className:"t3bc-ns-problems",role:"alert",hidden:!0}),a=g("code"),s=g("div",{className:"t3bc-ns-block",hidden:!0});async function o(p){if(!p.length)return;e.hidden=!0;try{let{ok:u,data:h}=await t.api("/api/sprites",await zo(p));if(!u)throw Error(h?.error||"Cannot reach the bridge.");t.toast("Sprite added"),d()}catch(u){e.textContent=u.message,e.hidden=!1}}let n=g("input",{type:"file",multiple:"",accept:".json,.png",hidden:!0,onChange:async()=>{await o([...n.files]),n.value=""}}),i=g("div",{className:"t3bc-ns-drop"},[g("div",{},[g("div",{className:"t3bc-ns-row-title",text:"Drop a sprite.json and its PNG here"}),g("div",{className:"t3bc-ns-row-desc"},["A recolored character needs only the sprite.json. ",g("a",{href:Wo,target:"_blank",rel:"noreferrer",className:"t3bc-ns-link",text:"How to make one"})])]),j("Choose files",()=>n.click()),n]);for(let p of["dragenter","dragover"])i.addEventListener(p,(u)=>{u.preventDefault(),u.stopPropagation(),i.classList.add("is-over")});i.addEventListener("dragleave",()=>i.classList.remove("is-over")),i.addEventListener("drop",(p)=>{p.preventDefault(),p.stopPropagation(),i.classList.remove("is-over"),o([...p.dataTransfer.files])});let l=(p,u)=>t.confirmButton("Remove",`Remove ${u}`,async()=>{let{ok:h,data:b}=await t.api("/api/sprites/delete",{id:p});t.toast(h?`${u} removed`:b?.error||"Cannot reach the bridge."),d()}),r=K().filter((p)=>p.custom),c=_(r.map((p)=>g("div",{className:"t3bc-ns-card-tile"},[g("div",{className:"t3bc-ns-tile is-plain"},[t.canvas((u,h)=>nt(u,{avatar:p.id,ms:h,playing:Math.floor(h/1600)%3===2}),"live","is-portrait"),g("span",{className:"t3bc-ns-tile-label",text:p.name}),p.about&&g("span",{className:"t3bc-ns-tile-desc",text:p.about})]),l(p.id,p.name)])),"m");async function d(){let{data:p}=await t.api("/api/sprites");if(!p)return;a.textContent=p.dir;let u=p.problems||[];s.hidden=!u.length,s.replaceChildren(...u.map(({id:h,message:b})=>g("div",{className:"t3bc-ns-field"},[g("div",{className:"t3bc-ns-row-text"},[g("div",{className:"t3bc-ns-row-title",text:`${h} does not work yet`}),g("div",{className:"t3bc-ns-row-desc",text:b})]),l(h,h)])))}return d(),L("Your own sprites",[r.length>0&&c,s,i,e,g("div",{className:"t3bc-ns-row-desc"},["Kept in ",a])],"Added sprites show up in every avatar list on this page.")}function rs(t){let{controls:e,stage:a}=t,s=Wt(t,{label:"Lead",first:{label:"Automatic",desc:"Follows the model",avatar:(f)=>ot(f,t.who())},get:(f)=>f.avatars.lead==="auto"?null:f.avatars.lead,set:(f,w)=>{f.avatars.lead=w||"auto"}}),o=null,n=()=>{o?.trigger.setAttribute("aria-expanded","false"),o?.panel.remove(),o=null};function i({label:f,map:w,key:y,who:x,row:k,standard:S}){let A=(E)=>E.avatars[w][y]??null,R=g("span",{className:"t3bc-ns-tile-desc"});e.onSync((E)=>{R.textContent=A(E)?Be(A(E)):"Default"});let D=g("button",{type:"button",className:"t3bc-ns-tile","aria-expanded":"false",onClick:()=>{let E=o?.trigger===D;if(n(),a.who=x,a.invalidate(),E)return;let T=Wt(t,{label:`Avatar for ${f}`,first:{label:"Default",desc:Be(S(t.config())),avatar:S},get:A,set:(B,O)=>{if(O)B.avatars[w][y]=O;else delete B.avatars[w][y]}}),I=g("div",{className:"t3bc-ns-panel"},[g("div",{className:"t3bc-ns-panel-head"},[g("span",{className:"t3bc-ns-row-title",text:`Avatar for ${f}`}),j("Done",()=>{n(),D.focus()})]),T]);k.append(I),D.setAttribute("aria-expanded","true"),o={trigger:D,panel:I}}},[t.canvas((E,T,I)=>nt(E,{avatar:ot(t.config(),x),ms:T,playing:I}),"hover","is-portrait"),g("span",{className:"t3bc-ns-tile-label",text:f}),R]);return D}let l=(f,w,y)=>{let{[y]:x,...k}=f.avatars[w];return{...f,avatars:{...f.avatars,[w]:k}}},r=(f,w)=>{let y={driver:f.id,provider:f.id,model:null};return i({label:f.label,map:"providers",key:f.id,who:y,row:w,standard:(x)=>ot(l(x,"providers",f.id),y)})},c=(f,w,y)=>{let x={driver:w?.id,provider:w?.id,model:f.id};return i({label:f.label,map:"models",key:f.id,who:x,row:y,standard:(k)=>ot(l(k,"models",f.id),x)})},d=(f,w,y)=>{let x=g("div",{className:"t3bc-ns-provider"});return x.append(g("div",{className:"t3bc-ns-provider-line"},[f(x),_(y(x),"s",{"aria-label":w})])),x},p=(f)=>()=>g("span",{className:"t3bc-ns-row-title t3bc-ns-provider-name",text:f}),u=(f)=>Ut.filter((w)=>w.group===f.label),h=mt.filter((f)=>u(f).length),b=[...h.map((f)=>d((w)=>r(f,w),`${f.label} models`,(w)=>u(f).map((y)=>c(y,f,w)))),d(p("Other providers"),"Other providers",(f)=>mt.filter((w)=>!h.includes(w)).map((w)=>r(w,f))),d(p("Other models"),"Other models",(f)=>Ut.filter((w)=>!h.some((y)=>y.label===w.group)).map((w)=>c(w,null,f)))],m=j("Use all defaults",()=>{n(),e.commit((f)=>{f.avatars.providers={},f.avatars.models={}})}),v=g("div",{className:"t3bc-ns-btn-row"},[m]);return e.onSync((f)=>{v.hidden=!Object.keys(f.avatars.providers).length&&!Object.keys(f.avatars.models).length}),W([L("Lead",[s],`Who sits on your message box. ${K().length} avatars to choose from.`),L("By provider and model",[...b,v],"Used for agents, and for the lead when it is automatic. A model set here wins over its provider."),is(t)])}var Uo=[{id:"backdrop-rail",label:"Backdrop and rail",desc:"Stars behind the chat, agents in a slim bar"},{id:"stage",label:"Stage",desc:"A window to the agents above the message box"},{id:"ribbon",label:"Ribbon",desc:"A strip along the message box"},{id:"off",label:"Off",desc:"No hyperspace"}],ls=(t)=>`${Math.round(t*100)}%`;function cs(t){let{controls:e,stage:a}=t;a.showBackdrop("hyperspace"),t.onLeave(()=>a.showBackdrop(null));let s=L("Hyperspace",[_(Uo.map((i)=>e.tile({...i,picture:t.canvas((l,r)=>Wa(l,{...t.config().hyperspace,style:i.id},r),"live","is-wide"),isOn:(l)=>l.hyperspace.style===i.id,onPick:()=>e.commit((l)=>{l.hyperspace.style=i.id})})),"m",{"aria-label":"Look"}),e.segment({title:"When it appears",options:[{id:"ultracode-workflow",label:"Ultracode and workflows"},{id:"auto",label:"Also with 2 or more agents"},{id:"always",label:"Always"}],get:(i)=>i.hyperspace.trigger,set:(i,l)=>{i.hyperspace.trigger=l}}),e.slider({title:"Strength",min:0.2,max:1,step:0.01,get:(i)=>i.hyperspace.opacity,set:(i,l)=>{i.hyperspace.opacity=l},format:ls}),e.slider({title:"Speed",min:0.4,max:2.5,step:0.1,get:(i)=>i.hyperspace.warpSpeed,set:(i,l)=>{i.hyperspace.warpSpeed=l},format:(i)=>`${i.toFixed(1)}×`}),e.toggle({title:"Messages between agents",desc:"Beams and packets fly between agents that talk to each other.",get:(i)=>i.hyperspace.showInteractions,set:(i,l)=>{i.hyperspace.showInteractions=l}}),e.toggle({title:"Try it in the chat",desc:"Runs hyperspace with five made-up agents in your open thread until you turn this off.",get:(i)=>i.hyperspace.previewMode,set:(i,l)=>{if(i.hyperspace.previewMode=l,l)t.sound.play("hyperspace",i)}})],"What the chat looks like when many agents work at once."),o=L("Matrix rain",[pt("When it appears",null,_([{id:"auto",label:"With the Matrix theme"},{id:"on",label:"Always"},{id:"off",label:"Off"}].map((i)=>e.tile({...i,picture:t.canvas((l,r)=>Fa(l,{opacity:i.id==="off"?0:t.config().effects.matrixRainOpacity},r),"live","is-wide"),isOn:(l)=>l.effects.matrixRain===i.id,onPick:()=>e.commit((l)=>{l.effects.matrixRain=i.id})})),"m",{"aria-label":"When it appears"})),e.slider({title:"Strength",min:0.06,max:0.6,step:0.01,get:(i)=>i.effects.matrixRainOpacity,set:(i,l)=>{i.effects.matrixRainOpacity=l},format:ls})],"Green glyphs falling behind the chat.");for(let[i,l]of[[s,"hyperspace"],[o,"rain"]])for(let r of["pointerdown","focusin"])i.addEventListener(r,()=>a.showBackdrop(l));let n=window.matchMedia("(prefers-reduced-motion: reduce)").matches;return W([n&&g("p",{className:"t3bc-ns-row-desc",text:"Your system asks for less motion, so hyperspace and rain stay off in the chat."}),s,o])}var qo=[{id:"none",label:"Natural"},{id:"blue-team",label:"Blue team"},{id:"red-team",label:"Red team"},{id:"hacked",label:"Hacked"}];function ds(t){let{controls:e,catalog:a}=t,s=(o,n)=>t.canvas((i,l,r)=>se(i,{action:"edit",config:{...t.config(),...o},avatar:t.leadAvatar(),ms:l,playing:r}),"hover",n);return W([L("Outfit",[le(t,"lead")],"Dresses the lead only. Helpers have their own outfits under Subagents."),L("Color effect",[_(qo.map((o)=>e.tile({label:o.label,picture:s({fx:o.id},"is-scene"),isOn:(n)=>(n.fx||"none")===o.id,onPick:()=>e.commit((n)=>{n.fx=o.id})})),"m",{"aria-label":"Color effect"})],"Recolors Clawd, the helpers and their computers."),L("Computer",[_(a.computers.map((o)=>e.tile({label:o.name,picture:s({computer:o.id},"is-scene"),isOn:(n)=>Number(n.computer)===o.id,onPick:()=>e.commit((n)=>{n.computer=o.id})})),"m",{"aria-label":"Computer"})]),L("Size and place",[e.slider({title:"Size",min:60,max:160,step:5,get:(o)=>o.size,set:(o,n)=>{o.size=n},format:(o)=>`${o}%`}),e.segment({title:"Place on the message box",options:[{id:"left",label:"Left"},{id:"center",label:"Center"},{id:"right",label:"Right"}],get:(o)=>o.position,set:(o,n)=>{o.position=n}})])])}function hs(t){let{controls:e}=t,a=g("div",{className:"t3bc-ns-row-title",role:"status"}),s=g("dl",{className:"t3bc-ns-paths"}),o=j("Install",()=>i("install"),{className:"is-primary"}),n=t.confirmButton("Remove","Remove the startup hook",()=>i("uninstall"));async function i(r){let{ok:c}=await t.api("/api/plugin-hook",{action:r});t.toast(!c?"That did not work. Is the bridge running?":r==="install"?"Startup hook installed":"Startup hook removed"),l()}async function l(){let{data:r}=await t.api("/api/plugin-status");a.textContent=!r?"Cannot reach the bridge":r.installed?"Startup hook installed":"Startup hook not installed",o.textContent=r?.installed?"Install again":"Install",n.hidden=!r?.installed,s.replaceChildren(...[["Bridge",t.bridgeUrl],["Launcher",r?.paths?.wrapperBin],["Desktop entry",r?.paths?.desktopOverride]].filter(([,c])=>c).flatMap(([c,d])=>[g("dt",{text:c}),g("dd",{},[g("code",{text:d})])]))}return a.textContent="Checking the startup hook",l(),W([L("Busy Clawd",[e.toggle({title:"Show Busy Clawd",desc:"Turns Clawd, the ticker and every effect on or off.",get:(r)=>r.effects.enabled,set:(r,c)=>{r.effects.enabled=c}})]),L("Startup hook",[g("div",{className:"t3bc-ns-field"},[a,g("div",{className:"t3bc-ns-btn-row"},[n,o])]),s],"Loads the plugin whenever T3 Code starts. It uses a launcher in your user folder, never changes T3 Code's own files, and keeps working after updates.")])}var ps=["#000000","#111111","#f5f5f5","#346bf1","#fcfcfc","#ffffff","#27272a","#1b4ed8"],jo={default:ps,"blue-team":["#050a14","#0c1629","#e8f2ff","#2563eb","#f4f8fc","#ffffff","#0f1f38","#1d4ed8"],"red-team":["#0a0507","#150a0f","#f8ecef","#e11d48","#fcf6f7","#ffffff","#2a1016","#be123c"],hacked:["#030804","#07140a","#d4ffe0","#16a34a","#f2faf3","#ffffff","#0d2614","#15803d"],matrix:["#000000","#060f08","#e6ffec","#00e65c","#f4fbf5","#ffffff","#0d2614","#15803d"]},Yo=(t)=>g("span",{className:"t3bc-ns-swatch","aria-hidden":"true"},[t.slice(0,4),t.slice(4)].map(([e,a,s,o])=>g("i",{style:`--page:${e};--card:${a};--text:${s};--accent:${o}`},[g("b"),g("b")])));function us(t){let{controls:e,catalog:a}=t,s=(d)=>t.canvas((p,u,h)=>{let b=t.config();Qa(p,{look:d,avatar:t.leadAvatar(),avatars:kt.slice(0,4).map((m)=>ot(b,m)),fx:d.fx??b.fx,ms:h?u:0})},"hover","is-portrait"),o=g("div",{className:"t3bc-ns-block"}),n;e.onSync(({favorites:d})=>{let p=JSON.stringify(d);if(p===n)return;n=p,o.hidden=!d.length,o.replaceChildren(_(d.map((u)=>{let h=t.confirmButton("Delete",`Delete "${u.name}"`,()=>e.commit((b)=>ns(b,u.id)));return g("div",{className:"t3bc-ns-card-tile"},[e.tile({label:u.name,picture:s(u),isOn:(b)=>Ue(b,u)&&(u.fx??b.fx)===b.fx&&(u.computer??b.computer)===b.computer,onPick:()=>{e.commit((b)=>os(b,u)),t.toast(`"${u.name}" applied`)}}),h])}),"l",{"aria-label":"Your presets"}))});let i=g("input",{type:"text",className:"t3bc-ns-input",maxlength:60,placeholder:"Name","aria-label":"Preset name"}),l=g("form",{className:"t3bc-ns-input-row",onSubmit:(d)=>{d.preventDefault();let p=i.value.trim()||`Preset ${t.config().favorites.length+1}`;e.commit((u)=>ss(u,`fav-${Date.now()}`,p)),i.value="",t.toast(`"${p}" saved`)}},[i,g("button",{type:"submit",className:"t3bc-ns-btn is-primary",text:"Save current look"})]),r=()=>t.state().activeThemeId||"t3-code",c=a.presets.map((d)=>{let p=d.id==="default"?"t3-code":d.themeId,u=d.id==="default"?"Stock T3 Code":d.name.replace(/^Busy Clawd:\s*/i,""),h=e.tile({label:u,picture:Yo(jo[d.id]||ps),onPick:async()=>{let{ok:b}=await t.api("/api/activate-theme",{themeId:p,preset:d.id});if(t.toast(b?`T3 Code now uses ${u}`:"T3 Code did not take the theme. Is the bridge running?"),b)for(let m of c)m.setAttribute("aria-pressed",String(m===h))}});return h.setAttribute("aria-pressed",String(r()===p)),h});return W([L("Your presets",[l,o],"Keeps the outfit, squad, color effect and computer you have on now."),L("Full looks",[_(a.crews.map((d)=>e.tile({label:d.name,picture:s(d),isOn:(p)=>Ue(p,d),onPick:()=>{e.commit((p)=>es(p,d)),t.toast(`Lead and squad now wear ${d.name}`)}})),"l",{"aria-label":"Full looks"})],"Sets the lead and the squad together. To dress only the helpers, use Subagents."),L("T3 Code colors",[_(c,"m",{"aria-label":"T3 Code colors"})],"Changes T3 Code's color theme. Clawd and the helpers keep their outfits.")])}var Ko=[{id:"swarm",label:"Swarm",desc:"Riders, a counter and a busy screen"},{id:"compact",label:"Compact",desc:"Riders and a counter"},{id:"badge",label:"Badge only",desc:"One helper and a counter"}];function bs(t){let{controls:e,catalog:a,stage:s}=t,o=(h=t.config().subagents.avatarMode)=>kt.map((b)=>{let m=t.config();if(h==="lead")return t.leadAvatar();return h==="fixed"?m.subagents.avatar:ot(m,b)}),n=(h=t.config().subagents.outfitMode)=>{let b=t.config();if(h==="squad")return b.minis;return b.minis.map(()=>h==="lead"?b.him:{})},i=(h,b=()=>o())=>t.canvas((m,v,f)=>Va(m,{outfits:h(),avatars:b(),config:t.config(),ms:f?v:0}),"hover","is-helpers"),l=Ko.map((h)=>{let b=new ne({composer:g("div",{className:"t3bc-ns-mock-edge"}),ticker:!1});t.onLeave(()=>b.destroy());let m=t.canvas((v,f,w)=>{let y=t.config();b.draw({config:{...y,size:100,position:"right",overflowMode:h.id,effects:{...y.effects,enabled:!0,interactive:!1}},action:"wait",agents:Math.min(4,y.maxMinis)+3,who:t.who(),nowMs:performance.now(),reducedMotion:!w})},"live","t3bc-ns-cover");return b.node.prepend(m),{...h,node:b.node}}),r=g("div",{className:"t3bc-ns-panel"},[Wt(t,{label:"Avatar for every helper",get:(h)=>h.subagents.avatar,set:(h,b)=>{h.subagents.avatar=b}})]);e.onSync((h)=>{r.hidden=h.subagents.avatarMode!=="fixed"});let c=(h,b,m,v)=>_(b.map((f)=>e.tile({...f,isOn:(w)=>m(w)===f.id,onPick:()=>e.commit((w)=>v(w,f.id))})),"l",{"aria-label":h}),d=g("div",{className:"t3bc-ns-panel",hidden:!0}),p=[0,1,2,3,4].map((h)=>{let b=e.tile({label:`Place ${h+1}`,desc:h===0&&"Next to the lead",picture:t.canvas((m,v,f)=>nt(m,{avatar:o()[h],outfit:t.config().minis[h],fx:t.config().fx,ms:v,playing:f}),"hover","is-portrait"),onPick:()=>{let m=b.getAttribute("aria-expanded")==="true";for(let v of p)v.setAttribute("aria-expanded","false");if(d.hidden=m,m)return;b.setAttribute("aria-expanded","true"),d.replaceChildren(g("div",{className:"t3bc-ns-panel-head"},[g("span",{className:"t3bc-ns-row-title",text:`Outfit for place ${h+1}`})]),le(t,h))}});return b.setAttribute("aria-expanded","false"),b}),u=[{id:"",name:"No squad",minis:null},...a.crews];return W([L("Helpers",[e.toggle({title:"Show helpers",desc:"A small helper appears for every running agent.",get:(h)=>h.showMinis!==!1,set:(h,b)=>{h.showMinis=b}}),e.segment({title:"Most helpers at once",options:[1,2,3,4].map((h)=>({id:h,label:String(h)})),get:(h)=>Number(h.maxMinis),set:(h,b)=>{h.maxMinis=b,s.setAgents(Math.max(s.agents,b+1))}}),pt("When there are more agents than that","Shown here with three agents too many.",c("When there are more agents",l.map(({id:h,label:b,desc:m,node:v})=>({id:h,label:b,desc:m,picture:v})),(h)=>h.overflowMode,(h,b)=>{h.overflowMode=b})),e.slider({title:"Helper size",min:60,max:140,step:5,get:(h)=>h.subagents.size,set:(h,b)=>{h.subagents.size=b},format:(h)=>`${h}%`}),e.toggle({title:"Act out their own work",desc:"Each helper does what its agent is doing. Off, they all just work at a computer.",get:(h)=>h.subagents.actOut,set:(h,b)=>{h.subagents.actOut=b}}),e.toggle({title:"Show names",desc:"The name of the agent under its helper.",get:(h)=>h.subagents.showNames,set:(h,b)=>{h.subagents.showNames=b}}),e.toggle({title:"Show status",desc:"Marks agents that wait or have failed.",get:(h)=>h.subagents.showStatus,set:(h,b)=>{h.subagents.showStatus=b}})],"Use the agent counter on the preview above to see them with more or fewer agents."),L("Who they are",[c("Who they are",[{id:"auto",label:"Automatic",desc:"Each agent's own provider and model"},{id:"lead",label:"Same as the lead",desc:"Copies of your lead"},{id:"fixed",label:"One avatar",desc:"The same one for every helper"}].map((h)=>({...h,picture:i(()=>[{},{},{},{},{}],()=>o(h.id))})),(h)=>h.subagents.avatarMode,(h,b)=>{h.subagents.avatarMode=b}),r]),L("What they wear",[c("What they wear",[{id:"squad",label:"Squad",desc:"The outfits set below"},{id:"lead",label:"The lead's outfit",desc:"Everyone matches"},{id:"none",label:"Nothing",desc:"Plain helpers"}].map((h)=>({...h,picture:i(()=>n(h.id))})),(h)=>h.subagents.outfitMode,(h,b)=>{h.subagents.outfitMode=b}),pt("Places","Pick a place to change what that helper wears.",g("div",{className:"t3bc-ns-block"},[_(p,"s",{"aria-label":"Places"}),d]))]),L("Squads",[_(u.map((h)=>e.tile({label:h.name,picture:i(()=>h.minis||[{},{},{},{},{}]),isOn:(b)=>as(b,h),onPick:()=>e.commit((b)=>{ze(b,h.id?h:null),b.subagents.outfitMode="squad"})})),"l",{"aria-label":"Squads"})],"Dresses all five places at once. The lead keeps his own outfit.")])}var Vo=[{id:"top-left",label:"On the message box"},{id:"below-bar",label:"Below it"},{id:"floating-hud",label:"Floating in the chat"},{id:"hidden",label:"Hidden"}],Qo=(t)=>g("span",{className:"t3bc-ns-diagram","data-placement":t,"aria-hidden":"true"},[g("i",{className:"is-line"}),g("i",{className:"is-line is-short"}),g("i",{className:"is-pill"}),g("i",{className:"is-box"})]);function fs(t){let{controls:e,catalog:a}=t,s=g("div",{className:"t3bc-ns-pills"}),o;e.onSync(({ticker:r})=>{let c=JSON.stringify(r.customQuips);if(c===o)return;o=c,s.replaceChildren(...r.customQuips.map((d)=>g("span",{className:"t3bc-ns-pill"},[d,g("button",{type:"button","aria-label":`Remove ${d}`,text:"×",onClick:()=>e.commit((p)=>{p.ticker.customQuips=p.ticker.customQuips.filter((u)=>u!==d)})})]))),s.hidden=!r.customQuips.length});let n=g("input",{type:"text",className:"t3bc-ns-input",placeholder:"Megacooking...","aria-label":"New phrase",maxlength:80}),i=g("form",{className:"t3bc-ns-input-row",onSubmit:(r)=>{r.preventDefault();let c=n.value.trim();if(!c)return;n.value="",e.commit((d)=>{d.ticker.customQuips=[c,...d.ticker.customQuips.filter((p)=>p!==c)]})}},[n,g("button",{type:"submit",className:"t3bc-ns-btn is-primary",text:"Add"})]),l=g("div",{className:"t3bc-ns-row-desc"});return e.onSync(({ticker:r})=>{let c=Me(r).length;l.textContent=`${c} ${c===1?"phrase":"phrases"} in rotation.`}),W([L("Status ticker",[e.toggle({title:"Show the ticker",desc:"A short line with what is going on in the thread.",get:(r)=>r.ticker.enabled,set:(r,c)=>{r.ticker.enabled=c}}),pt("Where it sits",null,_(Vo.map((r)=>e.tile({label:r.label,picture:Qo(r.id),isOn:(c)=>c.ticker.placement===r.id,onPick:()=>e.commit((c)=>{c.ticker.placement=r.id})})),"m",{"aria-label":"Where it sits"})),e.toggle({title:"Tokens",desc:"Tokens in and out, like ↓48.2k ↑6.4k. Providers that do not split them show the context used.",get:(r)=>r.ticker.showTokens,set:(r,c)=>{r.ticker.showTokens=c}}),e.toggle({title:"Timer",desc:`How long the turn has been running, like ${Te(1000,84000)}.`,get:(r)=>r.ticker.showElapsed,set:(r,c)=>{r.ticker.showElapsed=c}}),e.slider({title:"Next phrase after",min:1.5,max:15,step:0.5,get:(r)=>r.ticker.rotateSec,set:(r,c)=>{r.ticker.rotateSec=c},format:(r)=>`${r.toFixed(1)} s`})]),L("Phrases",[i,s,e.toggle({title:"Only my phrases",desc:`Leaves out the ${a.defaultQuips.length} built-in ones.`,get:(r)=>r.ticker.excludeDefaults,set:(r,c)=>{r.ticker.excludeDefaults=c}}),l],"What the ticker says while an agent works.")])}var Xo='<svg viewBox="0 0 16 16" class="size-4 shrink-0" aria-hidden="true"><rect x="2" y="4" width="12" height="8" rx="1" fill="#d97757"/><rect x="0" y="7" width="2" height="3" fill="#d97757"/><rect x="14" y="7" width="2" height="3" fill="#d97757"/><rect x="3" y="12" width="2" height="2" fill="#bf5f3e"/><rect x="6" y="12" width="2" height="2" fill="#bf5f3e"/><rect x="9" y="12" width="2" height="2" fill="#bf5f3e"/><rect x="11" y="12" width="2" height="2" fill="#bf5f3e"/><rect x="4" y="6" width="2" height="2" fill="#18181b"/><rect x="10" y="6" width="2" height="2" fill="#18181b"/></svg>',ce=[{id:"character",label:"Character",build:rs},{id:"outfit",label:"Outfit",build:ds},{id:"subagents",label:"Subagents",build:bs},{id:"presets",label:"Presets",build:us},{id:"ticker",label:"Ticker",build:fs},{id:"hyperspace",label:"Hyperspace",build:cs},{id:"animations",label:"Animations",build:Za},{id:"plugin",label:"Plugin",build:hs}],Jo={driver:"claudeAgent",provider:"claudeAgent",model:null},ms=()=>ve(location).startsWith("/settings");class Ye{constructor({bridgeUrl:t,getConfig:e,setConfig:a,getCatalog:s,getState:o,sound:n}){this.bridgeUrl=t,this.getConfig=e,this.setConfig=a,this.getCatalog=s,this.getState=o,this.sound=n,this.navBtn=null,this.panelEl=null,this.nativeActive=null,this.active=!1,this.subtab="character",this.memory={},this.saveTimer=null,this.toastTimer=null,this.shell=null}openNativeTab(){if(!ms()){if(location.hash.startsWith("#/"))location.hash="#/settings/appearance";else history.pushState({},"","/settings/appearance"),window.dispatchEvent(new PopStateEvent("popstate"));setTimeout(()=>this.activateTab(),280);return}this.activateTab()}scanAndMount(){if(!ms()){if(this.active)this.deactivateTab();return}let t=document.querySelector('[data-settings-section="/settings/appearance"]');if(!t)return;let e=t.parentElement?.parentElement||t.parentElement;if(!e)return;if(!document.querySelector('[data-t3bc-settings-nav="true"]')){let a=document.createElement(t.parentElement?.tagName==="LI"?"li":"div");a.className=t.parentElement?.className||"",a.setAttribute("data-t3bc-settings-nav-item","true");let s=document.createElement("button");if(s.type="button",s.className=t.className,s.setAttribute("data-t3bc-settings-nav","true"),s.setAttribute("data-settings-section","/settings/busy-clawd"),s.innerHTML=`${Xo}<span class="truncate">Busy Clawd</span>`,s.addEventListener("click",(n)=>{n.preventDefault(),n.stopPropagation(),this.activateTab()}),a.appendChild(s),t.parentElement&&t.parentElement.parentNode===e)t.parentElement.insertAdjacentElement("afterend",a);else e.appendChild(a);this.navBtn=s;let o=t.closest("nav");if(o&&!o.dataset.t3bcHooked)o.dataset.t3bcHooked="1",o.addEventListener("click",(n)=>{let i=n.target instanceof Element?n.target.closest("[data-settings-section]"):null;if(i&&i.getAttribute("data-settings-section")!=="/settings/busy-clawd")this.deactivateTab()})}if(this.active&&(!this.panelEl||!this.panelEl.isConnected))this.activateTab()}findSettingsContentHost(){let t=document.querySelector('nav [data-settings-section="/settings/appearance"]')?.closest("nav");if(!t)return null;let e=t.parentElement;if(!e)return null;let a=Array.from(e.children).find((o)=>o!==t);if(!a)return null;let s=Array.from(a.children).find((o)=>o.tagName!=="HEADER");return{contentCol:a,header:a.querySelector("header"),bodyWrap:s}}activateTab(){let t=this.findSettingsContentHost();if(!t||!t.bodyWrap)return;this.active=!0,t.contentCol.dataset.t3bcActive="";let e=document.querySelector('nav [data-settings-section="/settings/appearance"]')?.closest("nav");if(e){for(let s of e.querySelectorAll("[data-settings-section]"))if(s.getAttribute("data-settings-section")==="/settings/busy-clawd")s.setAttribute("aria-current","page"),s.setAttribute("data-active","true");else if(s.hasAttribute("aria-current"))this.nativeActive={item:s,dataActive:s.getAttribute("data-active")},s.removeAttribute("aria-current"),s.removeAttribute("data-active")}let a=t.header?.querySelector('[aria-current="page"], .truncate');if(a){if(!a.dataset.t3bcOrigText)a.dataset.t3bcOrigText=a.textContent;a.textContent="Busy Clawd"}for(let s of Array.from(t.bodyWrap.children))if(s.id!=="t3bc-native-settings-panel")s.dataset.t3bcPrevDisplay??=s.style.display,s.style.display="none";if(!this.panelEl||!this.panelEl.isConnected)this.panelEl=document.createElement("div"),this.panelEl.id="t3bc-native-settings-panel",this.panelEl.className="t3bc-ns-root",t.bodyWrap.appendChild(this.panelEl);this.panelEl.style.display="flex",this.closeShell(),this.openShell()}deactivateTab(){if(this.active=!1,this.closeShell(),this.panelEl)this.panelEl.style.display="none";let t=this.findSettingsContentHost();if(t)delete t.contentCol.dataset.t3bcActive;if(t?.bodyWrap){for(let s of Array.from(t.bodyWrap.children))if(s.dataset.t3bcPrevDisplay!==void 0)s.style.display=s.dataset.t3bcPrevDisplay,delete s.dataset.t3bcPrevDisplay}let e=t?.header?.querySelector("[data-t3bc-orig-text]");if(e)e.textContent=e.dataset.t3bcOrigText,delete e.dataset.t3bcOrigText;let a=document.querySelector('[data-t3bc-settings-nav="true"]');if(a)a.removeAttribute("aria-current"),a.removeAttribute("data-active");if(this.nativeActive){let{item:s,dataActive:o}=this.nativeActive;if(s.setAttribute("aria-current","page"),o!==null)s.setAttribute("data-active",o);this.nativeActive=null}}openShell(){let t=new We({getConfig:this.getConfig,getWho:()=>this.who(),onTurnOn:()=>this.commit((i)=>{i.effects.enabled=!0})}),e=new Ge;e.stage=t;let a=g("div",{className:"t3bc-ns-toast",role:"status"}),s=g("div",{className:"t3bc-ns-scroll",role:"tabpanel",id:"t3bc-ns-tabpanel",tabindex:"-1"}),o=ce.map((i)=>g("button",{type:"button",role:"tab",id:`t3bc-ns-tab-${i.id}`,"aria-controls":"t3bc-ns-tabpanel",className:"t3bc-ns-tab",text:i.label,onClick:()=>this.openTab(i.id)})),n=g("div",{className:"t3bc-ns-tabs",role:"tablist","aria-label":"Busy Clawd settings"},o);n.addEventListener("keydown",(i)=>{let l=o.indexOf(document.activeElement),r={ArrowRight:l+1,ArrowLeft:l-1,Home:0,End:o.length-1}[i.key];if(l<0||r===void 0)return;i.preventDefault();let c=(r+o.length)%o.length;this.openTab(ce[c].id),o[c].focus()}),this.shell={stage:t,previews:e,toast:a,scroll:s,tabs:o,controls:null,leave:[],builtFor:null},this.panelEl.replaceChildren(n,g("div",{className:"t3bc-ns-pinned"},[t.node,a]),s),this.openTab(this.subtab),e.start()}closeShell(){if(!this.shell)return;for(let t of this.shell.leave)t();this.shell.previews.stop(),this.shell.stage.destroy(),this.shell=null,this.panelEl.replaceChildren()}openTab(t){this.subtab=t,this.shell.stage.who=null,this.buildTab(),this.shell.scroll.scrollTop=0}buildTab(){let{shell:t}=this;for(let s of t.leave)s();t.leave=[],ce.forEach((s,o)=>{let n=s.id===this.subtab;if(t.tabs[o].setAttribute("aria-selected",String(n)),t.tabs[o].tabIndex=n?0:-1,n)t.scroll.setAttribute("aria-labelledby",t.tabs[o].id),t.tabs[o].scrollIntoView({block:"nearest",inline:"nearest"})}),t.previews.reset(t.scroll),t.controls=new $e({getConfig:this.getConfig,commit:(s,o)=>this.commit(s,o)}),t.builtFor=this.contentKey();let e=this.getCatalog(),a=e?ce.find((s)=>s.id===this.subtab).build(this.page(e)):W([g("p",{className:"t3bc-ns-row-desc",text:`Waiting for the Busy Clawd bridge at ${this.bridgeUrl}. Start it with "t3-busy-clawd gui".`})]);t.scroll.replaceChildren(g("div",{className:"t3bc-ns-inner"},[a]))}contentKey(){return JSON.stringify([Boolean(this.getCatalog()),K()])}renderPanel(){let{shell:t}=this;if(!t||!this.active)return;if(t.builtFor===this.contentKey()){t.controls.sync(),t.previews.invalidate();return}let{scrollTop:e}=t.scroll,a=(o)=>o.getAttribute("aria-label")||o.textContent,s=t.scroll.contains(document.activeElement)?a(document.activeElement):null;if(this.buildTab(),t.scroll.scrollTop=e,s)[...t.scroll.querySelectorAll("button, input")].find((o)=>a(o)===s)?.focus({preventScroll:!0})}page(t){let{shell:e}=this;return{catalog:t,controls:e.controls,stage:e.stage,memory:this.memory,sound:this.sound,bridgeUrl:this.bridgeUrl,config:this.getConfig,state:this.getState,who:()=>e.stage.who||this.who(),leadAvatar:()=>Ya(this.getConfig(),e.stage.who||this.who()),canvas:(a,s,o)=>e.previews.add(g("canvas",{className:o,"aria-hidden":"true"}),a,s),onLeave:(a)=>e.leave.push(a),toast:(a)=>this.showToast(a),api:(a,s)=>this.api(a,s),confirmButton:(a,s,o)=>this.confirmButton(a,s,o)}}who(){let{driver:t,provider:e,model:a}=this.getState()||{};return t||e||a?{driver:t,provider:e,model:a}:Jo}commit(t,{immediate:e=!0}={}){let a=structuredClone(this.getConfig());t(a),this.setConfig(a),this.renderPanel(),clearTimeout(this.saveTimer),this.saveTimer=setTimeout(()=>this.api("/api/config",a),e?0:140)}async api(t,e){try{let a=await fetch(this.bridgeUrl+t,e&&{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(e)});return{ok:a.ok,data:await a.json()}}catch{return{ok:!1,data:null}}}showToast(t){let e=this.shell?.toast;if(!e)return;e.textContent=t,e.classList.add("is-show"),clearTimeout(this.toastTimer),this.toastTimer=setTimeout(()=>e.classList.remove("is-show"),2600)}confirmButton(t,e,a){let s=!1,o=j(t,()=>{if(s)return a();s=!0,o.textContent=`${t}?`,o.setAttribute("aria-label",`${e}? Press again to confirm`),o.classList.add("is-danger")},{"aria-label":e});return o.addEventListener("blur",()=>{s=!1,o.textContent=t,o.setAttribute("aria-label",e),o.classList.remove("is-danger")}),o}}var gs=`
.t3bc-backdrop {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  pointer-events: none;
  z-index: -1;
  mask-image: linear-gradient(transparent, #000 56px);
}
[data-t3bc-backdrop] {
  position: relative;
  isolation: isolate;
}
[data-t3bc-clear] {
  background-color: transparent !important;
}

/* The panel is dark on every theme: it is a window into space */
.t3bc-hyper-panel {
  position: relative;
  width: 100%;
  margin-bottom: 6px;
  border-radius: 12px;
  border: 1px solid rgba(168, 85, 247, 0.5);
  background: linear-gradient(90deg, #150830, #260c48, #130926);
  box-shadow: 0 0 18px rgba(139, 92, 246, 0.2);
  color: #f5f3ff;
  overflow: hidden;
  z-index: 25;
}
.t3bc-hyper-canvas {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  pointer-events: none;
}
.t3bc-hyper-head {
  position: relative;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  flex: 0 0 auto;
}
.t3bc-hyper-badge {
  font-size: 0.75rem;
  font-weight: 600;
  color: #f3e8ff;
  white-space: nowrap;
}
.t3bc-hyper-collapse {
  border: 1px solid rgba(192, 132, 252, 0.4);
  background: rgba(18, 8, 36, 0.65);
  color: #e9d5ff;
  border-radius: 6px;
  padding: 1px 7px;
  font-size: 0.75rem;
  cursor: pointer;
}
.t3bc-hyper-collapse:hover { background: rgba(88, 28, 135, 0.8); }
.t3bc-hyper-collapse:focus-visible { outline: 2px solid #d8b4fe; outline-offset: 1px; }

.t3bc-hyper-backdrop-rail {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 0 0 0 12px;
  min-height: 34px;
}
.t3bc-hyper-backdrop-rail[data-collapsed="0"] .t3bc-hyper-head {
  flex-direction: column;
  align-items: flex-start;
  gap: 3px;
}
.t3bc-hyper-chips {
  position: relative;
  display: flex;
  flex: 1 1 auto;
  min-width: 0;
  gap: 6px;
  padding: 15px 10px 7px 0;
  overflow-x: auto;
  scrollbar-width: none;
}
[data-collapsed="1"] .t3bc-hyper-chips { display: none; }
.t3bc-hyper-chip {
  display: grid;
  grid-template-columns: 26px minmax(0, auto);
  column-gap: 6px;
  align-content: center;
  flex: 0 1 auto;
  min-width: 118px;
  max-width: 190px;
  padding: 3px 7px 3px 4px;
  border-radius: 8px;
  line-height: 1.25;
  background: #1c0e38;
  border: 1px solid rgba(168, 85, 247, 0.45);
}
.t3bc-hyper-chip.is-lead { border-color: rgba(240, 171, 252, 0.7); }
.t3bc-hyper-chip.is-waiting { border-style: dashed; }
.t3bc-hyper-face {
  grid-row: 1 / span 2;
  align-self: end;
  width: 26px;
  height: 26px;
}
.t3bc-hyper-name,
.t3bc-hyper-doing {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-size: 0.75rem;
}
.t3bc-hyper-name { font-weight: 500; }
.t3bc-hyper-doing { color: #d8b4fe; }

.t3bc-hyper-stage { height: 148px; }
.t3bc-hyper-stage[data-collapsed="1"] { height: 32px; }
.t3bc-hyper-stage[data-collapsed="1"] .t3bc-hyper-canvas { display: none; }
.t3bc-hyper-stage .t3bc-hyper-head {
  display: flex;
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
`;var ws=`
/* Native Busy Clawd Settings Tab inside T3 Code */
/* T3's page actions ("Restore device defaults") reset T3 Code, not Clawd: keep only Close. */
[data-t3bc-active] > header > div:last-child > :not(:last-child) { display: none; }
.t3bc-ns-root {
  display: flex;
  flex-direction: column;
  flex: 1 1 auto;
  min-height: 0;
  min-width: 0;
  container-type: inline-size;
  color: var(--foreground);
  font-size: 0.875rem;
  line-height: 1.25rem;
}
.t3bc-ns-root [hidden] { display: none !important; }
.t3bc-ns-root button, .t3bc-ns-root select, .t3bc-ns-root input { font-family: inherit; }
.t3bc-ns-root :is(button, a, select, input):focus-visible { outline: 2px solid var(--ring); outline-offset: 1px; }
.t3bc-ns-tabs {
  display: flex;
  gap: 4px;
  padding: 8px 20px;
  overflow-x: auto;
  scroll-padding: 0 20px;
  scrollbar-width: none;
  flex: 0 0 auto;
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
  white-space: nowrap;
  cursor: pointer;
}
.t3bc-ns-tab:hover { color: var(--foreground); }
.t3bc-ns-tab[aria-selected="true"] {
  background: var(--accent);
  color: var(--foreground);
}
.t3bc-ns-pinned {
  position: relative;
  flex: 0 0 auto;
  border-block: 1px solid var(--border);
}
.t3bc-ns-toast {
  position: absolute;
  top: 10px;
  left: 50%;
  translate: -50% 0;
  z-index: 40;
  font-size: 0.75rem;
  padding: 4px 10px;
  border-radius: 999px;
  border: 1px solid var(--border);
  background: var(--popover);
  color: var(--popover-foreground, var(--foreground));
  pointer-events: none;
  opacity: 0;
  transition: opacity 180ms;
}
.t3bc-ns-toast.is-show { opacity: 1; }

/* The live stage: the page of a small chat, with its message box at the bottom */
.t3bc-ns-mock {
  position: relative;
  display: flex;
  flex-direction: column;
  justify-content: flex-end;
  overflow: hidden;
}
.t3bc-ns-mock-anchor { position: relative; }
.t3bc-ns-stage .t3bc-ns-mock {
  height: 152px;
  padding: 0 24px 10px;
}
.t3bc-ns-stage .t3bc-ns-mock-anchor {
  width: 100%;
  max-width: 848px;
  margin: 0 auto;
}
.t3bc-ns-stage.is-tall .t3bc-ns-mock { height: 208px; }
.t3bc-ns-stage.is-tall .t3bc-ns-mock:has(.t3bc-hyper-stage) { height: 280px; }
.t3bc-ns-composer {
  display: flex;
  align-items: center;
  gap: 4px;
  padding: 5px 6px;
  border: 1px solid var(--border);
  border-radius: 0.75rem;
  background: var(--card);
}
.t3bc-ns-composer .t3bc-ns-select {
  flex: 0 1 210px;
  min-width: 0;
  border-color: transparent;
  background: transparent;
  font-weight: 500;
}
.t3bc-ns-composer .t3bc-ns-value { min-width: 64px; text-align: center; white-space: nowrap; }
.t3bc-ns-grow { flex: 1 1 auto; }
.t3bc-ns-stage .t3bc-ticker[data-placement="floating-hud"] { bottom: 68px; }
.t3bc-ns-stage .t3bc-ticker[data-placement="below-bar"] { display: flex; width: max-content; }
.t3bc-ns-stage-off {
  position: absolute;
  inset: 0 0 52px;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 12px;
  color: var(--muted-foreground);
}
.t3bc-ns-icon-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 28px;
  height: 28px;
  flex: 0 0 28px;
  border: 0;
  border-radius: var(--control-radius, 0.5rem);
  background: transparent;
  color: var(--muted-foreground);
  cursor: pointer;
}
.t3bc-ns-icon-btn:hover { background: var(--accent); color: var(--foreground); }

.t3bc-ns-scroll {
  flex: 1 1 auto;
  min-height: 0;
  overflow-y: auto;
  outline: none;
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
.t3bc-ns-section-head { padding: 0 16px; }
.t3bc-ns-section-head p { max-width: 65ch; }
.t3bc-ns-section-title { font-size: 1rem; line-height: 1.75rem; font-weight: 600; }
.t3bc-ns-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 32px;
  cursor: pointer;
}
.t3bc-ns-row-text { flex: 1 1 240px; }
.t3bc-ns-row-text > * { display: block; }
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
.t3bc-ns-value {
  color: var(--muted-foreground);
  font-size: 0.75rem;
  font-variant-numeric: tabular-nums;
}
.t3bc-ns-range { display: flex; align-items: center; gap: 10px; }
.t3bc-ns-range .t3bc-ns-value { min-width: 36px; text-align: right; }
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
.t3bc-ns-seg-btn[aria-pressed="true"] {
  background: color-mix(in oklab, var(--primary) 16%, transparent);
  border-color: var(--ring);
  color: var(--foreground);
}
/* Pictures to pick from */
.t3bc-ns-block { display: flex; flex-direction: column; gap: 12px; }
.t3bc-ns-group { display: flex; flex-direction: column; align-items: flex-start; gap: 8px; }
.t3bc-ns-tiles-title { font-size: 0.75rem; line-height: 1rem; font-weight: 500; color: var(--muted-foreground); }
.t3bc-ns-tiles {
  display: grid;
  gap: 8px;
  width: 100%;
  grid-template-columns: repeat(auto-fill, minmax(var(--tile), 1fr));
}
.t3bc-ns-tiles.is-s { --tile: 102px; }
.t3bc-ns-tiles.is-m { --tile: 168px; }
.t3bc-ns-tiles.is-l { --tile: 220px; }
.t3bc-ns-tile {
  display: flex;
  flex-direction: column;
  gap: 1px;
  min-width: 0;
  padding: 6px 8px 8px;
  text-align: left;
  border: 1px solid color-mix(in oklab, var(--border) 60%, transparent);
  border-radius: var(--control-radius, 0.5rem);
  background: transparent;
  color: var(--foreground);
  font-size: 0.75rem;
  line-height: 1rem;
  cursor: pointer;
}
.t3bc-ns-tile:hover { background: var(--accent); }
.t3bc-ns-tile.is-plain { cursor: default; background: transparent; }
.t3bc-ns-tile:is([aria-pressed="true"], [aria-expanded="true"]) {
  background: color-mix(in oklab, var(--primary) 16%, transparent);
  border-color: var(--ring);
}
.t3bc-ns-tile-label { font-weight: 500; overflow-wrap: anywhere; }
.t3bc-ns-tile-desc { color: var(--muted-foreground); }
.t3bc-ns-tile canvas {
  display: block;
  width: 100%;
  margin-bottom: 6px;
}
.t3bc-ns-root canvas.is-portrait { height: 76px; }
.t3bc-ns-root canvas.is-scene { height: 105px; }
.t3bc-ns-root canvas.is-helpers { height: 60px; }
.t3bc-ns-root canvas.is-wide { height: 92px; border-radius: 4px; }
.t3bc-ns-card-tile { display: flex; flex-direction: column; align-items: flex-start; gap: 6px; min-width: 0; }
.t3bc-ns-card-tile > .t3bc-ns-tile { width: 100%; flex: 1; }
.t3bc-ns-row-picture { flex: 0 0 110px; width: 110px; height: 76px; }
.t3bc-ns-row:has(.t3bc-ns-row-picture) { gap: 16px; }
.t3bc-ns-row:has(input:not(:checked)) .t3bc-ns-row-picture { opacity: 0.35; }

.t3bc-ns-provider { display: flex; flex-direction: column; gap: 12px; }
.t3bc-ns-provider-line { display: grid; grid-template-columns: 112px 1fr; gap: 24px; align-items: start; }
.t3bc-ns-provider-name { padding: 6px 8px; }
.t3bc-ns-panel {
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding: 12px;
  border-radius: 0.625rem;
  background: color-mix(in oklab, var(--foreground) 4%, transparent);
}
.t3bc-ns-panel-head { display: flex; align-items: center; justify-content: space-between; min-height: 28px; }
.t3bc-ns-toolbar { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 8px; }
.t3bc-ns-toolbar .t3bc-ns-input { flex: 0 1 240px; }

/* A small chat with real helpers, for the overflow choices */
.t3bc-ns-tile .t3bc-ns-mock { height: 104px; margin-bottom: 6px; }
.t3bc-ns-tile .t3bc-ns-mock canvas { margin: 0; width: auto; }
.t3bc-ns-tile .t3bc-ns-mock .t3bc-live-stage { zoom: 0.6; }
.t3bc-ns-mock-edge { height: 10px; border: 1px solid var(--border); border-bottom: 0; border-radius: 8px 8px 0 0; background: var(--card); }
.t3bc-ns-tile .t3bc-ns-mock canvas.t3bc-ns-cover { position: absolute; inset: 0; width: 100%; height: 100%; }

.t3bc-ns-swatch { display: flex; height: 64px; margin-bottom: 6px; border-radius: 4px; overflow: hidden; box-shadow: inset 0 0 0 1px var(--border); }
.t3bc-ns-swatch i { flex: 1; display: flex; flex-direction: column; justify-content: center; gap: 6px; padding: 0 12px; background: linear-gradient(var(--card), var(--card)) center / 100% 40px no-repeat var(--page); }
.t3bc-ns-swatch b { height: 4px; border-radius: 2px; background: var(--text); }
.t3bc-ns-swatch b + b { width: 45%; height: 8px; background: var(--accent); }

.t3bc-ns-diagram { position: relative; display: block; height: 78px; margin-bottom: 6px; border-radius: 4px; background: color-mix(in oklab, var(--foreground) 5%, transparent); }
.t3bc-ns-diagram i { position: absolute; border-radius: 3px; }
.t3bc-ns-diagram .is-line { left: 12px; right: 40%; top: 10px; height: 4px; background: color-mix(in oklab, var(--foreground) 14%, transparent); }
.t3bc-ns-diagram .is-line.is-short { top: 19px; right: 58%; }
.t3bc-ns-diagram .is-box { left: 12px; right: 12px; bottom: 16px; height: 20px; border: 1px solid color-mix(in oklab, var(--foreground) 28%, transparent); border-radius: 5px; }
.t3bc-ns-diagram .is-pill { left: 18px; width: 40px; height: 8px; border-radius: 4px; background: var(--primary); bottom: 39px; }
.t3bc-ns-diagram[data-placement="below-bar"] .is-pill { bottom: 4px; }
.t3bc-ns-diagram[data-placement="floating-hud"] .is-pill { left: 12px; bottom: 46px; box-shadow: 0 2px 5px color-mix(in oklab, var(--foreground) 30%, transparent); }
.t3bc-ns-diagram[data-placement="hidden"] .is-pill { display: none; }

.t3bc-ns-input-row { display: flex; gap: 8px; }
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
.t3bc-ns-input::placeholder { color: var(--muted-foreground); }
.t3bc-ns-select :is(option, optgroup) { background: var(--popover); color: var(--foreground); }
.t3bc-ns-pills { display: flex; flex-wrap: wrap; gap: 6px; }
.t3bc-ns-pill {
  display: inline-flex;
  align-items: center;
  gap: 2px;
  padding-left: 10px;
  border-radius: 999px;
  font-size: 0.75rem;
  background: var(--secondary);
  border: 1px solid var(--border);
}
.t3bc-ns-pill button { border: 0; background: transparent; color: var(--muted-foreground); width: 24px; height: 24px; border-radius: 999px; font-size: 0.875rem; cursor: pointer; }
.t3bc-ns-pill button:hover { color: var(--foreground); }
.t3bc-ns-btn-row { display: flex; gap: 8px; flex-wrap: wrap; }
.t3bc-ns-btn {
  border: 1px solid var(--input);
  border-radius: var(--control-radius, 0.5rem);
  background: var(--secondary);
  color: var(--foreground);
  height: 28px;
  flex: 0 0 auto;
  padding: 0 10px;
  font-size: 0.875rem;
  font-weight: 500;
  cursor: pointer;
}
.t3bc-ns-btn:hover:not(:disabled) { background: var(--accent); }
.t3bc-ns-btn:disabled { opacity: 0.5; cursor: default; }
.t3bc-ns-btn.is-primary, .t3bc-ns-btn.is-primary:hover { background: var(--primary); border-color: var(--primary); color: var(--primary-foreground); }
.t3bc-ns-btn.is-danger { color: var(--destructive-foreground, var(--destructive)); border-color: var(--destructive); }
.t3bc-ns-card-tile > .t3bc-ns-btn { height: 24px; padding: 0 8px; font-size: 0.75rem; }
.t3bc-ns-link { border: 0; padding: 0; background: none; color: var(--foreground); font-size: 0.75rem; text-decoration: underline; text-underline-offset: 3px; cursor: pointer; }

.t3bc-ns-drop { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 12px; }
.t3bc-ns-drop.is-over { background: color-mix(in oklab, var(--primary) 16%, transparent); }
.t3bc-ns-problems { color: var(--destructive-foreground, var(--destructive)); font-size: 0.75rem; white-space: pre-line; }
.t3bc-ns-root code { font-family: var(--font-mono); overflow-wrap: anywhere; }
.t3bc-ns-paths { display: grid; grid-template-columns: max-content 1fr; gap: 4px 16px; font-size: 0.75rem; }
.t3bc-ns-paths dt { color: var(--muted-foreground); }

@container (max-width: 640px) {
  .t3bc-ns-provider-line { grid-template-columns: 100px 1fr; gap: 12px; }
  .t3bc-ns-tiles.is-l { --tile: 200px; }
  .t3bc-ns-tiles:has(.t3bc-ns-cover) { --tile: 100%; }
  /* Too narrow for the ticker and the helpers side by side. */
  .t3bc-ns-stage .t3bc-ticker[data-placement="top-left"] { bottom: calc(100% + 64px); }
  .t3bc-ns-stage.is-tall .t3bc-ns-mock:has(.t3bc-hyper-stage) { height: 306px; }
}
@media (max-height: 640px) {
  .t3bc-ns-stage .t3bc-ns-mock { height: 120px; padding-bottom: 6px; }
}
`;var vs=`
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

.t3bc-mini-names {
  position: absolute;
  inset: 0;
  pointer-events: none;
}
.t3bc-mini-names > span {
  position: absolute;
  box-sizing: border-box;
  padding: 0 3px;
  border-radius: 4px;
  font-size: 10px;
  line-height: 14px;
  text-align: center;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  color: var(--foreground, #f4f4f6);
  background: color-mix(in srgb, var(--card, #111114) 88%, transparent);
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
.t3bc-hc-head strong {
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.t3bc-hc-tag {
  flex: none;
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
.t3bc-hc-name {
  flex: 0 1 auto;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
}
.t3bc-hc-does {
  flex: 1 1 40%;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  text-align: right;
  color: var(--muted-foreground, #8c8c99);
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
  max-width: min(460px, calc(100% - 48px));
  overflow: hidden;
  text-overflow: ellipsis;
  user-select: none;
  transition: color 180ms, border-color 180ms, background-color 180ms, opacity 180ms;
}
.t3bc-ticker > * { flex: 0 0 auto; }
.t3bc-ticker > .t3bc-ticker-quip { flex: 0 3 auto; min-width: 0; }
.t3bc-ticker > .t3bc-ticker-action { flex: 0 1 auto; min-width: 0; overflow: hidden; text-overflow: ellipsis; opacity: 0.88; }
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
  bottom: calc(100% + 6px + var(--t3bc-lift, 0px));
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
`;function Zo(t,e){let a=!1,s=null,o=0;if(t){if(t.querySelector('[data-pending-user-input-options], [data-thread-now-line="true"] svg.lucide-user-exclamation'))a=!0,s="shielded";else if(t.querySelector("[data-streaming]"))a=!0,s="reply";else if(t.querySelector('[data-timeline-row-kind="working"], [data-timeline-row-kind="thinking"], [data-timeline-row-kind="work-live"], [data-thread-now-line="true"] svg.lucide-circle-dashed')||e?.querySelector('button[aria-label="Stop generation"], button[aria-label="Stopping"]'))a=!0,s="think";let l=t.querySelectorAll('[data-v2-item-type="subagent"]:is([aria-description="Running"],[aria-description="Waiting"],[aria-description="Queued"])').length,r=document.querySelectorAll('[data-testid="thread-subagents-panel"] .bg-info').length,c=Boolean(t.querySelector('[data-thread-now-line="true"] svg.lucide-circle-dashed'));o=Math.max(l,r,c?1:0)}let i=(getComputedStyle(document.documentElement).getPropertyValue("--t3bc-theme-tag")||"").replace(/["'\s]/g,"")==="matrix";return{workingDom:a,sceneDom:s,domSubagentCount:o,isMatrixCss:i}}function tn(){if(typeof window>"u")return;if(typeof window.__T3BC_DESTROY__==="function")try{window.__T3BC_DESTROY__()}catch{}if(window.__T3BC_PLUGIN_V1__)return;window.__T3BC_PLUGIN_V1__=!0;let t=!1,e=null,a=null,s=null,o=(window.__T3BC_BRIDGE_URL__||"http://127.0.0.1:4193").replace(/\/+$/,"");if(!document.getElementById("t3bc-plugin-style")){let E=document.createElement("style");E.id="t3bc-plugin-style",E.textContent=vs+gs+ws,document.head.appendChild(E)}let n={themeId:"t3-busy-clawd",base:"t3-code",fx:"none",him:{},minis:[{},{},{},{},{}],idle:"default",computer:0,size:100,position:"right",showMinis:!0,maxMinis:4,overflowMode:"swarm",avatars:{lead:"auto",providers:{},models:{}},subagents:{avatarMode:"auto",avatar:"clawd",outfitMode:"squad",size:100,actOut:!0,showNames:!1,showStatus:!0},ticker:{enabled:!0,placement:"top-left",showTokens:!0,showElapsed:!0,rotateSec:4.5,excludeDefaults:!1,customQuips:[]},hyperspace:{style:"backdrop-rail",trigger:"ultracode-workflow",opacity:0.72,warpSpeed:1,showInteractions:!0,previewMode:!1},effects:{enabled:!0,paperPlanes:!0,idleLife:!0,interactive:!0,celebrations:!0,intensityScaling:!0,matrixRain:"auto",matrixRainOpacity:0.24,sound:!1,soundVolume:0.25}},i=null,l={working:!1,scene:"idle",action:"idle",actionDetail:null,actionId:null,events:[],driver:null,provider:null,model:null,toolLabel:"Standing by",startedAt:null,activeSubagentCount:0,totalActiveSubagents:0,activeSubagents:[],tokens:{},workflows:[],interactions:[],ultracode:!1,activityIntensity:0,activeThemeId:null},r=l,c=ye(location),d={...r,hyperspaceActive:!1,isMatrixTheme:!1},p=new ke,u=new Ot,h=new Ht,b=null,m=new _t({sound:p,onOpenSettings:()=>b?.openNativeTab(),onToggleHyperspacePreview:()=>{n={...n,hyperspace:{...n.hyperspace,previewMode:!n.hyperspace?.previewMode}},fetch(`${o}/api/config`,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(n)}).catch(()=>{})}});b=new Ye({bridgeUrl:o,getConfig:()=>n,setConfig:(E)=>{n=E,v()},getCatalog:()=>i,getState:()=>d,sound:p});function v(){if(n?.effects?.enabled===!1)delete document.documentElement.dataset.t3bcPlugin;else document.documentElement.dataset.t3bcPlugin="1"}v(),fetch(`${o}/api/state`).then((E)=>E.ok?E.json():null).then((E)=>{if(E?.config){if(n=E.config,v(),b.active)b.renderPanel()}}).catch(()=>{}),fetch(`${o}/api/catalog`).then((E)=>E.ok?E.json():null).then((E)=>{if(E){if(i=E,b.active)b.renderPanel()}}).catch(()=>{});function f(){fetch(`${o}/api/sprites`).then((E)=>E.ok?E.json():null).then(async(E)=>{if(!E)return;if(await ha(E.sprites),b.active)b.renderPanel()}).catch(()=>{})}f();let w=null;function y(){try{w=new EventSource(`${o}/api/events`),w.addEventListener("config",(E)=>{try{let T=JSON.parse(E.data);if(T&&typeof T==="object"){if(n=T,v(),b.active)b.renderPanel()}}catch{}}),w.addEventListener("sprites",f),w.onerror=()=>{try{w.close()}catch{}if(!t)s=setTimeout(y,4000)}}catch{}}y();let x=!1;async function k(){if(t||document.hidden||x)return;x=!0;let E=c;try{let T=await fetch(`${o}/api/telemetry?threadId=${encodeURIComponent(E??"")}`);if(T.ok){let I=await T.json();if(E===c)r=I}}catch{}if(x=!1,E!==c)k()}k(),a=setInterval(k,750);let S=new MutationObserver(()=>{if(!t)b.scanAndMount()});S.observe(document.body,{childList:!0,subtree:!0});let A=window.matchMedia("(prefers-reduced-motion: reduce)"),R=!1;function D(E){if(t)return;if(!document.hidden){let T=ye(location);if(T!==c)c=T,r={...l,activeThemeId:r.activeThemeId},k();let I=document.querySelector("[data-chat-canvas]")||document.querySelector("[data-side-chat-pane]"),B=I?.querySelector('[data-chat-composer-form="true"]')||document.querySelector('[data-chat-composer-form="true"]'),O=B?.closest('[data-slot="composer-host"] > div')||B?.parentElement||null,G=Zo(I,B),M=Math.max(Number(r.activeSubagentCount)||0,G.domSubagentCount),F=Boolean(r.working||G.workingDom),ut=G.sceneDom==="shielded"?"shielded":r.working?r.scene:G.sceneDom||r.scene||"idle",tt={shielded:"approval",reply:"reply",think:"think"}[G.sceneDom],Et=G.sceneDom==="shielded"&&P[r.action]?.scene!=="shielded"?"approval":r.working?r.action:tt||r.action||"idle",St=ua(n?.hyperspace||{},{...r,working:F,activeSubagentCount:M});if(St&&!R)p.play("hyperspace",n);R=St;let de=Boolean(G.isMatrixCss||r.activeThemeId==="matrix");d={...r,threadId:c,working:F,scene:ut,action:Et,activeSubagentCount:M,ultracode:r.ultracode||Boolean(n?.hyperspace?.previewMode),hyperspaceActive:St,isMatrixTheme:de,celebrating:E<m.celebrateUntil};let Ft=Boolean(A.matches);if(n?.effects?.enabled===!1)m.unmount(),u.unmount(),h.destroy();else m.update({composerAnchor:O,config:n,state:d,nowMs:E,reducedMotion:Ft}),u.update({pane:I,composerAnchor:O,composerForm:B,config:n,state:d,nowMs:E,stageEl:m.wrapEl}),h.update({pane:I,composerAnchor:O,config:n,state:d,nowMs:E,reducedMotion:Ft});b.scanAndMount()}if(!t)e=requestAnimationFrame(D)}e=requestAnimationFrame(D),window.__T3BC_DESTROY__=()=>{if(t=!0,e)cancelAnimationFrame(e);if(a)clearInterval(a);if(s)clearTimeout(s);try{w?.close()}catch{}try{S.disconnect()}catch{}try{m.unmount()}catch{}try{u.unmount()}catch{}try{h.destroy()}catch{}try{b.deactivateTab()}catch{}for(let E of document.querySelectorAll('[data-t3bc-settings-nav-item="true"], #t3bc-native-settings-panel'))E.remove();document.getElementById("t3bc-plugin-style")?.remove(),delete document.documentElement.dataset.t3bcPlugin,delete window.__T3BC_PLUGIN_V1__,delete window.__T3BC_DESTROY__},window.__T3BC_RUNTIME__={getConfig:()=>n,getState:()=>d,openSettings:()=>b.openNativeTab(),pet:()=>m.hitEl?.click(),destroy:()=>window.__T3BC_DESTROY__?.()}}tn();})();
