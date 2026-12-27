/* честный фокус: сессия хранится на устройстве и переживает закрытие приложения.
   {id,s,title,tip,url,min,start,till,seen}; seen — когда приложение последний раз было на экране */
const FK="focus-till",AWAY=1e4;let lock=null,asking=false,fmin=+localStorage.getItem("focus-min")||25;
const foc=()=>{try{const f=JSON.parse(localStorage.getItem(FK));return f?.till?{min:25,title:f.what||"Одно дело",url:"",...f}:null}catch{return null}};
const saveF=f=>f?localStorage.setItem(FK,JSON.stringify(f)):localStorage.removeItem(FK);
const awake=async on=>{try{if(on)lock=await navigator.wakeLock?.request("screen");else if(!run&&!foc()){await lock?.release();lock=null}}catch{}};
function startFocus(m,min){const n=Date.now();saveF({id:m.id,s:m.s,title:m.title,tip:m.tip||"",url:m.url,min,start:n,till:n+min*6e4,seen:n});awake(true);draw();openMain(m)}
function stopFocus(){const f=foc();saveF(null);awake(false);draw();if(f)say("Сессия остановлена и не засчитана",()=>{saveF({...f,seen:Date.now()});draw()})}
function credit(f){saveF(null);awake(false);const k=key(new Date(f.till)),d=S.days[k]||{},m=d.main||{};
 put("days",k,{...d,focus:(+d.focus||0)+f.min,...(f.id?{eng:true,main:{...m,did:[...new Set([...(m.did||[]),f.id])],pick:""}}:{})});
 say(`${f.min} минут фокуса засчитано. ${/^[tm]-/.test(f.id||"")?"Закончишь тест, запиши балл в «Учёбе».":"Отдохни пять минут."}`)}
const mmss=ms=>{const l=Math.max(0,Math.ceil(ms/1e3));return pad(Math.floor(l/60))+":"+pad(l%60)};
function focusTick(){const f=foc();if(!f||asking||document.hidden)return;const n=Date.now();
 if(n-(f.seen||f.start||n)>AWAY)return askAway(f);
 if(n>=f.till)return credit(f);
 saveF({...f,seen:n});if($("fcT"))$("fcT").textContent=mmss(f.till-n)}
function askAway(f){asking=true;const d=$("fcD"),mins=Math.max(1,Math.round((Date.now()-f.seen)/6e4));
 d.innerHTML=`<div class="stack"><h2>Что было, пока тебя не было?</h2><p class="s">Прошло примерно ${mins} мин. Тест на другом сайте не отвлечение.</p><button data-w="task">Делал задание</button><button data-w="dark">Экран погас</button><button data-w="lost">Отвлёкся</button></div>`;
 d.oncancel=e=>e.preventDefault();
 d.onclick=e=>{const w=e.target.closest("[data-w]")?.dataset.w;if(!w)return;
  if(w=="lost"){saveF(null);awake(false);draw();d.innerHTML='<div class="stack"><h2>Бывает</h2><p>Эта сессия не засчитана. Начни заново с десяти минут, этого хватит.</p><button class="go" data-w="again">Начать 10 минут</button><button data-w="later">Позже</button></div>';return}
  asking=false;d.close();if(w=="again")return startFocus({...f,id:f.id||"",url:f.url||"#today"},10);if(w=="later")return;
  const g={...f,seen:Date.now()};saveF(g);awake(true);focusTick();draw()};
 if(!d.open)d.showModal()}
document.addEventListener("visibilitychange",()=>{if(!document.hidden&&foc()){awake(true);focusTick()}});
setInterval(focusTick,1000);
function drawFocusNow(f){$("do").innerHTML=`<div class="row doh"><small>Фокус ${f.min} минут</small><button class="x" id="fcX">Остановить</button></div><div class="row st"><div class="big" id="fcT" role="timer">${mmss(f.till-Date.now())}</div>${f.url&&f.url!="#today"?'<button class="go" id="fcO" aria-label="Открыть задание">Открыть</button>':""}</div><b>${esc(f.title)}</b>${f.tip?`<p class="s">${esc(f.tip)}</p>`:""}`;
 $("fcX").onclick=stopFocus;if($("fcO"))$("fcO").onclick=()=>openMain(f)}
const FMIN=[10,25,45];
const minRow=n0=>`<div class="mins" role="group" aria-label="Сколько минут">${FMIN.map(n=>`<button data-fm="${n}" aria-pressed="${n==n0}" aria-label="${n} минут">${n}</button>`).join("")}</div>`;
function drawMinutes(){$("fcM").innerHTML=`<b><i>${eng30()}</i> из 30</b><span>дней с английским</span><p>Фокус ${+day().focus||0} мин, за неделю ${weekData(monday()).focus}</p>`}
