/* общая база: пейзаж, быстрая запись, задачи, деньги, свои разделы */
const set=()=>S.settings.main||{};
const AREAS=()=>(set().areas||"Ак орда, Көк орда, Школа, Личное").split(",").map(x=>x.trim()).filter(Boolean);
const tg=n=>Math.round(n).toLocaleString("ru")+" ₸",plus=(k,n)=>{const[y,m,d]=k.split("-");return key(new Date(+y,m-1,+d+n))};
const isDay=k=>/^\d{4}-\d\d-\d\d$/.test(k||"");
const when=k=>k==today?"Сегодня":k==plus(today,1)?"Завтра":k==plus(today,-1)?"Вчера":nice(k);

/* окно ввода: поля [имя, подпись, тип, варианты] */
function ask(title,fields,val={},del){return new Promise(res=>{const d=$("dlg");let out=null;
 d.innerHTML=`<form method="dialog"><h2>${esc(title)}</h2>${fields.map(([n,l,t,o])=>{const v=val[n]??"";const c=t=="multi"?`<span class="multi">${o.map(([k,x])=>`<span><input type="checkbox" id="mu-${k}" name="${n}" value="${k}"${(v||[]).includes(k)?" checked":""}><span class="chip">${esc(x)}</span></span>`).join("")}</span>`:t=="select"?`<select name="${n}">${[...new Set([...o.map(x=>Array.isArray(x)?x[0]:x),...(v&&!o.some(x=>(Array.isArray(x)?x[0]:x)==v)?[v]:[])])].map(k=>{const x=o.find(x=>Array.isArray(x)&&x[0]==k);return `<option value="${esc(k)}"${k==v?" selected":""}>${esc(x?x[1]:k)}</option>`}).join("")}</select>`:t=="area"?`<textarea name="${n}" rows="7">${esc(v)}</textarea>`:`<input name="${n}" type="${t=="sum"?"text":t}"${t=="sum"?' inputmode="decimal"':""} value="${esc(v)}"${o=="req"?" required":""}>`;return t=="multi"?`<div class="lab">${esc(l)}${c}</div>`:`<label>${esc(l)}${c}</label>`}).join("")}<div class="row"><button class="go" value="ok">Сохранить</button><button type="button" data-c="1">Отмена</button>${del?'<button type="button" class="x" data-d="1">Удалить</button>':""}</div></form>`;
 d.onclick=e=>{if(e.target.dataset.c||e.target==d)d.close();if(e.target.dataset.d){out="del";d.close()}};
 d.firstChild.onsubmit=e=>{e.preventDefault();const fd=new FormData(e.target);out=Object.fromEntries(fd);fields.forEach(f=>{if(f[2]=="multi")out[f[0]]=fd.getAll(f[0])});d.close()};
 d.onclose=()=>res(out);d.showModal()})}
const num=s=>{const n=parseFloat(String(s).replace(/[\s\u00a0₸]/g,"").replace(",","."));return isFinite(n)&&n>0?Math.min(n,1e10):0};

