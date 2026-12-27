/* экран «Сегодня»: дни до экзамена, балл и одно главное дело */
const leftTo=k=>Math.round((new Date(k+"T12:00")-new Date(today+"T12:00"))/864e5);
const overall=()=>{const a=Object.keys(SK).map(last);return a.every(Boolean)?Math.round(a.reduce((n,t)=>n+ +t.band,0)/4*2)/2:0};
function drawAim(){const ex=set().exam,own=isDay(ex)&&leftTo(ex)>=0,n=leftTo(own?ex:"2027-03-31"),all=overall(),t=Object.values(S.tests).sort((a,b)=>String(a.date).localeCompare(b.date)).pop();
 $("aimD").innerHTML=own||n>=0?`<span class="big">${n}</span><small>${own?"дней до экзамена":"дней до 31 марта. Укажи дату"}</small>`:`<span class="big">?</span><small>Укажи дату экзамена</small>`;
 $("aimB").innerHTML=`<span class="big">${all||t?bnd(all||t.band):"–"} → ${bnd(goalB())}</span><small>${all?"общий балл и цель":t?SK[t.skill]+" и цель":"балла пока нет"}</small>`}
/* адрес следующего непройденного теста по навыку */
function nextTest(s){const got=new Set(ofSkill(s).map(([,t])=>norm(t.url))),a=setTests("cam",s);return a.find(x=>!got.has(norm(x[1])))||a[0]}
/* порядок: Speaking, если иначе не успеть 4 раза за неделю; навык без балла; пробник с субботы; Speaking через день; слабый навык */
const weekOf=()=>{const m=monday();return Array.from({length:7},(_,i)=>plus(m,i))};
const testedOn=(s,D)=>Object.values(S.tests).some(t=>t.skill==s&&D.includes(t.date));
const spoke=k=>!!day(k).speak||testedOn("s",[k]);
/* сессия по тесту уже была в прошлые дни, а балла нет: не предлагаем первым бесконечно */
const tried=id=>Array.from({length:14},(_,i)=>back(i+1)).some(k=>(day(k).main?.did||[]).includes(id));
function weak(s){const x=nextTest(s),{n,m,top}=errTop(s),e=top[0],b=bnd(last(s).band);
 return{id:"w-"+s,s,title:SK[s]+(e?": "+e[1]:": одна часть теста"),why:e?`Балл ${b}. Ошибка в ${n[e[0]]} из ${m} последних тестов`:`Балл ${b}. Отметь потом, на чём ошибся`,tip:e?.[2]||"",url:s=="s"?"#speak":x[1]}}
function mainTasks(){const o=[],D=weekOf(),i=D.indexOf(today),left=7-i,need=4-D.filter(spoke).length,K=Object.keys(SK),miss=K.filter(s=>!last(s));
 const speak={id:"speak",s:"s",title:"Speaking: 2 минуты вслух",why:need>0?`На этой неделе ${4-need} из 4`:"Норма недели уже есть",tip:"Ответ, причина, пример. Говори дальше, даже если фраза не идеальна.",url:"#speak"};
 const first=miss.map(s=>{const x=nextTest(s);return{id:"t-"+s,s,test:x,title:"Пробный "+SK[s],why:x[0]+(s=="w"||s=="s"?". Балл возьми из проверки на сайте":". Узнаем стартовый балл"),tip:"По таймеру и без словаря. Потом запиши балл.",url:x[1]}});
 const lack=K.filter(s=>!testedOn(s,D)),mock=lack.map(s=>{const x=nextTest(s);return{id:"m-"+s,s,test:x,title:"Полный пробник: "+SK[s],why:`Часть ${5-lack.length} из 4. ${x[0]}`,tip:"По таймеру и без словаря. Потом запиши балл.",url:x[1]}})[0];
 const today4=need>0&&!spoke(today);
 if(today4&&need>=left)o.push(speak);
 o.push(...first.filter(x=>!tried(x.id)));
 if(i>=5&&mock&&!miss.length)o.push(mock);
 if(today4&&!spoke(plus(today,-1)))o.push(speak);
 /* чаще самый слабый навык; следующий за ним по четвергам через неделю */
 const W=K.filter(last).sort((a,b)=>last(a).band-last(b).band||errTop(b).top.length-errTop(a).top.length);if(W.length>1&&i==3&&Math.floor((dayNo()+3)/7)%2)W.unshift(...W.splice(1,1));o.push(...W.map(weak));
 o.push(speak,...first);if(mock&&!miss.length)o.push(mock);
 return o.filter((x,k)=>o.findIndex(y=>y.id==x.id)==k)}
/* тест сделан, когда записан балл; Speaking — когда была речь */
const real=id=>/^[tm]-/.test(id)?testedOn(id.slice(2),[today]):id=="speak"||id=="w-s"?spoke(today):true;
const did=()=>day().main?.did||[],mainLeft=()=>{const d=did().filter(real);return mainTasks().filter(x=>!d.includes(x.id))};
/* запись дня с отметкой, что дело сделано */
function finished(ids){const m=day().main||{};return{...day(),main:{...m,did:[...new Set([...(m.did||[]),...ids])],pick:""}}}
/* вчера не было английского, а раньше был: сегодня хватит десяти минут */
const missed=()=>!isOn(day(),"eng")&&!isOn(day(back(1)),"eng")&&Object.keys(S.days).some(k=>k<today&&isOn(S.days[k],"eng"));
let minPick="";
const mainNow=()=>{let L=mainLeft();if(missed())L=[...L.filter(x=>!/^[tm]-/.test(x.id)),...L.filter(x=>/^[tm]-/.test(x.id))];return L.find(x=>x.id==day().main?.pick)||L[0]||mainTasks()[0]};
const mainDone=()=>did().some(real);
function drawDo(){drawMinutes();const f=foc();if(f)return drawFocusNow(f);const m=mainNow(),back10=missed(),min=back10&&minPick!=today?10:fmin;$("do").innerHTML=`<div class="row doh"><small>${!mainDone()?(back10?"После паузы хватит 10 минут":"Главное на сегодня"):m.id[0]=="m"?"Продолжай пробник":"Главное сделано. Если есть силы"}</small><button class="x" id="doR">Заменить</button></div><h2>${esc(m.title)}</h2><p class="s">${esc(m.why)}</p><div class="row st">${minRow(min)}<button class="go" id="doS">Начать</button></div>`;
 for(const b of $("do").querySelectorAll("[data-fm]"))b.onclick=()=>{fmin=+b.dataset.fm;minPick=today;localStorage.setItem("focus-min",fmin);drawDo()};
 $("doS").onclick=()=>startFocus(m,min);$("doR").onclick=()=>{const L=mainLeft(),n=L[(L.findIndex(x=>x.id==m.id)+1)%L.length];if(!n||n.id==m.id)return say("Других дел на сегодня нет");put("days",today,{...day(),main:{...day().main,pick:n.id}})}}
function openMain(m){if(m.url[0]=="#")location.hash=m.url;else window.open(m.url,"_blank","noopener")}
$("aimD").onclick=()=>$("tsG").click();
/* «Строка о дне» живёт в обзоре недели: сразу ставим курсор */
$("steps").addEventListener("click",e=>{if(e.target.closest('a[href="#week"]'))setTimeout(()=>{$("note").scrollIntoView({block:"center"});$("note").focus()},60)});
