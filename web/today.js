/* экран «Сегодня»: дни до экзамена, балл и одно главное дело */
const leftTo=k=>Math.round((new Date(k+"T12:00")-new Date(today+"T12:00"))/864e5);
const overall=()=>{const a=Object.keys(SK).map(last);return a.every(Boolean)?Math.round(a.reduce((n,t)=>n+ +t.band,0)/4*2)/2:0};
function drawAim(){const ex=set().exam,own=isDay(ex)&&leftTo(ex)>=0,n=leftTo(own?ex:"2027-03-31"),all=overall(),t=Object.values(S.tests).sort((a,b)=>String(a.date).localeCompare(b.date)).pop();
 $("aimD").innerHTML=own||n>=0?`<span class="big">${n}</span><small>${own?"дней до экзамена":"дней до 31 марта. Укажи дату"}</small>`:`<span class="big">?</span><small>Укажи дату экзамена</small>`;
 $("aimB").innerHTML=`<span class="big">${all||t?bnd(all||t.band):"–"} → ${bnd(goalB())}</span><small>${all?"общий балл и цель":t?SK[t.skill]+" и цель":"балла пока нет"}</small>`}
/* адрес следующего непройденного теста по навыку */
function nextTest(s){const got=new Set(ofSkill(s).map(([,t])=>norm(t.url))),a=setTests("cam",s);return a.find(x=>!got.has(norm(x[1])))||a[0]}
function mainTasks(){const o=[];for(const s of Object.keys(SK))if(!last(s)){const x=nextTest(s);o.push({id:"t-"+s,s,title:"Пробный "+SK[s],why:x[0]+". Узнаем стартовый балл",url:x[1]})}
 for(const s of Object.keys(SK).filter(last).sort((a,b)=>last(a).band-last(b).band)){const x=nextTest(s);o.push({id:"w-"+s,s,title:"Потренируй "+SK[s],why:`Последний балл ${bnd(last(s).band)}`,url:s=="s"?"#speak":x[1]})}return o}
const mainNow=()=>mainTasks()[0];
function drawDo(){const m=mainNow();$("do").innerHTML=`<small>Главное на сегодня</small><h2>${esc(m.title)}</h2><p class="s">${esc(m.why)}</p><button class="go" id="doS">Начать</button>`;$("doS").onclick=()=>openMain(m)}
function openMain(m){if(m.url[0]=="#")location.hash=m.url;else window.open(m.url,"_blank","noopener")}
$("aimD").onclick=()=>$("tsG").click();
/* «Строка о дне» живёт в обзоре недели: сразу ставим курсор */
$("steps").addEventListener("click",e=>{if(e.target.closest('a[href="#week"]'))setTimeout(()=>{$("note").scrollIntoView({block:"center"});$("note").focus()},60)});