/* ---------- пейзаж по высоте солнца в Бурабае ---------- */
const mix=(a,b,t)=>"#"+[1,3,5].map(i=>Math.round(parseInt(a.slice(i,i+2),16)*(1-t)+parseInt(b.slice(i,i+2),16)*t).toString(16).padStart(2,"0")).join("");
function sun(d){const n=(d-new Date(d.getFullYear(),0,0))/864e5,dec=-.409*Math.cos(6.283*(n+10)/365),H=(d.getHours()+d.getMinutes()/60-12.3)*.2618,la=.925;return{alt:Math.asin(Math.sin(la)*Math.sin(dec)+Math.cos(la)*Math.cos(dec)*Math.cos(H))*57.3,H}}
const PAL=[[-14,"#061229","#1f3f66","#1d3552","#0a1b28","#16324f"],[-5,"#1b2d60","#c9697d","#4b4a74","#14253a","#6d4c72"],[2,"#33659f","#ffb984","#77809f","#1d3a45","#c9947f"],[11,"#1c6fae","#c5e6f4","#7fa5bf","#1f5150","#5fa6c4"]];
const rnd=i=>{const x=Math.sin(i*127.1)*43758.5;return x-Math.floor(x)};
const pine=(x,y,h,f,sn)=>{const w=h*.36,t=(a,b)=>`M${x} ${y-h*a}L${x-w*b} ${y-h*(a-.42)}Q${x} ${y-h*(a-.36)} ${x+w*b} ${y-h*(a-.42)}Z`;return `<path d="${t(1,.55)+t(.8,.8)+t(.56,1)}M${x-h*.03} ${y}V${y-h*.2}h${h*.06}V${y}Z" fill="${f}"/>`+(sn?`<path d="M${x} ${y-h}L${x-w*.3} ${y-h*.77}Q${x-w*.05} ${y-h*.8} ${x+w*.1} ${y-h*.84}Z" fill="#fff" opacity="${sn}"/>`:"")};
function land(){const d=new Date(),{alt,H}=sun(d);let i=0;while(i<2&&alt>PAL[i+1][0])i++;const A=PAL[i],B=PAL[i+1],t=Math.max(0,Math.min(1,(alt-A[0])/(B[0]-A[0]))),c=k=>mix(A[k],B[k],t);
 const m=d.getMonth(),win=m==11||m<3,night=Math.max(0,Math.min(1,(-alt-2)/8)),day=1-night,sn=win?.35+.55*day:0,near=c(4),far=c(3),lit=S.days[today]?.hours||[];
 const rock=mix(mix("#b39a8c",far,.35),"#0b1b2a",night*.72),shade=mix(rock,"#101c30",.38),light=mix(rock,c(2),.45);
 const up=alt>-3,p=up?Math.max(0,alt)/60:.55,sx=770+90*Math.max(-1,Math.min(1,H/2)),sy=up?330-260*Math.min(1,p*1.7+.08):110;
 const hill=`M0 352C90 318 170 330 250 300S400 322 500 292S700 312 820 280S1060 318 1200 290V420H0Z`,cliff="M508 412C514 366 540 350 548 306C552 280 570 274 576 240C580 212 602 204 610 180C618 156 652 152 664 174C674 192 692 196 698 226C704 252 732 262 738 298C744 330 780 346 798 412Z";
 const m1=`<path d="${hill}" fill="${far}"/>${win?`<path d="M0 352C90 318 170 330 250 300S400 322 500 292S700 312 820 280S1060 318 1200 290V304C1060 332 940 300 820 296S640 326 500 308S360 338 250 318S90 338 0 368Z" fill="#fff" opacity="${sn*.7}"/>`:""}
 <path d="${cliff}" fill="${rock}"/><g clip-path="url(#cl)"><path d="M650 150C644 210 672 240 662 290S690 350 676 420H820V150Z" fill="${shade}"/><path d="M604 190C590 230 584 260 574 300S540 360 534 412H508V300L590 180Z" fill="${light}" opacity=".75"/><path d="M572 246Q630 262 700 232M548 306Q640 326 738 300M526 358Q650 380 776 352M620 178Q640 192 668 180M622 252L614 312M684 308L694 362M592 316L584 366" fill="none" stroke="${mix(shade,"#081426",.35)}" stroke-width="3" stroke-linecap="round" opacity=".7"/>${win?`<path d="M604 196C612 150 660 146 672 190Q640 176 604 196ZM574 250Q586 232 604 236Q592 246 574 250ZM700 238Q716 252 734 292Q712 276 698 262Z" fill="#fff" opacity="${sn}"/>`:""}</g>`;
 let trees="";for(let k=0;k<48;k++){const x=k*26-10+rnd(k)*14,mid=x>520&&x<790;trees+=pine(x,414+rnd(k+9)*6,(mid?34:58)+rnd(k+40)*36,mix(near,far,.18+rnd(k+3)*.22),sn*.7)}
 let fg="";for(const[x,h]of[[40,330],[130,250],[-20,280],[215,170],[1130,350],[1040,240],[1200,300],[965,150]])fg+=pine(x,612,h,mix(near,"#04101a",.4),sn*.8);
 const lamps=lit.map((h,k)=>{const x=430+rnd(h+5)*390,y=452+rnd(h+71)*105,s=.7+(y-440)/150;return `<g><circle cx="${x}" cy="${y}" r="${30*s}" fill="url(#lg)"/><ellipse cx="${x}" cy="${y+13*s}" rx="${9*s}" ry="${3*s}" fill="#ffb347" opacity=".45"/><path d="M${x-7*s} ${y+6*s}L${x-9*s} ${y-7*s}Q${x} ${y-16*s} ${x+9*s} ${y-7*s}L${x+7*s} ${y+6*s}Z" fill="#ffce6b" stroke="#c9512e" stroke-width="1.500"/></g>`}).join("");
 $("land").innerHTML=`<defs><linearGradient id="sk" x2="0" y2="1"><stop stop-color="${c(1)}"/><stop offset=".72" stop-color="${c(2)}"/></linearGradient><linearGradient id="wt" x2="0" y2="1"><stop stop-color="${mix(c(5),c(2),.4)}"/><stop offset="1" stop-color="${mix(c(5),"#06182a",.45)}"/></linearGradient><radialGradient id="lg"><stop stop-color="#ffd27a" stop-opacity=".85"/><stop offset="1" stop-color="#ffb347" stop-opacity="0"/></radialGradient><radialGradient id="sg"><stop stop-color="${up?"#fff3c9":"#dfeaff"}" stop-opacity=".6"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient><clipPath id="cl"><path d="${cliff}"/></clipPath></defs>
 <rect width="1200" height="600" fill="url(#sk)"/>
 <g opacity="${night}">${Array.from({length:44},(_,k)=>`<circle cx="${rnd(k+200)*1200}" cy="${rnd(k+300)*270}" r="${.7+rnd(k+400)*1.500}" fill="#fff" opacity="${.4+rnd(k)*.6}"/>`).join("")}</g>
 <circle cx="${sx}" cy="${sy}" r="110" fill="url(#sg)"/>${up?`<circle cx="${sx}" cy="${sy}" r="34" fill="#ffe9ad"/>`:`<path d="M${sx+8} ${sy-30}A30 30 0 1 0 ${sx+28} ${sy+12}A25 25 0 1 1 ${sx+8} ${sy-30}Z" fill="#f3f1e2"/>`}
 <g fill="#fff" opacity="${.12+.55*day}"><path d="M880 130c6-22 38-26 50-8 18-10 40 2 38 20h-96c-6-4-2-12 8-12zM300 210c5-17 29-20 38-6 14-8 31 1 29 15h-74c-5-3-1-9 7-9z"/></g>
 ${m1}${trees}
 <rect y="414" width="1200" height="186" fill="url(#wt)"/>
 <g transform="translate(0 828) scale(1 -1)" opacity=".28">${m1.replace(/url\(#cl\)/g,"url(#cl)")}</g>
 <g stroke="#fff" stroke-width="2" stroke-linecap="round" opacity="${.12+.25*day}"><path d="M320 446h120M700 462h170M240 492h90M560 516h140M860 540h110M400 566h160"/></g>
 <path d="M404 452C408 430 420 428 424 412C428 396 446 392 454 406C460 416 474 418 478 432C482 442 494 444 498 452Z" fill="${rock}"/><path d="M450 400C446 424 462 436 456 452H498C494 444 482 442 478 432C474 418 460 416 450 400Z" fill="${shade}"/><path d="M400 453h104" stroke="#fff" stroke-width="2" opacity=".4"/>
 ${lamps}${fg}`;
 $("snow").innerHTML=win?Array.from({length:14},(_,k)=>`<i style="left:${rnd(k+500)*100}%;width:${3+rnd(k)*4}px;height:${3+rnd(k)*4}px;opacity:${.5+rnd(k+7)*.4};animation-duration:${10+rnd(k+60)*9}s;animation-delay:-${rnd(k+90)*18}s"></i>`).join(""):""}
