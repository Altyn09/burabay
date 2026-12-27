/* рост: цели, колесо жизни, пять шагов дня */
const SPH=()=>(set().spheres||"Здоровье, Знания, Английский, Работа, Деньги, Близкие, Духовное, Отдых").split(",").map(x=>x.trim()).filter(Boolean).slice(0,10);
const ASK=["Что сегодня получилось?","Чему я сегодня научился?","За что я благодарен этому дню?","Что дало мне энергию, а что забрало?","Что я сделал, хотя не хотелось?","Кому я сегодня помог?","Что завтра сделаю иначе?"];
/* английский засчитан, если сделано любое из трёх занятий */
/* дней с английским за последние 30, сегодня входит */
const eng30=()=>Array.from({length:30},(_,i)=>back(i)).filter(k=>isOn(day(k),"eng")).length;
const isOn=(d,s)=>s=="eng"?!!(d.eng||d.read||d.words||d.speak):!!d[s];
const stepNames=()=>{const a=String(set().steps||"").split("\n").map(x=>x.trim());return STEPS.map((s,i)=>a[i]||s[1])};
function flipStep(s){const on=!isOn(day(),s);put("days",today,s=="eng"?{...day(),eng:on,...(on?{}:{read:false,words:false,speak:false})}:{...day(),[s]:on})}

const IDEAS=[["Прочитать 12 книг","Знания",12,"книг"],["Выучить 1000 слов","Английский",1000,"слов"],["100 тренировок","Здоровье",100,"тренировок"],["Накопить подушку","Деньги",500000,"₸"],["30 дней без соцсетей утром","Отдых",30,"дней"]];
const stepsOf=id=>Object.entries(S.cards).filter(([,c])=>c.board==id).sort((a,b)=>(a[1].done?1:0)-(b[1].done?1:0)||a[0].localeCompare(b[0]));
const nf=n=>(+n||0).toLocaleString("ru");
/* цель может сама считать отметки дня или счётчик со дня создания */
const autos=()=>[["","Вручную"],...STEPS.map((s,i)=>["s:"+s[0],"День с отметкой «"+stepNames()[i]+"»"]),...Object.entries(S.boards).filter(([,b])=>b.type=="count").map(([id,b])=>["b:"+id,"Счётчик «"+b.title+"»"])];
function autoN(g){if(!g.auto)return 0;const f=g.from||g.added||today,k=g.auto.slice(2);return g.auto[0]=="s"?Object.keys(S.days).filter(d=>d>=f&&isOn(S.days[d],k)).length:Object.entries(S.boards[k]?.log||{}).reduce((a,[d,n])=>a+(d>=f?+n:0),0)}
let sphere="";
document.addEventListener("click",e=>{const b=e.target.closest("[data-sp]");if(b){sphere=b.dataset.sp;drawGoals()}});
function goalsAll(){const own=Object.entries(S.goals).map(([id,g0])=>{const g={...g0,now:(+g0.now||0)+autoN(g0)},st=stepsOf(id),t=+g.target||0,dn=st.filter(x=>x[1].done).length;return{id,...g,st,p:g.done?1:t?Math.min(1,(+g.now||0)/t):st.length?dn/st.length:0,txt:t?`${nf(g.now)} из ${nf(t)} ${g.unit||""}`:st.length?`Шагов: ${dn} из ${st.length}`:"Добавь первый шаг",next:st.find(x=>!x[1].done)?.[1].text}});
 const A=all(),n=A.filter(a=>S.items[a.id]?.done).length;
 if(!set().noMy)own.push({id:"my",title:"Магистратура в Малайзии",area:"Знания",link:"#route",st:[],p:n/A.length,txt:`${n} из ${A.length} дел`,next:nextItem()?.t});
 return own.sort((a,b)=>(a.done?1:0)-(b.done?1:0)||(a.link?1:0)-(b.link?1:0)||String(a.due||"9").localeCompare(b.due||"9"))}
