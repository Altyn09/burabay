/* Speaking: 1 минута подготовки, 2 минуты записи, 3 ошибки, вторая попытка.
   Аудио лежит только в IndexedDB этого устройства, ошибки — в записи дня: days/{дата}.sp[пара]={c,e} */
const PREP=60,TALK=120,KEEPN=10;
const idb=()=>idb.p||(idb.p=new Promise((ok,no)=>{const r=indexedDB.open("grow-audio",1);r.onupgradeneeded=()=>r.result.createObjectStore("rec",{keyPath:"id"});r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)}).catch(e=>{idb.p=null;throw e}));
const idbDo=async(mode,f)=>{const db=await idb();return new Promise((ok,no)=>{const t=db.transaction("rec",mode),r=f(t.objectStore("rec"));t.oncomplete=()=>ok(r?.result);t.onerror=t.onabort=()=>no(t.error)})};
const recs=async()=>((await idbDo("readonly",s=>s.getAll()))||[]).sort((a,b)=>b.at-a.at);
async function keepRec(r){await idbDo("readwrite",s=>s.put(r));const old=(await recs()).slice(KEEPN);if(old.length)await idbDo("readwrite",s=>{old.forEach(x=>s.delete(x.id))})}
/* шаг: null | {pair,cue,day,step:"errors"|"second"|"done"}; переживает перезапуск */
let sp=null;try{sp=JSON.parse(localStorage.getItem("speak-now"))}catch{}
const setSp=v=>{sp=v;v?localStorage.setItem("speak-now",JSON.stringify(v)):localStorage.removeItem("speak-now")};
let run=null,urls=[],lastRec=[];
const micErr=e=>({NotAllowedError:"Нет доступа к микрофону. Разреши микрофон для Grow в настройках телефона или браузера и нажми ещё раз.",NotFoundError:"Микрофон не найден. Подключи его и нажми ещё раз.",NotReadableError:"Микрофон занят другим приложением или звонком. Закрой его и нажми ещё раз."})[e?.name]||"Запись здесь не работает. Можно заниматься по таймеру, без записи.";
async function spStart(mute){if(run)return;let stream=null;$("spE").hidden=true;$("timer").disabled=true;
 if(!mute)try{if(!navigator.mediaDevices?.getUserMedia||!window.MediaRecorder)throw{};stream=await navigator.mediaDevices.getUserMedia({audio:true})}
 catch(e){$("timer").disabled=false;$("spEt").textContent=micErr(e);$("spE").hidden=false;$("spE").scrollIntoView({block:"nearest"});return}
 $("timer").disabled=false;window.speechSynthesis?.cancel();
 if(sp?.step!="second")setSp(null);run={stream,phase:"prep",end:Date.now()+PREP*1e3,try:sp?.step=="second"?2:1};if(!foc())awake(true);run.t=setInterval(spTick,250);spTick();spDraw()}
function spTick(){if(!run)return;const l=run.end-Date.now();if(l<=0)return run.phase=="prep"?spTalk():spEnd();$("spT").textContent=mmss(l)}
function spTalk(){run.phase="talk";run.from=Date.now();run.end=run.from+TALK*1e3;
 if(run.stream){const type=["audio/mp4","audio/webm;codecs=opus","audio/webm"].find(t=>MediaRecorder.isTypeSupported?.(t)),r=run.rec=new MediaRecorder(run.stream,type?{mimeType:type}:undefined),me=run,parts=[];
  r.ondataavailable=e=>{if(e.data?.size)parts.push(e.data)};r.onstop=()=>spSave(me,new Blob(parts,{type:r.mimeType||type||"audio/mp4"}));r.onerror=()=>{if(run==me)spEnd()};
  /* звонок или отключённый микрофон: сохраняем то, что успели */
  run.stream.getTracks().forEach(t=>t.onended=()=>{if(run==me)spEnd()});try{r.start()}catch{spStop();$("spEt").textContent=micErr();$("spE").hidden=false;return}}
 spTick();spDraw()}
const free=r=>{clearInterval(r.t);awake(false)},off=r=>r.stream?.getTracks().forEach(t=>{t.onended=null;t.stop()});
function spStop(){const r=run;if(!r)return;run=null;free(r);if(r.rec){r.rec.onstop=null;try{r.rec.stop()}catch{}}off(r);spDraw()}
function spEnd(){const r=run;if(!r)return;run=null;free(r);r.sec=Math.round((Date.now()-r.from)/1e3);
 if(r.rec){if(r.rec.state!="inactive")r.rec.stop();else r.rec.onstop?.()}else{spDone(r.sec);say(r.sec>=30?"Готово, речь засчитана":"Для зачёта говори хотя бы 30 секунд")}spDraw()}
function spDone(sec){if(sec>=30)put("days",today,{...finished(["speak","w-s"]),speak:true})}
async function spSave(r,blob){off(r);if(!blob.size){$("spEt").textContent="Запись получилась пустой. Проверь микрофон и попробуй ещё раз.";$("spE").hidden=false;return spDraw()}
 const second=r.try==2&&sp,pair=second?sp.pair:uid(),c=second?sp.cue:cue,id=uid(),x={id,pair,cue:c,try:r.try,sec:r.sec,at:Date.now(),type:blob.type,buf:await blob.arrayBuffer()};
 let saved=true;try{await keepRec(x)}catch{saved=false}
 lastRec=saved?[]:[x];setSp({pair,cue:c,day:second?sp.day:today,step:second?"done":"errors"});spDone(r.sec);
 if(!saved)say("Не хватило места сохранить аудио. Прослушай сейчас, потом оно пропадёт.");else say(r.sec<30?"Записано. Для зачёта говори хотя бы 30 секунд":second?"Вторая попытка записана":"Записано. Теперь прослушай себя");spDraw()}