function clock(){const d=new Date(),h=d.getHours(),mi=h*60+d.getMinutes(),n=set().name;
 $("clock").textContent=pad(h)+":"+pad(d.getMinutes());$("date").textContent=d.toLocaleDateString("ru",{weekday:"long",day:"numeric",month:"long"});
 $("hi").textContent=(h<5?"Доброй ночи":h<12?"Доброе утро":h<18?"Добрый день":"Добрый вечер")+(n?", "+n:"");
 const a=String(set().schedule||"").split("\n").map(l=>l.match(/^\s*(\d{1,2}):(\d\d)\s+(.+)/)).filter(Boolean).map(x=>[+x[1]*60+ +x[2],x[3].trim(),pad(x[1])+":"+x[2]]).sort((x,y)=>x[0]-y[0]);
 const lit=(day().hours||[]).length,L=lit?`Фонарей на озере: ${lit}`:"Сделай что-нибудь, и на озере загорится фонарь";
 if(a.length){let i=-1;a.forEach((x,k)=>{if(mi>=x[0])i=k});const c=a[i<0?a.length-1:i],nx=a[(i+1)%a.length];$("nowT").textContent="Сейчас";$("nowB").textContent=c[1];$("nowN").textContent=`В ${nx[2]}: ${nx[1]}. ${L}`}
 else{const t=openTasks()[0];$("nowT").textContent="Следующее";$("nowB").textContent=t?t[1].title:nextStep()||"Свободное время";$("nowN").textContent=L};focusTick()}

/* ---------- задачи ---------- */
let area="";
const openTasks=()=>Object.entries(S.tasks).filter(([,t])=>!t.done).sort((a,b)=>((a[1].due||"9")+(a[1].time||"99")).localeCompare((b[1].due||"9")+(b[1].time||"99")));
const REP=[["","Не повторять"],["1","Каждый день"],["w","По будням"],["7","Каждую неделю"]];
const taskF=()=>[["title","Что сделать","text","req"],["due","Когда","date"],["time","Время","time"],["area","Область","select",AREAS()],["repeat","Повтор","select",REP]];
const taskLi=(id,t,meta=true)=>{const late=t.due&&t.due<today&&!t.done;return `<li class="${t.done?"done":""}"><button class="c" id="k-${esc(id)}" data-tick="${esc(id)}" aria-pressed="${!!t.done}" aria-label="Готово: ${esc(t.title)}">${TICK(t.done)}</button><button class="t" id="e-${esc(id)}" data-task="${esc(id)}"><b>${esc(t.title)}</b>${meta?`<br><small${late?' class="late"':""}>${esc([late?"Просрочено, "+when(t.due).toLowerCase():t.due?when(t.due):"",t.time,t.area,t.repeat?"повтор":""].filter(Boolean).join(" · "))}</small>`:""}</button></li>`};
function drawTasks(){if(view=="today"){const all=openTasks().filter(([,t])=>!t.due||t.due<=today);$("hT").innerHTML=all.slice(0,6).map(([i,t])=>taskLi(i,t)).join("")||`<li><span class="t">На сегодня задач нет.</span></li>`;return}const a=AREAS();$("tA").innerHTML=["",...a].map(x=>`<button class="chip" data-area="${esc(x)}" aria-pressed="${area==x}">${esc(x||"Все")}</button>`).join("");
 const o=openTasks().filter(([,t])=>!area||t.area==area),g=[["Просрочено",o.filter(([,t])=>t.due&&t.due<today)],["Сегодня",o.filter(([,t])=>t.due==today)],["Завтра",o.filter(([,t])=>t.due==plus(today,1))],["Позже",o.filter(([,t])=>t.due>plus(today,1))],["Без срока",o.filter(([,t])=>!t.due)]];
 const d=Object.entries(S.tasks).filter(([,t])=>t.done&&(!area||t.area==area)).sort((x,y)=>String(y[1].at).localeCompare(String(x[1].at))).slice(0,40);
 $("tL").innerHTML=(g.filter(x=>x[1].length).map(([n,x])=>`<div class="sec" style="margin-bottom:26px"><h2>${n} <span class="s">${x.length}</span></h2><ul class="list">${x.map(([i,t])=>taskLi(i,t)).join("")}</ul></div>`).join("")||`<div class="cue"><h3>Здесь чисто</h3><p class="s" style="margin-top:6px">Добавь первую задачу или напиши её на главном экране.</p></div>`)+(d.length?`<details style="margin-top:20px"><summary style="cursor:pointer;padding:10px 0">Сделано: ${d.length}</summary><ul class="list">${d.map(([i,t])=>taskLi(i,t)).join("")}</ul></details>`:"");}
async function editTask(id){const t=id?S.tasks[id]:{due:today,area:area||AREAS()[0]};if(!t)return;const v=await ask(id?"Задача":"Новая задача",taskF(),t,!!id);if(!v)return;if(v=="del"){if(put("tasks",id,null))say("Удалено",()=>put("tasks",id,t));return}if(!v.title.trim())return;put("tasks",id||uid(),{...t,...v,title:v.title.trim(),done:!!t.done})}
function tick2(id){const t=S.tasks[id];if(!t)return;if(t.repeat&&!t.done){let n=t.due&&t.due>today?t.due:today;do n=plus(n,t.repeat=="7"?7:1);while(t.repeat=="w"&&[0,6].includes(new Date(n+"T12:00").getDay()));if(put("tasks",id,{...t,due:n,times:(t.times||0)+1,log:{...t.log,[today]:1}}))say("Готово. Следующий раз: "+when(n).toLowerCase(),()=>put("tasks",id,t));return}
 if(put("tasks",id,{...t,done:!t.done,at:t.done?"":today})&&!t.done)say("Готово",()=>put("tasks",id,t))}
document.addEventListener("click",e=>{const b=e.target.closest("[data-tick],[data-task],[data-area]");if(!b)return;const d=b.dataset;if(d.tick)tick2(d.tick);else if(d.task)editTask(d.task);else{area=d.area;drawTasks()}});
$("tNew").onclick=()=>editTask();
$("tF").onsubmit=e=>{e.preventDefault();const t=$("tI").value.trim();if(t&&put("tasks",uid(),{title:t,due:today,time:"",area:area||AREAS()[0],repeat:"",done:false}))$("tI").value=""};