const nextStep=()=>{const g=goalsAll().find(g=>!g.done&&g.next);return g?g.next:""};
const bar=p=>`<div class="meter"><i style="width:${Math.round(p*100)}%"></i></div>`;
function drawGoals(){const all0=goalsAll(),sp=[...new Set(all0.map(g=>g.area).filter(Boolean))];if(sphere&&!sp.includes(sphere))sphere="";const G=all0.filter(g=>!sphere||g.area==sphere);
 $("gS").innerHTML=sp.length>1?["",...sp].map(x=>`<button class="chip" data-sp="${esc(x)}" aria-pressed="${sphere==x}">${esc(x||"Все сферы")}</button>`).join(""):"";$("gIw").hidden=Object.keys(S.goals).length>=3;
 $("gL").innerHTML=G.map(g=>`<div class="board"><div class="row" style="justify-content:space-between;flex-wrap:nowrap;align-items:flex-start"><div><h2 style="font-size:19px">${esc(g.title)}</h2><small>${esc([g.area,g.due?"до "+nice(g.due):"",g.done?"достигнута":""].filter(Boolean).join(" · "))}</small></div>${g.link?`<a href="${g.link}" style="padding:10px 0;flex:none">Открыть</a>`:`<button class="x" data-ge="${esc(g.id)}">Изменить</button>`}</div>${g.why?`<p class="s">${esc(g.why)}</p>`:""}${bar(g.p)}<div class="row" style="justify-content:space-between"><b class="sum">${esc(g.txt)}</b>${g.link||!(+g.target)?"":`<span class="row"><button data-gn="${esc(g.id)}" aria-label="Добавить к результату">Добавить</button></span>`}</div>${g.link?(g.next?`<p class="s">Дальше: ${esc(g.next)}</p>`:""):`<ul class="list">${g.st.map(([c,x])=>`<li class="${x.done?"done":""}"><button class="c" id="g-${esc(c)}" data-ck="${esc(c)}" aria-pressed="${!!x.done}" aria-label="Готово: ${esc(x.text)}">${TICK(x.done)}</button><span class="t"><b style="font-weight:500">${esc(x.text)}</b></span><button class="x" data-del="cards/${esc(c)}">Удалить</button></li>`).join("")}</ul><form data-gs="${esc(g.id)}"><input id="s-${esc(g.id)}" aria-label="Шаг к цели «${esc(g.title)}»" placeholder="Следующий маленький шаг"><button aria-label="Добавить шаг">+</button></form>`}</div>`).join("");
 $("gI").innerHTML=IDEAS.filter(i=>!Object.values(S.goals).some(g=>g.title==i[0])).map(i=>`<button class="chip" data-gi="${esc(i[0])}">+ ${esc(i[0])}</button>`).join("");
 drawFocus();drawWheel()}
function drawWheel(){const k=today.slice(0,7),w=S.wheel[k]?.scores||{},pk=Object.keys(S.wheel).filter(x=>x<k).sort().pop(),pv=S.wheel[pk]?.scores||{},a=SPH(),n=a.length,R=150;
 const pt=(i,r)=>{const t=i/n*6.2832-1.5708;return[(Math.cos(t)*r).toFixed(1),(Math.sin(t)*r).toFixed(1)]},sec=(i,v)=>{const g=.045,r=22+v*(R-22)/10,A=(i-.5)/n*6.2832-1.5708+g,B=(i+.5)/n*6.2832-1.5708-g,q=(t,r)=>(Math.cos(t)*r).toFixed(1)+" "+(Math.sin(t)*r).toFixed(1);return `M${q(A,22)}L${q(A,r)}A${r} ${r} 0 0 1 ${q(B,r)}L${q(B,22)}A22 22 0 0 0 ${q(A,22)}Z`};
 $("wh").innerHTML=a.map((s,i)=>`<path d="${sec(i,10)}" fill="var(--tint)"/>${w[s]?`<path d="${sec(i,w[s])}" fill="var(--bar)"><title>${esc(s)}: ${w[s]} из 10</title></path>`:""}${pv[s]?`<path d="${sec(i,pv[s])}" fill="none" stroke="var(--ink)" stroke-width="1.5" stroke-dasharray="3 4"/>`:""}<text x="${pt(i,R+20)[0]}" y="${pt(i,R+20)[1]}" text-anchor="middle" dominant-baseline="middle" font-size="16" font-weight="600" fill="var(--ink)">${i+1}</text>`).join("");
 $("wh").setAttribute("aria-label","Колесо жизни: "+a.map(s=>`${s} ${w[s]||"нет оценки"}`).join(", "));
 $("whL").innerHTML=a.map((s,i)=>{const d=w[s]&&pv[s]?w[s]-pv[s]:0;return `<li><span class="t"><b style="font-weight:500">${i+1}. ${esc(s)}</b>${d?`<br><small>${d>0?"+":"−"}${Math.abs(d)} к прошлой оценке</small>`:""}</span><button class="c" id="wm-${i}" data-wh="${i}" data-by="-1" aria-label="${esc(s)}: меньше">−</button><b class="sum" style="width:24px;text-align:center">${w[s]||"·"}</b><button class="c" id="wp-${i}" data-wh="${i}" data-by="1" aria-label="${esc(s)}: больше">+</button></li>`}).join("");
 const r=a.filter(s=>w[s]).sort((x,y)=>w[x]-w[y]);$("whT").textContent=r.length==n?`Слабее всего сейчас: ${r[0]}. Один маленький шаг здесь заметнее всего изменит жизнь.`:"Оцени каждую сферу от 1 до 10. Раз в месяц повтори, пунктир покажет прошлую оценку."}
