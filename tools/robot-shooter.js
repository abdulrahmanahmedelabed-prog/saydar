// Env: ERR=0 perfect shooter, SCOPE=<sight>, RECM=1 measured recoil, BRAKE=bolt:side,mag:radial, JSONL=<file>
// Usage: node tools/robot-shooter.js bolt,mag beg|mid|pro [lesson-id,...]   (needs Playwright; opens game.html next to this folder)
// Skilled robot shooter: plays every academy lesson with small human errors and reports stars per lesson.
const {chromium,devices}=require('playwright');
const ERR=+(process.env.ERR??1);// ERR=0: perfect shooter (physics check)
// a steadier hand on beginner, a shakier one on professional (same factor as the game's sway)
const HS={beg:.6,mid:1,pro:1.3}[process.argv[3]||'mid']||1;
const WEAP=process.argv[2].split(','),DIFF=process.argv[3]||'mid',ONLY=process.argv[4]||'';
const gauss=()=>ERR*_g();const _g=()=>{let u=0,v=0;while(!u)u=Math.random();while(!v)v=Math.random();return Math.sqrt(-2*Math.log(u))*Math.cos(2*Math.PI*v)};
(async()=>{const b=await chromium.launch();
await Promise.all(WEAP.map(async w=>{const ctx=await b.newContext({...devices['Pixel 7 landscape']});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message.slice(0,160)));
 await p.goto('file://'+require('path').resolve(__dirname,'../game.html'));
 await p.evaluate(([w,DIFF,process_scope,recM,brake])=>{const pr={};for(let t=0;t<3;t++)for(let i=0;i<20;i++)pr[`${w}-${t}-${i}`]={s:0,xp:0};for(let t=0;t<2;t++)for(let i=0;i<20;i++)pr[`${w}-${t}-${i}`]={s:1,xp:1};localStorage.setItem('zinad.acad',JSON.stringify(pr));
  localStorage.setItem('zinad.set',JSON.stringify({onb:1,scopeAsk:false,autoStart:false,autoNext:false,demo:false,rig:'hand',voice:false,diff:DIFF,cam:false,mount:w==='lever_s',w,scope:process_scope?{[w]:process_scope}:undefined,recM,brk:brake?{[w]:brake}:undefined}))},[w,DIFF,process.env.SCOPE||'',!!process.env.RECM,(process.env.BRAKE||'').split(',').map(x=>x.split(':')).filter(x=>x[0]===w).map(x=>x[1])[0]||'']);
 await p.reload();await p.waitForTimeout(600);
 const ids=await p.evaluate(w=>window.__zinad.TRACKS[w].flat().map(L=>L.id+'|'+L.t+'|'+L.n+'|'+L.m+'|'+L.st.join('/')),w);const out=[];
 for(const row of ids){const [id,t,n,m,st]=row.split('|');if(ONLY&&!ONLY.split(',').includes(id))continue;
  await p.evaluate(id=>{const z=window.__zinad;const pr=JSON.parse(localStorage.getItem('zinad.acad'));pr[id]={s:0,xp:0};localStorage.setItem('zinad.acad',JSON.stringify(pr));z.startLesson(z.TRACKS[id.split('-').slice(0,-2).join('-')].flat().find(L=>L.id===id))},id);
  await p.waitForTimeout(900);await p.evaluate(()=>{window.__off=[];const b=document.querySelector('#brOk');if(document.querySelector('#brief').style.display!=='none')b.click()});
  const T0=Date.now();let k=0;
  while(Date.now()-T0<120000){const s=await p.evaluate(()=>{const z=window.__zinad;return{shots:z.shots,done:z.lessonDone,ammo:z.ammo,rel:z.reloading>0,kc:!!z.killcam}});
   if(s.done||s.shots>=+n)break;if(s.kc){await p.waitForTimeout(200);continue}
   if(s.ammo<=0){if(!s.rel)await p.keyboard.press('r');await p.waitForTimeout(400);continue}
   const shotgun=w==='semi'||w==='ou';
   // rifles wait for the recoil to settle; a shotgunner swings onto the second clay at once (aimExact already allows for the kick)
   const kk=await p.evaluate(()=>Math.abs(window.__zinad.kick));if(!shotgun&&kk>.00003){await p.waitForTimeout(120);continue}
   const res=await p.evaluate(async([k,e,shotgun])=>{const z=window.__zinad,fr=()=>new Promise(r=>requestAnimationFrame(r));
     const pick=()=>{const tg=z.ani.filter(a=>shotgun?(a.o.s==='c'&&a.st==='fly'&&!a.gone&&Math.hypot(a.x-z.cam.x,a.z-z.cam.z)>8&&Math.hypot(a.x-z.cam.x,a.z-z.cam.z)<z.WP.maxR*.75):((a.paper||a.o.s==='t'||a.dummy)&&a.st!=='dead'));if(!tg.length)return null;tg.sort((a,b)=>Math.hypot(a.x,a.z)-Math.hypot(b.x,b.z));return tg[k%tg.length]};
     let a=pick();if(!a)return 0;const aim=()=>{const s=z.solveAim(z.leadPoint(a));z.cam.yaw=s.yaw+e[0];z.cam.pitch=s.pitch+e[1];z.eye={x:e[2],y:e[3]};z.holding=true};
     aim();for(let i=0;i<(shotgun?4:20);i++){await fr();aim()}
     const b0=z.shots;aim();{const s=z.solveAim(z.leadPoint(a));z.aimExact(s.yaw+e[0],s.pitch+e[1])}const m0=a.marks?a.marks.length:0,mk0=a.marks&&a.marks[m0-1];document.querySelector('#fire').dispatchEvent(new PointerEvent('pointerdown',{bubbles:true}));z.holding=false;const mk=a.marks&&a.marks[a.marks.length-1];if(mk&&mk!==mk0)window.__off=(window.__off||[]).concat(Math.hypot(mk.x,mk.y)*100);else if(z.shots>b0&&a.marks)window.__off=(window.__off||[]).concat(-1);return z.shots>b0?2:1},[k,shotgun?[gauss()*.003*HS,gauss()*.003*HS,0,0]:[gauss()*.00025*HS,gauss()*.00025*HS,gauss()*.06,gauss()*.06],shotgun]);
   if(!res){await p.waitForTimeout(150);continue}if(res===2)k++;
   await p.waitForTimeout(Math.max(300,(await p.evaluate(()=>window.__zinad.WP.cyc||.3))*1000))}
  await p.waitForTimeout(2600);
  const r=await p.evaluate(id=>({s:(JSON.parse(localStorage.getItem('zinad.acad'))[id]||{}).s||0,toast:document.querySelector('#toast').innerText.replace(/\n/g,' | ').slice(0,110)}),id);
  const off=await p.evaluate(()=>window.__off||[]);const offs=off.length?' ⌖'+off.map(x=>x<0?'✗':x.toFixed(1)).join(','):'';
  const v=+((r.toast.match(/(?:★|☆)+[^|]*\| *([\d.]+)/)||[])[1]);if(process.env.JSONL)require('fs').appendFileSync(process.env.JSONL,JSON.stringify({id,v,s:r.s,st,off})+'\n');
  out.push(`${id.padEnd(12)} ${'★'.repeat(r.s)}${'☆'.repeat(3-r.s)} ${t} [${m} ${st} n${n}] → ${r.toast}${offs}`);
  await p.evaluate(()=>{if(document.querySelector('#menu').style.display!=='none')return;document.querySelector('#bMenu').dispatchEvent(new PointerEvent('pointerdown',{bubbles:true}))});await p.waitForTimeout(300)}
 console.log(`\n===== ${w} (${DIFF}) sight=${await p.evaluate(()=>window.__zinad.rt())} brake=${await p.evaluate(()=>window.__zinad.bk())}\n`+out.join('\n')+(errs.length?'\nERR '+errs.join(' ; '):''));await ctx.close()}));
await b.close()})();