/* ---------- деньги ---------- */
const CAT={out:["Еда","Транспорт","Дом","Связь","Учёба","Здоровье","Семья","Одежда","Отдых","Другое"],in:["Зарплата","Подработка","Другое"],save:["Цель"]},KIND={out:"Расход",in:"Доход",save:"Отложить"};
let mon=key().slice(0,7);
const moved=(k,n)=>{const[y,m]=k.split("-");return key(new Date(+y,m-1+n,1)).slice(0,7)},tot=a=>a.reduce((s,[,x])=>s+(+x.sum||0),0);
function drawMoney(){const all=Object.entries(S.money),M=all.filter(([,x])=>String(x.date).startsWith(mon)),of=(k,a=M)=>a.filter(([,x])=>x.kind==k),out=tot(of("out")),inn=tot(of("in")),sav=tot(of("save")),st=set(),bud=+st.budget||0,saved=tot(of("save",all)),goal=+st.goalSum||0;
 const[y,m]=mon.split("-"),len=new Date(+y,+m,0).getDate(),cm=today.slice(0,7),left=mon==cm?len-(+today.slice(8))+1:0;
 if(view=="money"){$("mN").textContent=new Date(+y,m-1,1).toLocaleDateString("ru",{month:"long",year:"numeric"});$("mX").disabled=mon>=cm;
 const f=(v,l)=>`<div><div class="big">${v}</div><small>${l}</small></div>`;
 $("mF").innerHTML=(inn?f(tg(inn-out-sav),"осталось от доходов месяца"):"")+f(tg(out),bud?`потрачено из ${tg(bud)}`:"потрачено")+f(tg(saved),goal?`отложено на «${esc(st.goalName||"Моя цель")}» из ${tg(goal)}`:"отложено всего");
 const by={};of("out").forEach(([,x])=>by[x.cat]=(by[x.cat]||0)+ +x.sum);const cs=Object.entries(by).sort((a,b)=>b[1]-a[1]),mx=cs[0]?.[1]||1;
 $("mC").innerHTML=cs.map(([c,v])=>`<div class="r"><span>${esc(c)}</span><span class="meter"><i style="width:${v/mx*100}%"></i></span><span class="sum">${tg(v)}</span></div>`).join("")||`<p class="s">В этом месяце трат ещё нет.</p>`;
 const dd=Array.from({length:len},(_,i)=>tot(of("out").filter(([,x])=>x.date==mon+"-"+pad(i+1)))),dm=Math.max(...dd,1),lab=i=>`${nice(mon+"-"+pad(i+1))}: ${tg(dd[i])}`;
 $("mD").innerHTML=dd.map((v,i)=>`<button type="button" data-dl="${lab(i)}" aria-label="${lab(i)}" title="${lab(i)}"><i style="height:${v?Math.max(3,v/dm*100):0}%"></i></button>`).join("");$("mDt").textContent=out?`Больше всего: ${lab(dd.indexOf(dm))}`:"Здесь появятся столбики по дням.";
 $("mL").innerHTML=M.sort((a,b)=>String(b[1].date).localeCompare(a[1].date)||b[0].localeCompare(a[0])).slice(0,200).map(([id,x])=>`<li><button class="t" id="m-${esc(id)}" data-mo="${esc(id)}"><b>${esc(x.kind=="save"?"Отложено":x.cat)}</b>${x.note?" · "+esc(x.note):""}<br><small>${esc(when(x.date))}</small></button><span class="sum">${x.kind=="in"?"+":"−"}${tg(+x.sum)}</span></li>`).join("")||`<li class="s">Пока пусто. Начни с сегодняшней траты.</li>`;}
 if(view!="today")return;
 const T=all.filter(([,x])=>String(x.date).startsWith(cm)),o=tot(of("out",T)),td=tot(of("out",T).filter(([,x])=>x.date==today)),cl=new Date(+cm.slice(0,4),+cm.slice(5),0).getDate()-(+today.slice(8))+1,base=bud||tot(of("in",T))-tot(of("save",T)),per=(base-o+td)/cl-td;
 $("hM").innerHTML=`<div class="row" style="justify-content:space-between"><h2>Деньги</h2><a href="#money">Все</a></div>`+(base>0?`<div><div class="big">${tg(Math.max(0,per))}</div><p class="s">${per<0?`лимит дня превышен на ${tg(-per)}`:"можно потратить сегодня"}</p></div><div class="meter" role="img" aria-label="Потрачено ${tg(o)} из ${tg(base)}"><i style="width:${Math.min(100,o/base*100)}%"></i></div><p class="s">За месяц ${tg(o)} из ${tg(base)}</p>`:`<div><div class="big">${tg(td)}</div><p class="s">потрачено сегодня</p></div><p class="s">Задай бюджет на месяц, и здесь появится лимит на день.</p>`)+`<div><button data-m="out" style="border-color:#2b1d00">Записать трату</button></div>`}
async function editMoney(id,kind){const x=id?S.money[id]:{kind,date:today,cat:CAT[kind][0]};if(!x)return;const f=[["sum","Сумма, ₸","sum","req"],...(x.kind=="save"?[]:[["cat","Категория","select",CAT[x.kind]||CAT.out]]),["date","Дата","date","req"],["note","Заметка","text"]];
 const v=await ask(KIND[x.kind],f,x,!!id);if(!v)return;if(v=="del"){if(put("money",id,null))say("Удалено",()=>put("money",id,x));return}const s=num(v.sum);if(!s)return say("Впиши сумму числом");if(put("money",id||uid(),{...x,...v,sum:s,note:v.note.trim()}))say("Записано: "+tg(s))}
document.addEventListener("click",e=>{const b=e.target.closest("[data-m],[data-mo],[data-dl]");if(!b)return;const d=b.dataset;if(d.m)editMoney(null,d.m);else if(d.mo)editMoney(d.mo);else $("mDt").textContent=d.dl});
$("mP").onclick=()=>{mon=moved(mon,-1);drawMoney()};$("mX").onclick=()=>{mon=moved(mon,1);drawMoney()};
$("mSet").onclick=async()=>{const s=set(),v=await ask("Бюджет и цель",[["budget","Бюджет трат на месяц, ₸","sum"],["goalName","На что откладываешь","text"],["goalSum","Сколько нужно, ₸","sum"]],{goalName:"",...s,budget:s.budget||"",goalSum:s.goalSum||""});if(v)put("settings","main",{...set(),budget:num(v.budget),goalName:v.goalName.trim(),goalSum:num(v.goalSum)})};
$("mCsv").onclick=async()=>{try{await navigator.clipboard.writeText("Дата\tТип\tКатегория\tСумма\tЗаметка\n"+Object.values(S.money).filter(x=>String(x.date).startsWith(mon)).sort((a,b)=>a.date.localeCompare(b.date)).map(x=>[x.date,KIND[x.kind],x.cat,x.sum,x.note||""].map(z=>String(z).replace(/[\t\n]/g," ").replace(/^[=+@-]/,"'$&")).join("\t")).join("\n"));say("Скопировано, вставь в таблицу")}catch{say("Не удалось скопировать")}};