const goalF=()=>[["title","Цель","text","req"],["area","Сфера","select",SPH()],["why","Зачем мне это","text"],["target","Сколько нужно, числом (можно пусто)","sum"],["unit","Чего: книг, кг, ₸, дней","text"],["now","Уже есть","sum"],["due","К какому дню","date"],["auto","Как считать","select",autos()]];
const goalV=(o,v)=>({...o,...v,title:v.title.trim(),target:num(v.target),now:num(v.now),from:v.auto?(v.auto==o.auto&&o.from)||today:""});
document.addEventListener("click",async e=>{const b=e.target.closest("[data-ge],[data-gn],[data-gi],[data-wh]");if(!b)return;const d=b.dataset;
 if(d.wh){const s=SPH()[d.wh],k=today.slice(0,7),w=S.wheel[k]?.scores||{},v=w[s]?w[s]+ +d.by:5;put("wheel",k,{scores:{...w,[s]:Math.max(1,Math.min(10,v))}})}
 else if(d.gi){const i=IDEAS.find(x=>x[0]==d.gi);put("goals",uid(),{title:i[0],area:SPH().includes(i[1])?i[1]:SPH()[0],target:i[2],unit:i[3],now:0,added:today})}
 else if(d.gn){const g=S.goals[d.gn],v=await ask("Сколько прибавить?",[["n",g.unit||"Число","sum","req"]],{n:1});if(!v)return;const n=num(v.n);if(!n)return;const now=(+g.now||0)+n,sum=now+autoN(g),o=g;if(put("goals",d.gn,{...g,now,done:sum>=g.target}))say(sum>=g.target?"Цель достигнута!":`Стало ${nf(sum)} из ${nf(g.target)}`,()=>put("goals",d.gn,o))}
 else{const g=S.goals[d.ge],v=await ask("Цель",[...goalF(),["done","Состояние","select",[["","В работе"],["1","Достигнута"]]]],{...g,target:g.target||"",now:g.now||"",done:g.done?"1":""},true);if(!v)return;
  if(v=="del"){const c=stepsOf(d.ge);if(put("goals",d.ge,null)){c.forEach(([i])=>put("cards",i,null));say("Цель удалена",()=>{put("goals",d.ge,g);c.forEach(([i,x])=>put("cards",i,x))})}}else if(v.title.trim())put("goals",d.ge,{...goalV(g,v),done:!!v.done})}});
$("gN").onclick=async()=>{const v=await ask("Новая цель",goalF(),{area:SPH()[0]});if(v?.title?.trim())put("goals",uid(),{...goalV({},v),added:today})};
$("gL").onsubmit=e=>{e.preventDefault();const id=e.target.dataset.gs,i=e.target.querySelector("input"),t=i.value.trim();if(t){i.value="";put("cards",uid(),{board:id,text:t,done:false});$("s-"+id)?.focus()}};