const spErr=()=>S.days[sp?.day]?.sp?.[sp?.pair]?.e||[];
const player=x=>{const u=URL.createObjectURL(new Blob([x.buf],{type:x.type}));urls.push(u);return `<audio controls preload="metadata" src="${u}"></audio>`};
async function spDraw(){const my=spDraw.n=(spDraw.n||0)+1,on=!!run;if(sp&&!CUES[sp.cue])setSp(null);if(sp)cue=sp.cue;drawCue();
 $("spR").hidden=!on;$("spI").hidden=on||(sp&&sp.step!="second");$("cueN").hidden=!!sp;
 if(on){$("spP").textContent=run.phase=="prep"?"Подготовка: набросай 3–4 слова":run.stream?"Говори, идёт запись":"Говори вслух";$("spG").textContent=run.phase=="prep"?"Говорить сейчас":"Закончить";$("spR").classList.toggle("rec",run.phase=="talk")}
 $("timer").textContent=sp?.step=="second"?"Вторая попытка":"Начать";
 const er=spErr(),second=sp?.step=="second";$("spL").innerHTML=(second)&&er.length?`<p><b>Исправь в этот раз:</b></p><ul class="list">${er.map(e=>`<li><span class="t">${esc(e)}</span></li>`).join("")}</ul>`:"";
 let R=lastRec;try{R=[...lastRec,...await recs()]}catch{}if(my!=spDraw.n)return;
 /* не прерываем прослушивание и ввод, если ничего не изменилось */
 const sig=JSON.stringify([sp,on,R.map(x=>x.id),er]);if(sig==spDraw.s)return;spDraw.s=sig;urls.forEach(u=>URL.revokeObjectURL(u));urls=[];
 const P=sp?R.filter(x=>x.pair==sp.pair).sort((a,b)=>a.try-b.try):[],box=$("spB");box.hidden=on||!sp||second;
 if(!box.hidden)box.innerHTML=sp.step=="errors"?`<h2>Прослушай и найди 3 ошибки</h2>${P.map(player).join("")||'<p class="s">Аудио этой попытки уже нет, впиши ошибки по памяти.</p>'}<form id="spF" class="stack wide">${[0,1,2].map(i=>`<input name="e${i}" maxlength="200" required aria-label="Ошибка ${i+1}" placeholder="${["he go → he goes","много пауз в начале","слово, которого не хватило"][i]}" value="${esc(sp.draft?.[i]||"")}">`).join("")}<button class="go">Записать вторую попытку</button></form><button class="x" id="spN">Закончить на этом</button>`
  :`<h2>Сравни две попытки</h2>${P.map(x=>`<div class="wide"><small>Попытка ${x.try}</small>${player(x)}</div>`).join("")}<button class="go" id="spN">Новая тема</button>`;
 if($("spF")){$("spF").oninput=e=>{setSp({...sp,draft:[...new FormData($("spF")).values()]});spDraw.s=JSON.stringify([sp,on,R.map(x=>x.id),er])};
  $("spF").onsubmit=e=>{e.preventDefault();const v=[...new FormData(e.target).values()].map(x=>x.trim());if(!v.every(Boolean))return say("Впиши все три, даже мелкие");const d=S.days[sp.day]||{};put("days",sp.day,{...d,sp:{...d.sp,[sp.pair]:{c:sp.cue,e:v}}});setSp({pair:sp.pair,cue:sp.cue,day:sp.day,step:"second"});spDraw();$("v-speak").scrollIntoView()}}
 if($("spN"))$("spN").onclick=()=>{setSp(null);lastRec=[];cue=(cue+1)%CUES.length;spDraw();scrollTo(0,0)};
 const errOf=p=>{for(const d of Object.values(S.days))if(d.sp?.[p])return d.sp[p].e};
 $("spH").innerHTML=R.map(x=>`<li><span class="t"><b>${esc(CUES[x.cue]?.[1]||"Запись")}</b><br><small>${esc(nice(key(new Date(x.at))))}, попытка ${x.try}, ${mmss(x.sec*1e3)}</small>${x.try==1&&errOf(x.pair)?`<br><small>${errOf(x.pair).map(esc).join("; ")}</small>`:""}${player(x)}</span><button class="x" data-sx="${esc(x.id)}">Удалить</button></li>`).join("")||'<li class="s">Здесь появятся последние 10 записей.</li>'}
$("timer").onclick=()=>spStart();$("spM").onclick=()=>spStart(true);
$("spG").onclick=()=>run?.phase=="prep"?spTalk():spEnd();$("spQ").onclick=()=>{spStop();say("Попытка отменена")};
$("spH").onclick=async e=>{const b=e.target.closest("[data-sx]");if(!b)return;const x=(await recs()).find(r=>r.id==b.dataset.sx);await idbDo("readwrite",s=>{s.delete(b.dataset.sx)});spDraw();say("Запись удалена",async()=>{if(x)await keepRec(x);spDraw()})};