/* ---------- свои разделы ---------- */
const BT=[["list","Список с галочками"],["count","Счётчик на каждый день"],["note","Заметки"]],PRE=[["Вода, стаканы","count",8],["Намазы","count",5],["Страницы книги","count",20],["Зал","list"],["Книги","list"],["Идеи","note"],["Покупки","list"]];
const cards=id=>Object.entries(S.cards).filter(([,c])=>c.board==id).sort((a,b)=>(a[1].done?1:0)-(b[1].done?1:0)||a[0].localeCompare(b[0]));
const cntHtml=(id,b)=>{const n=b.log?.[today]||0,g=+b.goal||0;return `<div class="row"><button data-cn="${esc(id)}" data-by="-1" id="cm-${esc(id)}" aria-label="Меньше">−</button><div style="text-align:center"><span class="big">${n}</span>${g?`<small> из ${g}</small>`:""}</div><button data-cn="${esc(id)}" data-by="1" id="cp-${esc(id)}" aria-label="Больше">+</button></div>${g?`<div class="meter"><i style="width:${Math.min(100,n/g*100)}%"></i></div>`:""}`};
function drawBoards(){const B=Object.entries(S.boards).sort((a,b)=>a[0].localeCompare(b[0]));
 if(view=="more"){$("bPre").innerHTML=PRE.filter(p=>!B.some(([,b])=>b.title==p[0])).map(p=>`<button class="chip" data-pre="${p[0]}">+ ${p[0]}</button>`).join("");
 $("bL").innerHTML=B.map(([id,b])=>`<div class="board"><div class="row" style="justify-content:space-between;flex-wrap:nowrap"><h2 style="font-size:19px">${esc(b.title)}</h2><button class="x" data-be="${esc(id)}">Изменить</button></div>${b.type=="count"?`<div class="cnt" style="padding:0">${cntHtml(id,b)}</div><small>За 7 дней: ${Array.from({length:7},(_,i)=>b.log?.[back(i)]||0).reduce((a,c)=>a+c)}</small>`:`<ul class="list">${cards(id).map(([c,x])=>`<li class="${x.done?"done":""}">${b.type=="list"?`<button class="c" id="x-${esc(c)}" data-ck="${esc(c)}" aria-pressed="${!!x.done}" aria-label="Готово: ${esc(x.text)}">${TICK(x.done)}</button>`:""}<span class="t"><b style="font-weight:500">${esc(x.text)}</b></span><button class="x" data-del="cards/${esc(c)}">Удалить</button></li>`).join("")||'<li class="s">Пусто</li>'}</ul><form data-add="${esc(id)}"><input id="a-${esc(id)}" aria-label="Добавить в «${esc(b.title)}»" placeholder="Добавить"><button aria-label="Добавить">+</button></form>`}</div>`).join("");return}
 const c=B.filter(([,b])=>b.type=="count");$("hCw").hidden=!c.length;$("hC").innerHTML=c.map(([id,b])=>`<div class="cnt"><b>${esc(b.title)}</b>${cntHtml(id,b)}</div>`).join("")}
const boardF=n=>[["title","Название","text","req"],...(n?[["type","Что это","select",BT]]:[]),["goal","Цель на день (для счётчика)","number"]];
document.addEventListener("click",async e=>{const b=e.target.closest("[data-pre],[data-cn],[data-ck],[data-be]");if(!b)return;const d=b.dataset;
 if(d.pre){const p=PRE.find(p=>p[0]==d.pre);put("boards",uid(),{title:p[0],type:p[1],goal:p[2]||0})}
 else if(d.cn){const x=S.boards[d.cn],n=Math.max(0,(x.log?.[today]||0)+ +d.by),log=Object.fromEntries(Object.entries({...x.log,[today]:n}).sort().slice(-400));put("boards",d.cn,{...x,log})}
 else if(d.ck){const c=S.cards[d.ck];put("cards",d.ck,{...c,done:!c.done})}
 else{const o=S.boards[d.be],v=await ask("Раздел",boardF(false),o,true);if(!v)return;if(v=="del"){const cs=cards(d.be);if(put("boards",d.be,null)){cs.forEach(([i])=>put("cards",i,null));say("Раздел удалён",()=>{put("boards",d.be,o);cs.forEach(([i,c])=>put("cards",i,c))})}}else if(v.title.trim())put("boards",d.be,{...S.boards[d.be],title:v.title.trim(),goal:+v.goal||0})}});
$("bL").onsubmit=e=>{e.preventDefault();const id=e.target.dataset.add,i=e.target.querySelector("input"),t=i.value.trim();if(t){i.value="";put("cards",uid(),{board:id,text:t,done:false});$("a-"+id)?.focus()}};
$("bNew").onclick=async()=>{const v=await ask("Новый раздел",boardF(true),{type:"list"});if(v&&v!="del"&&v.title.trim())put("boards",uid(),{title:v.title.trim(),type:v.type,goal:+v.goal||0})};
$("sSet").onclick=async()=>{const v=await ask("Настройки",[["name","Как к тебе обращаться","text"],["steps","Пять шагов дня, каждый с новой строки","area"],["spheres","Сферы жизни через запятую","text"],["areas","Области задач через запятую","text"],["noMy","Цель «Магистратура в Малайзии»","select",[["","Показывать"],["1","Скрыть"]]],["schedule","Распорядок: каждая строка как «07:15 Английский»","area"]],{...set(),areas:AREAS().join(", "),spheres:SPH().join(", "),steps:stepNames().join("\n"),noMy:set().noMy||""});if(v)put("settings","main",{...set(),name:v.name.trim(),steps:v.steps.split("\n").slice(0,5).map((x,i)=>x.trim()==STEPS[i][1]?"":x.trim()).join("\n"),spheres:v.spheres,noMy:v.noMy,areas:v.areas,schedule:v.schedule})};

