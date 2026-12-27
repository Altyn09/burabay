/* обзор недели: считает по уже сделанным записям, хранит только фокус и главную победу */
let wk=0;
const monday=(k=today)=>{const d=new Date(k+"T12:00");return plus(k,-((d.getDay()+6)%7))};
const weekStart=()=>plus(monday(),wk*7);
function weekData(m){const D=Array.from({length:7},(_,i)=>plus(m,i)),has=k=>D.includes(k),out=Object.values(S.money).filter(x=>x.kind=="out"&&has(x.date)),by={};out.forEach(x=>by[x.cat]=(by[x.cat]||0)+ +x.sum);
 return{D,steps:STEPS.map(s=>D.filter(k=>isOn(day(k),s[0])).length),focus:D.reduce((a,k)=>a+(+day(k).focus||0),0),act:D.filter(k=>count(k)).length,
  tasks:Object.values(S.tasks).reduce((n,t)=>n+(t.done&&has(t.at)?1:0)+Object.keys(t.log||{}).filter(has).length,0),
  out:out.reduce((a,x)=>a+ +x.sum,0),top:Object.entries(by).sort((a,b)=>b[1]-a[1])[0],words:Object.values(S.words).filter(w=>has(w.added)).length,
  cnt:Object.values(S.boards).filter(b=>b.type=="count").map(b=>[b.title,D.reduce((a,k)=>a+(b.log?.[k]||0),0)])}}
function drawWeek(){const m=weekStart(),d=weekData(m),p=weekData(plus(m,-7)),nm=stepNames(),fut=d.D.filter(k=>k<=today).length;
 $("wkN").textContent=nice(m)+" – "+nice(plus(m,6));$("wkX").disabled=wk>=0;
 $("wkB").innerHTML=nm.map((n,i)=>`<div class="r"><span>${esc(n)}</span><span class="meter"><i style="width:${d.steps[i]/7*100}%"></i></span><span class="sum">${d.steps[i]} из 7</span></div>`).join("");
 const f=(v,l)=>`<div><div class="big">${v}</div><small>${l}</small></div>`,dm=d.out-p.out;
 $("wkF").innerHTML=f(d.act,"активных дней")+f(d.tasks,"задач сделано")+f(d.words,"новых слов")+(d.focus?f(d.focus,"минут фокуса"):"")+f(tg(d.out),p.out&&d.out&&wk<0?`потрачено, на ${tg(Math.abs(dm))} ${dm>0?"больше":"меньше"} прошлой недели`:"потрачено")+d.cnt.map(([t,n])=>f(nf(n),esc(t.toLowerCase()))).join("");
 const best=Math.max(...d.steps),low=Math.min(...d.steps),w=S.wheel[Object.keys(S.wheel).sort().pop()]?.scores||{},weak=SPH().filter(s=>w[s]).sort((a,b)=>w[a]-w[b])[0],L=[];
 if(!d.act)L.push(wk?"На этой неделе отметок не было.":"Неделя только начинается. Хватит одного лепестка.");
 else{L.push(`Лучше всего получалось: ${nm[d.steps.indexOf(best)]}.`);if(low<best&&fut>=4)L.push(`Реже всего: ${nm[d.steps.indexOf(low)]}. Попробуй сделать это первым делом утром.`)}
 if(d.top)L.push(`Больше всего денег ушло на «${d.top[0]}»: ${tg(d.top[1])}.`);if(weak&&!wk)L.push(`В колесе жизни ниже всего ${weak}.`);
 $("wkT").textContent=L.join(" ");
 drawDiary();dayScore();
 const r=S.weeks[m]||{},nx=S.weeks[plus(m,7)]||{};for(const[i,v]of[["wkW",r.win],["wkO",nx.focus]])if(document.activeElement!==$(i)&&!$(i).dataset.d)$(i).value=v||"";
 $("wkP").hidden=!r.focus;$("wkP").textContent=r.focus?"Фокус этой недели: "+r.focus:""}
const moveWk=n=>{wk=Math.min(0,wk+n);for(const i of["wkW","wkO"])delete $(i).dataset.d;drawWeek()};
$("wkL").onclick=()=>moveWk(-1);$("wkX").onclick=()=>moveWk(1);
$("wkW").oninput=$("wkO").oninput=e=>e.target.dataset.d="1";
$("wkS").onclick=()=>{const m=weekStart(),n=plus(m,7),w=$("wkW").value.trim(),o=$("wkO").value.trim();for(const i of["wkW","wkO"])delete $(i).dataset.d;if(w!=(S.weeks[m]?.win||""))put("weeks",m,{...S.weeks[m],win:w});if(o!=(S.weeks[n]?.focus||""))put("weeks",n,{...S.weeks[n],focus:o});say("Неделя сохранена")};
/* карточка над целями: по воскресеньям зовёт на обзор, в остальные дни показывает фокус */
function drawFocus(){const m=monday(),f=S.weeks[m]?.focus,sun=new Date(today+"T12:00").getDay()==0&&!S.weeks[plus(m,7)]?.focus,c=$("foc");c.hidden=!f&&!sun;c.innerHTML=sun?'<div class="row" style="justify-content:space-between"><div><h3>Итоги недели</h3><p class="s">Пять минут: что получилось и что главное дальше.</p></div><a href="#week">Подвести</a></div>':f?`<small>Фокус недели</small><h3 style="font-size:19px;margin-top:2px">${esc(f)}</h3>`:""}