/* ---------- главный экран ---------- */
let flip=false;
const hourWord=()=>{const h=Math.floor(Date.now()/36e5),w=Object.values(S.words),g=texts().flatMap(t=>Object.entries(t.g)).map(([en,ru])=>({en,ru})),p=w.length>=8?w:[...w,...g];return p[(h*7)%p.length]};
function drawHome(){const w=hourWord();$("hW").innerHTML=`<span class="s">Слово этого часа</span><b lang="en">${esc(w.en)}</b><span>${flip?esc(w.ru):'<span class="s">Вспомни перевод и нажми</span>'}</span>`;
 drawGoalTile()}
$("hW").onclick=()=>{flip=!flip;drawHome()};

/* ---------- быстрая запись ---------- */
/* правила на устройстве; null = фраза сложная, нужен Claude */
const DAYS=[["воскресень"],["понедельник"],["вторник"],["сред"],["четверг"],["пятниц"],["суббот"]];
function guess1(t){t=t.trim();const time=t.match(/(?:в\s+)?(\d{1,2}):(\d\d)/),nums=t.replace(time?.[0]||"","").match(/\d[\d\s\u00a0]*(?:[.,]\d+)?/g)||[],inn=/зарплат|получил|доход|вернули/i.test(t),cat=[["Еда",/обед|ужин|завтрак|кофе|чай|продукт|еда|столов|магазин/i],["Транспорт",/такси|автобус|бензин|проезд|поезд/i],["Связь",/интернет|связь|телефон/i],["Здоровье",/аптек|врач|зал\b|протеин/i],["Одежда",/куртк|обувь|одежд/i],["Учёба",/курс|книг|ielts/i]].find(c=>c[1].test(t))?.[0],spend=/потрат|купил|оплатил|заплат|тг|₸|тенге|тыс/i.test(t);
 if(nums.length==1&&!time&&(spend||inn||(cat&&num(nums[0])>=50))){const m=t.match(/(\d[\d\s\u00a0]*(?:[.,]\d+)?)\s*(тысяч[аи]?|тыс\.?|к(?=\s|$)|тг|₸|тенге)?/i),s=num(m[1])*(/^(тыс|к)/i.test(m[2]||"")?1e3:1);return{type:"money",kind:inn?"in":"out",sum:s,cat:inn?(/зарплат/i.test(t)?"Зарплата":"Другое"):cat||"Другое",date:/вчера/i.test(t)?plus(today,-1):today,note:t.replace(m[0]," ").replace(/\s+/g," ").trim()}}
 const wd=t.match(/^(?:запомни\s+)?(?:слово\s+)?([a-z][a-z' -]*?)\s*[-–—=:]\s*([а-яё].*)$/i);if(wd)return{type:"word",en:wd[1].trim().toLowerCase(),ru:wd[2].trim()};
 const md=t.match(/(\d{1,2})\s+(январ|феврал|март|апрел|ма[йя]|июн|июл|август|сентябр|октябр|ноябр|декабр)[а-я]*/i),rep=/будн/i.test(t)?"w":/кажд[а-я]*\s+(день|утро|вечер)|ежедневно/i.test(t)?"1":/кажд|еженедельно/i.test(t)?"7":"";
 if(nums.length&&!time&&!md&&/\d{3,}/.test(t))return null;if(/запомни|через\s|\d-?го?\s+числ/i.test(t)||Object.values(S.boards).some(b=>b.type!="count"&&t.toLowerCase().includes(String(b.title).toLowerCase())))return null;
 if(/^(сегодня\s+)?(я\s+)?(провёл|провел|сделал|был|была|сходил|поговорил|помог)/i.test(t))return{type:"note",text:t};
 if(md){const m="январ феврал март апрел май|мая июн июл август сентябр октябр ноябр декабр".split(" ").findIndex(x=>new RegExp("^("+x+")","i").test(md[2]));let y=+today.slice(0,4);if(y+"-"+pad(m+1)+"-"+pad(md[1])<today)y++;const title=t.replace(md[0]," ").replace(time?.[0]||"\u0000"," ").replace(/\s+/g," ").trim()||t;return{type:"task",title:title[0].toUpperCase()+title.slice(1),due:y+"-"+pad(m+1)+"-"+pad(md[1]),time:time?pad(time[1])+":"+time[2]:"",area:AREAS().find(a=>t.toLowerCase().includes(a.toLowerCase().replace(/орда$/,"орд")))||""}}
 let due=today,cut=/(^|\s)(послезавтра|завтра|сегодня)(?=\s|$)/i;if(/послезавтра/i.test(t))due=plus(today,2);else if(/завтра/i.test(t))due=plus(today,1);else{const k=DAYS.findIndex(d=>new RegExp("(^|\\s)(во?|кажд[а-я]+)\\s+"+d[0],"i").test(t));if(k>=0){const n=new Date(today+"T12:00").getDay();due=plus(today,(k-n+7)%7||7);cut=new RegExp("(^|\\s)(во?|кажд[а-я]+)\\s+"+DAYS[k][0]+"\\S*","i")}}
 const low=t.toLowerCase().replace(/ө/g,"о").replace(/қ/g,"к"),ar=AREAS().find(a=>low.includes(a.toLowerCase().replace(/ө/g,"о").replace(/қ/g,"к").replace(/орда$/,"орд")));
 const title=t.replace(cut," ").replace(/(^|\s)(кажд[а-я]*\s+(день|утро|вечер|неделю)|ежедневно|еженедельно|по\s+будням|каждый\s+будний\s+день)(?=\s|$)/i," ").replace(time?.[0]||"\u0000"," ").replace(/\s+/g," ").trim()||t;return{type:"task",title:title[0].toUpperCase()+title.slice(1),due,time:time?pad(time[1])+":"+time[2]:"",area:ar||"",repeat:rep}}
const guess=(t,force)=>{const a=t.split(/[;\n]|,(?!\d)/).map(x=>x.trim()).filter(Boolean).map(x=>guess1(x)||(force?{type:"task",title:x,due:today}:null));return a.length&&a.every(Boolean)?a:null};
function applyItems(a){const done=[],keep=[];for(const x of a.slice(0,12)){const id=uid();let ok=false,l,txt;
 if(x.type=="money"&&num(x.sum)){const k=KIND[x.kind]?x.kind:"out",c=CAT[k].includes(x.cat)?x.cat:k=="save"?"Цель":"Другое";l="money";txt=`${KIND[k]} ${tg(num(x.sum))}, ${c}`;ok=put(l,id,{kind:k,sum:num(x.sum),cat:c,date:isDay(x.date)?x.date:today,note:String(x.note||"").slice(0,200)})}
 else if(x.type=="word"&&x.en&&x.ru){l="words";txt=`Слово ${x.en}`;ok=put(l,id,{en:String(x.en),ru:String(x.ru),ex:String(x.ex||""),box:0,due:today,added:today})}
 else if(x.type=="note"&&x.text){const old=day().text||"",nt=[old,String(x.text)].filter(Boolean).join("\n").slice(0,1500);if(put("days",today,{...day(),text:nt,note:true})){done.push("Дневник");keep.push(()=>put("days",today,{...day(),text:old,note:!!old}))}continue}
 else if(x.type=="card"&&S.boards[x.board]&&S.boards[x.board].type!="count"&&x.text){l="cards";txt=`${S.boards[x.board].title}: ${x.text}`;ok=put(l,id,{board:x.board,text:String(x.text),done:false})}
 else if(x.title){l="tasks";const t={title:String(x.title).slice(0,300),due:isDay(x.due)?x.due:"",time:/^\d\d:\d\d$/.test(x.time||"")?x.time:"",area:AREAS().includes(x.area)?x.area:AREAS()[0],repeat:["1","w","7"].includes(String(x.repeat))?String(x.repeat):"",done:false};txt=`Задача «${t.title}»${t.due?", "+when(t.due).toLowerCase():""}`;ok=put(l,id,t)}
 if(ok){done.push(txt);keep.push(()=>put(l,id,null))}}
 return{done,undo:()=>keep.reverse().forEach(f=>f())}}
$("quick").onsubmit=async e=>{e.preventDefault();const t=$("qI").value.trim();if(!t)return;dict?.stop?.().catch(()=>{});base="";$("qI").value="";let a=guess(t);if(!a)$("qOut").textContent=`Раскладываю «${t}»… Можно писать дальше.`;
 if(!a&&sample)try{const bs=Object.entries(S.boards).filter(([,b])=>b.type!="count").map(([id,b])=>({id,title:b.title}));
  const r=await sample.json(`Разложи запись пользователя на отдельные элементы для личной базы. Сегодня ${today}, ${new Date().toLocaleDateString("ru",{weekday:"long"})}, ${pad(new Date().getHours())}:${pad(new Date().getMinutes())}.
Верни только JSON-массив. Виды:
{"type":"task","title":"коротко","due":"ГГГГ-ММ-ДД или пусто","time":"ЧЧ:ММ или пусто","area":одна из ${JSON.stringify(AREAS())},"repeat":"" | "1" каждый день | "w" по будням | "7" раз в неделю}
{"type":"money","kind":"out"|"in"|"save","sum":число в тенге,"cat":для out одна из ${JSON.stringify(CAT.out)}, для in одна из ${JSON.stringify(CAT.in)},"date":"ГГГГ-ММ-ДД","note":""}
{"type":"word","en":"","ru":"","ex":"пример"} если просит запомнить английское слово
{"type":"note","text":""} если это рассказ о прошедшем дне без суммы
{"type":"card","board":"id","text":""} если явно назван один из разделов ${JSON.stringify(bs)}
Ничего не выдумывай и не добавляй лишнего. Запись: ${JSON.stringify(t)}`);if(Array.isArray(r)&&r.length)a=r}catch{}
 const r=applyItems(a||guess(t,true));if(!r.done.length){$("qOut").textContent="Не понял запись. Напиши чуть подробнее.";$("qI").value||=t;return}
 const b=document.createElement("button");b.textContent="Вернуть";b.style.marginLeft="10px";b.onclick=()=>{r.undo();$("qOut").textContent="Отменено"};$("qOut").replaceChildren("Добавлено: "+r.done.join("; "),b)};
let dict=null,base="";
$("mic").onclick=()=>{if($("mic").classList.contains("on"))return dict.stop().catch(()=>{});base=$("qI").value?$("qI").value+" ":"";dict.start().catch(()=>$("qOut").textContent="Микрофон недоступен, напиши текстом.")};

/* ---------- копия данных ---------- */
const backup=()=>JSON.stringify({app:"grow",v:1,date:today,data:S});
function restore(t){let o;try{o=JSON.parse(t)}catch{}const D=["grow","burabay"].includes(o?.app)&&o.data;if(!D)return say("Это не похоже на копию. Скопируй её заново целиком.")||false;let n=0;
 for(const l of LISTS)for(const[id,v]of Object.entries(D[l]||{}))if(v&&typeof v=="object"&&!Array.isArray(v)&&/^[\w-]{1,80}$/.test(id)){n++;if(local&&same(S[l][id],v))continue;if(local)window.NATIVE?.touched?.(l,id,S[l][id]);if(local)S[l]={...S[l],[id]:v};else if(!same(S[l][id],v))put(l,id,v)}
 if(local){localStorage.setItem("my-path",JSON.stringify(S));cache()}draw();say("Готово, записей перенесено: "+n);return true}
$("bkC").onclick=async()=>{try{await navigator.clipboard.writeText(backup());say("Скопировано. Теперь вставь копию в приложении.")}catch{ask("Выдели весь текст и скопируй",[["t","Копия данных","area"]],{t:backup()})}};
async function askRestore(){const v=await ask("Восстановить из копии",[["t","Вставь сюда скопированный текст","area"]]);return v?.t?.trim()?restore(v.t.trim()):false}
$("bkI").onclick=askRestore;

/* ---------- запуск ---------- */
let view="today",queued=0;const DRAW={today:()=>{drawToday();drawTasks();drawMoney();drawBoards();drawHome();drawFocus();dayScore();clock();const s=today+new Date().getHours()+(S.days[today]?.hours||[]).length;if(draw.s!=s){const first=!draw.s;draw.s=s;first?land():setTimeout(land,350)}},tasks:drawTasks,money:drawMoney,read:()=>{drawText();drawPlans()},tests:drawTests,mats:drawPlans,words:()=>{drawCard();drawWords()},speak:drawToday,grow:drawGoals,week:drawWeek,route:drawPlans,portfolio:drawPlans,more:drawBoards};
function paint(){queued=0;const ae=document.activeElement,a=ae?.id,tv=a&&ae.tagName=="INPUT"&&$("bL").contains(ae)?ae.value:"";DRAW[view]();if(tv&&$(a))$(a).value=tv;if(a&&document.activeElement?.id!=a&&!$("dlg").open)$(a)?.focus({preventScroll:true})}
function draw(){if(!queued)queued=requestAnimationFrame(paint)}
const TAB={today:"today",tasks:"tasks",money:"money",read:"read",words:"read",speak:"read",tests:"read",mats:"read",grow:"grow",week:"grow",route:"grow",portfolio:"grow",more:"more"};
function route(first){const h=location.hash.slice(1),v=TAB[h]?h:"today";Object.keys(TAB).forEach(x=>$("v-"+x).hidden=x!=v);$("scene").hidden=v!="today";view=v;if(first!==true)paint();document.querySelectorAll("#tabs a").forEach(a=>a.dataset.tab==TAB[v]?a.setAttribute("aria-current","page"):a.removeAttribute("aria-current"));if(first!==true)scrollTo(0,0)}
addEventListener("hashchange",route);
let lastMin="";setInterval(()=>{if(key()!=today&&!noteDirty){today=key();cue=dayNo()%CUES.length;cur=null;mon=today.slice(0,7);draw()}const n=pad(new Date().getHours())+pad(new Date().getMinutes());if(n!=lastMin){lastMin=n;clock();if(n%10==0&&view=="today"&&!document.hidden){land();if(n%100==0){flip=false;drawHome()}}}},5000);
const F=["note","topic","paste","linkT","linkU","wE","wR","wX","pT","uT","uU","uD","uN","qI","tI"],hot=window.claude?.hot;
function start(d){F.forEach(i=>{if(d?.f?.[i])$(i).value=d.f[i]});noteDirty=!!d?.nd;if(d?.cur)cur=d.cur;route(true);paint()}
hot?.snapshot?.(()=>({f:Object.fromEntries(F.map(i=>[i,$(i).value])),nd:noteDirty,cur}));
try{const w=localStorage.getItem("burabay-last"),c=w&&JSON.parse(localStorage.getItem("burabay-"+w));if(c){LISTS.forEach(l=>{if(c[l])S[l]=c[l]});who=w}}catch{}
hot?.ready?hot.ready(start):start(hot?.data);
async function connect(){
 const use=n=>window.claude?.use?window.claude.use(n).catch(()=>null):Promise.resolve(null);
 use("sample").then(s=>{sample=s;$("wAI").hidden=!s});use("tts").then(t=>{tts=t;$("pSay").hidden=$("rSay").hidden=!t;drawCard()});
 use("dictation").then(d=>{if(!d)return;dict=d;$("mic").hidden=false;d.onPartial(({text})=>$("qI").value=base+text);d.onFinal(({text})=>{base+=text+" ";$("qI").value=base});d.onState(({state})=>$("mic").classList.toggle("on",state=="listening"))});
 const slow=setTimeout(()=>{if(!ready)say("Облако долго не отвечает. Проверь интернет.")},10000);
 const[db,user]=await Promise.all([use("db"),use("user")]);const id=db&&user?await user.id():null;
 if(id){if(who&&who!=id)LISTS.forEach(l=>{S[l]={};delete S0[l];delete pend[l]});who=id;draw()}
 if(!id){who="";clearTimeout(slow);local=ready=true;try{Object.assign(S,JSON.parse(localStorage.getItem("my-path"))||{})}catch{}$("sync").textContent=window.NATIVE?"Записи хранятся только на этом устройстве.":"Данные хранятся только в этом браузере. Войди в Claude, чтобы видеть их на телефоне.";window.NATIVE?.init();return draw()}
 cols=Object.fromEntries(LISTS.map(l=>[l,db.collection("data/users/"+id+"/lists/"+l)]));const got=new Set();
 LISTS.forEach(l=>cols[l].onSnapshot(s=>{const n={};s.docs.forEach(d=>n[d.id]=d.data());const fresh=!s.metadata.fromCache;if(!fresh&&!s.docs.length&&Object.keys(S[l]).length)return;for(const k in chains){const[a,i]=k.split("/");if(a==l){if(S[l][i])n[i]=S[l][i];else delete n[i]}}
  if(fresh&&!ready)base0[l]={...n};for(const[i,d]of Object.entries(pend[l]||{}))if(d)n[i]=merge(n[i],d);else delete n[i];
  const ch=!eq(S[l],n);S[l]=n;if(fresh)got.add(l);
  if(!ready&&got.size==LISTS.length){ready=true;clearTimeout(slow);$("sync").textContent="Данные видишь только ты. Они сохраняются на всех твоих устройствах.";for(const a in pend)for(const i in pend[a]){const v=S[a][i];delete pend[a][i];if(v||base0[a]?.[i])put(a,i,v||null)}}
  if(ch){cache();draw()}},()=>{clearTimeout(slow);say("Не удалось открыть данные. Обнови страницу.")}))}
const base0={},eq=(a,b)=>{const x=Object.keys(a);return x.length==Object.keys(b).length&&x.every(k=>k in b&&(a[k]===b[k]||stable(a[k])==stable(b[k])))},stable=o=>JSON.stringify(o,(k,v)=>v&&typeof v=="object"&&!Array.isArray(v)?Object.fromEntries(Object.entries(v).sort(([a],[b])=>a<b?-1:1)):v);
connect();
$("logA").onclick=()=>{$("log").dataset.all="1";$("logA").hidden=true;drawToday()};
