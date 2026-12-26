const $=i=>document.getElementById(i),esc=s=>String(s??"").replace(/[&<>"']/g,c=>"&#"+c.charCodeAt(0)+";");
const pad=n=>String(n).padStart(2,"0"),key=(d=new Date())=>d.getFullYear()+"-"+pad(d.getMonth()+1)+"-"+pad(d.getDate());
const back=n=>{const d=new Date();d.setHours(12);d.setDate(d.getDate()-n);return key(d)};
const dayNo=()=>{const d=new Date();return Math.round(Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/864e5)};
const nice=k=>{const[y,m,d]=k.split("-");return new Date(+y,m-1,+d).toLocaleDateString("ru",{day:"numeric",month:"long"})};
const safe=u=>/^https:\/\//i.test(u||"")?u:"";
const LISTS=["days","words","items","links","texts","feed","tasks","money","boards","cards","settings","goals","wheel","weeks","tests"],S=Object.fromEntries(LISTS.map(l=>[l,{}]));
let ready=false,cols=null,local=false,sample=null,tts=null,cue=dayNo()%CUES.length,cur=null,shown=false,tick=null,today=key(),noteDirty=false;
const chains={};

/* хранение: по документу на запись, в личном разделе */
function say(t,undo){const m=$("msg");m.replaceChildren(t);if(undo){const b=document.createElement("button");b.textContent="Вернуть";b.onclick=()=>{undo();m.hidden=true};m.append(b)}m.hidden=false;clearTimeout(say.t);say.t=setTimeout(()=>m.hidden=true,undo?7000:3500)}
function put(l,id,data){
 window.NATIVE?.touched?.(l,id,S[l][id]);
 const hr=new Date().getHours(),lit=S.days[today]?.hours||[];
 if(l=="days"&&id==today&&data&&!lit.includes(hr))data={...data,hours:[...lit,hr]};
 if(!ready&&S0[l]===undefined)S0[l]={...S[l]};
 S[l]={...S[l]};if(data)S[l][id]=data;else delete S[l][id];
 if(l!="days"&&data&&!lit.includes(hr))put("days",today,{...S.days[today]});
 draw();
 cache();
 if(!ready){(pend[l]??={})[id]=data?diff(S0[l]?.[id],data):null;return true}
 if(local){try{localStorage.setItem("my-path",JSON.stringify(S))}catch{}return true}
 const k=l+"/"+id,run=async n=>{try{const d=cols[l].doc(id);data?await d.set(JSON.parse(JSON.stringify(data))):await d.delete();$("sync").textContent="Сохранено"}
  catch(e){if(n<3){await new Promise(r=>setTimeout(r,1500*(n+1)));return run(n+1)}$("sync").textContent="Последнее изменение не сохранилось. Проверь интернет и отметь ещё раз."}};
 const p=chains[k]=(chains[k]||Promise.resolve()).then(()=>run(0)).finally(()=>{if(chains[k]===p)delete chains[k]});
 return true}
/* нажатия до ответа облака: запоминаем только изменённые поля и накладываем на свежие данные */
const pend={},S0={};
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const diff=(o,n)=>o?Object.fromEntries(Object.entries(n).filter(([k,v])=>!same(o[k],v))):n;
const merge=(o,d)=>{const r={...o,...d};if(d.log)r.log={...o?.log,...(d.log[today]!==undefined?{[today]:d.log[today]}:d.log)};if(d.hours)r.hours=[...new Set([...(o?.hours||[]),...d.hours])];return r};
/* копия на устройстве: экран появляется сразу, облако догоняет */
let who="";
function cache(){window.NATIVE?.changed(S,today);clearTimeout(cache.t);cache.t=setTimeout(()=>{if(who&&!local)try{localStorage.setItem("burabay-"+who,JSON.stringify(S));localStorage.setItem("burabay-last",who)}catch{}},1200)}
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,6);
const day=(k=today)=>S.days[k]||{};
const count=k=>STEPS.filter(s=>isOn(day(k),s[0])).length;
const mark=(s,v=true)=>put("days",today,{...day(),[s]:v});

const TICK=on=>`<i>${on?'<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M4 10l4 5 8-10" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round"/></svg>':""}</i>`;
/* сегодня */
const P="M0-14C-34-46-78-96-62-142C-54-170-24-160-8-176C10-160 40-176 58-148C80-108 34-46 0-14Z";
$("flower").innerHTML=`<defs><radialGradient id="pg" gradientUnits="userSpaceOnUse" cx="0" cy="0" r="180"><stop offset=".08" stop-color="#7d0a26"/><stop offset=".4" stop-color="#d9244a"/><stop offset="1" stop-color="#ff7d86"/></radialGradient></defs><g transform="translate(196 204)">`+STEPS.map((s,i)=>`<g transform="rotate(${i*72})"><path class="petal" id="pt-${s[0]}" d="${P}"/><path class="vein" d="M0-24C-6-70-4-110-6-150M-4-60C-18-84-32-104-40-130M-2-60C14-84 28-104 36-132"/></g>`).join("")+`<path d="M0 0C20-26 40-52 82-82" fill="none" stroke="#ffd9a0" stroke-width="9" stroke-linecap="round"/>${[[46,-62],[58,-52],[60,-78],[74,-62],[74,-92],[90,-72],[90,-94]].map(c=>`<circle cx="${c[0]}" cy="${c[1]}" r="6" fill="#ffc531"/>`).join("")}</g>`;
const all=()=>[...DOCS,...PORT].map(([id,t,h])=>({id,t,h}));
const nextItem=()=>{const m=Object.fromEntries(all().map(a=>[a.id,a]));const id=ORDER.find(i=>!S.items[i]?.done);return id?m[id]:Object.entries(S.items).filter(([,v])=>v.title&&!v.done).map(([id,v])=>({id,t:v.title,h:""}))[0]};
function drawToday(){
 const due=dueWords().length;
 const nm=stepNames(),nx=nextStep();
 $("steps").innerHTML=STEPS.map(([id,t,m,h],i)=>{const on=isOn(day(),id),own=nm[i]!=t;$("pt-"+id).classList.toggle("on",on);
  const sub=own?"":id=="step"&&nx?nx:id=="eng"&&due?`Слов к повторению: ${due}`:m;
  return `<li><button class="c" id="c-${id}" data-s="${id}" aria-pressed="${on}" aria-label="${esc(nm[i])}: ${on?"сделано":"отметить"}">${TICK(on)}</button><span class="t"><b>${esc(nm[i])}</b>${sub?`<span class="s">${esc(sub)}</span>`:""}</span>${h&&(!own||id=="step")?`<a href="${h}">Открыть</a>`:""}</li>`}).join("");
 $("noteQ").textContent=ASK[dayNo()%ASK.length];
 const c=CUES[cue];$("cueT").textContent=c[0]+" · Part 2";$("cue").textContent="Describe "+c[1];$("cueQ").textContent="Part 3: "+c[2];
 if(!noteDirty&&document.activeElement!==$("note"))$("note").value=day().text||"";
 $("days").innerHTML=Array.from({length:14},(_,i)=>{const k=back(13-i),n=count(k);return `<div title="${nice(k)}: ${n} из 5"><svg viewBox="-20 -20 40 40" role="img" aria-label="${nice(k)}: ${n} из 5">${[0,1,2,3,4].map(j=>`<path class="${j<n?"on":""}" transform="rotate(${j*72})" d="M0-2C-10-8-9-19 0-18C9-19 10-8 0-2Z"/>`).join("")}</svg>${+k.slice(8)}</div>`}).join("");
 let s=0,i=count(today)?0:1;while(count(back(i))){s++;i++}
 $("fS").textContent=s;$("fD").textContent=Object.keys(S.days).filter(count).length;$("fW").textContent=Object.keys(S.words).length;$("fP").textContent=Object.values(S.items).filter(x=>x.done).length;
 $("log").innerHTML=Object.keys(S.days).filter(k=>S.days[k].text).sort().reverse().slice(0,$("log").dataset.all?200:3).map(k=>`<li><span class="t"><small>${nice(k)}</small><br>${esc(S.days[k].text)}</span></li>`).join("")||`<li class="s">Здесь появятся твои записи.</li>`}
$("steps").onclick=e=>{const b=e.target.closest("button");if(!b)return;const s=b.dataset.s;flipStep(s)};
$("cueN").onclick=()=>{cue=(cue+1)%CUES.length;drawToday()};
$("timer").onclick=()=>{const b=$("timer"),lab="Старт: 1 мин подготовка + 2 мин речь";if(tick){clearInterval(tick);tick=null;b.textContent=lab;return}
 const t0=Date.now(),f=()=>{const s=Math.floor((Date.now()-t0)/1e3),L=s<60?60-s:180-s;if(s>=180){clearInterval(tick);tick=null;b.textContent=lab;if(mark("speak"))say("Готово. Теперь прослушай запись.");return}b.textContent=(s<60?"Готовься ":"Говори ")+Math.floor(L/60)+":"+pad(L%60)+" · стоп"};tick=setInterval(f,250);f()};
$("note").oninput=()=>noteDirty=true;
$("noteS").onclick=()=>{const t=$("note").value.trim();noteDirty=false;if(put("days",today,{...day(),text:t,note:!!t}))say(t?"Запись сохранена":"Запись очищена");else noteDirty=true};

/* чтение */
const texts=()=>[...Object.entries(S.feed).sort((a,b)=>b[0].localeCompare(a[0])).filter(([,v])=>v.text).slice(0,14).map(([id,v])=>({id:"f"+id,t:v.title||"Текст дня",x:String(v.text),g:v.glossary||{},u:v.url,w:v.long})),...TEXTS,...Object.entries(S.texts).map(([id,v])=>({id,t:v.title,x:v.text,g:v.glossary||{},own:1}))];
function drawText(){const a=texts();const f=S.feed[today]?.text?"f"+today:null;const t=a.find(t=>t.id==cur)||a.find(t=>t.id==f)||TEXTS[dayNo()%TEXTS.length];cur=t.id;
 const sig=t.id+t.x.length+Object.keys(S.words).length;if(drawText.s==sig)return;drawText.s=sig;$("rT").textContent=t.t;
 const known=new Set(Object.values(S.words).map(w=>String(w.en).toLowerCase()));
 const wn=(t.x.match(/[A-Za-z][A-Za-z’'-]*/g)||[]).length;$("rI").textContent=`Слов: ${wn}, примерно ${Math.max(1,Math.round(wn/130))} мин`;
 const mk=x=>x.split(/([A-Za-z][A-Za-z’'-]*)/).map((p,i)=>i%2?`<span class="${known.has(p.toLowerCase())||window.NATIVE?.forms(p.toLowerCase()).some(f=>known.has(f))?"k":""}">${esc(p)}</span>`:esc(p)).join("");
 $("text").innerHTML=t.x.split("\n\n").map(p=>p.startsWith("## ")?`<b class="rh">${mk(p.slice(3))}</b>`:mk(p)).join("\n\n")+(safe(t.u)?`\n\n<a class="s" href="${esc(t.u)}" target="_blank" rel="noopener">${t.w?"Источник: Wikipedia, CC BY-SA 4.0, сокращено":"Статья, по которой написан текст"}</a>`:"")}
let rTop=localStorage.getItem("read-topic")||"";
const drawTopics=()=>{const N=window.NATIVE?.topics;if(N)$("rS").innerHTML=["",...N].map(x=>`<button class="chip" data-rt="${esc(x)}" aria-pressed="${x==rTop}">${esc(x||"Все темы")}</button>`).join("")};drawTopics();
let picked=false;
async function nextText(){picked=true;const b=$("rNext"),a=texts();let id=null;if(window.NATIVE&&navigator.onLine){b.disabled=true;b.textContent="Ищу текст…";let n=1;while(S.feed[today+"-"+pad(n)])n++;id=await NATIVE.fresh(rTop,S.feed[today]?.long?today+"-"+pad(n):today).catch(()=>null);b.disabled=false;b.textContent="Другой текст"}
 if(id)cur="f"+id;else{cur=a[(a.findIndex(t=>t.id==cur)+1)%a.length].id;if(window.NATIVE)say("Новый текст не загрузился, открыл сохранённый")}
 drawText();document.querySelector("#v-read h2").scrollIntoView({block:"start"})}
$("rNext").onclick=nextText;$("rS").onclick=e=>{const b=e.target.closest("[data-rt]");if(!b||$("rNext").disabled)return;rTop=b.dataset.rt;localStorage.setItem("read-topic",rTop);drawTopics();nextText()};
$("rDone").onclick=()=>{if(mark("read"))say("Лепесток раскрылся. Сохрани хотя бы 3 слова.")};
let popN=0;const TR={};
$("text").onclick=async e=>{const s=e.target.closest("span");if(!s)return;const w=s.textContent,my=++popN,t=texts().find(t=>t.id==cur);
 const at=t.x.replace(/^## .+$/gm,"").split(/(?<=[.!?])\s+/),sent=at.find(q=>new RegExp("(^|[^A-Za-z])"+w.replace(/[^A-Za-z’'-]/g,"")+"([^A-Za-z]|$)").test(q))||"";
 $("pW").textContent=w;$("pC").textContent=sent.trim();$("pop").hidden=false;$("pR").value="";$("pV").innerHTML="";$("pB").textContent="";$("pW").dataset.b="";
 const g=t.g[w.toLowerCase()]||Object.values(S.words).find(x=>String(x.en).toLowerCase()==w.toLowerCase())?.ru;
 if(g){$("pR").value=g;return}
 if(!sample){$("pR").placeholder="Впиши перевод";if(window.NATIVE){$("pR").placeholder="Перевожу…";const r=await NATIVE.translate(w);if(my!=popN)return;if(r){if(!$("pR").value)$("pR").value=r.ru[0];$("pV").innerHTML=r.ru.length>1?r.ru.map(x=>`<button class="chip" data-pv="${esc(x)}" aria-pressed="${$("pR").value==x}">${esc(x)}</button>`).join(""):"";if(r.base!=w.toLowerCase().replace(/’/g,"'")){$("pW").dataset.b=r.base;$("pB").textContent="от "+r.base}}$("pR").placeholder=navigator.onLine?"Нет в словаре, впиши перевод":"Нет интернета, впиши перевод"}return}
 $("pR").placeholder="Перевожу…";
 const ck=w.toLowerCase()+"|"+cur;if(TR[ck]){$("pR").value=TR[ck];return}
 try{const r=await sample(`Переведи английское слово «${w}» на русский в контексте предложения: «${sent}». Ответь только переводом, 1–4 слова, без кавычек.`,{modelTier:"default"});TR[ck]=r.text.trim();if(my==popN&&!$("pR").value)$("pR").value=TR[ck]}catch{if(my==popN)$("pR").placeholder="Не удалось перевести, впиши сам"}};
$("pX").onclick=()=>{popN++;$("pop").hidden=true};
addEventListener("keydown",e=>{if(e.key=="Escape")$("pX").click()});
function addWord(en,ru,ex){en=en.trim();ru=ru.trim();if(!en||!ru){say("Нужны слово и перевод");return false}
 if(Object.values(S.words).some(w=>String(w.en).toLowerCase()==en.toLowerCase())){say("Это слово уже есть в словаре");return true}
 if(!put("words",uid(),{en,ru,ex:(ex||"").trim(),box:0,due:today,added:today}))return false;say("Слово сохранено");return true}
$("pV").onclick=e=>{const b=e.target.closest("[data-pv]");if(!b)return;$("pR").value=b.dataset.pv;for(const x of $("pV").children)x.setAttribute("aria-pressed",x==b)};
$("pS").onclick=()=>{if(addWord($("pW").dataset.b||$("pW").textContent.toLowerCase(),$("pR").value,$("pC").textContent))$("pX").click()};
$("pasteB").onclick=()=>{const x=$("paste").value.trim().slice(0,30000);if(x.length<20)return say("Вставь текст подлиннее");const id=uid();if(put("texts",id,{title:x.split(/\n/)[0].slice(0,80),text:x})){cur=id;picked=true;$("paste").value="";drawText();$("rT").scrollIntoView()}};
const aiErr=e=>e?.code=="rate_limited"?"Лимит запросов, попробуй позже.":e?.code=="not_granted"?"Доступ к Claude не разрешён на этой странице.":"Не получилось. Попробуй ещё раз.";
async function ai(btn,out,wait,fn){if(!sample){out.textContent="Claude здесь недоступен. Открой страницу в приложении Claude под своим аккаунтом.";return}btn.disabled=true;out.textContent=wait;try{await fn();out.textContent=""}catch(e){out.textContent=aiErr(e)}btn.disabled=false}
async function search(q,ul,kind){if(!(await sample.limits()).webSearch)throw 0;const r=await sample.json(q+' Ответь только JSON-массивом: [{"title":"","url":"https://…","why":"одно предложение по-русски"}]. Бери только страницы, которые реально нашёл поиском.',{webSearch:true});
 const a=(Array.isArray(r)?r:[]).filter(x=>safe(x.url)).slice(0,8);ul.innerHTML=a.map((x,i)=>`<li><span class="t"><a href="${esc(x.url)}" target="_blank" rel="noopener">${esc(x.title)}</a><br><small>${esc(x.why)}</small></span><button data-i="${i}">Сохранить</button></li>`).join("")||"<li>Ничего не нашлось, попробуй другую тему.</li>";
 ul.onclick=e=>{const b=e.target.closest("[data-i]");if(!b)return;const x=a[b.dataset.i];if(put("links",uid(),{kind,title:String(x.title),url:x.url,note:String(x.why||""),added:today})){b.disabled=true;b.textContent="Сохранено"}}}
const topic=()=>$("topic").value.trim()||"образование и работа с подростками";
$("find").onclick=()=>window.NATIVE?NATIVE.find(topic()):ai($("find"),$("aiS"),"Ищу статьи, это может занять минуту…",()=>search(`Найди 5 бесплатных статей на английском, уровень B2, на тему «${topic()}», для учителя, который готовится к IELTS.`,$("found"),"mat"));
$("gen").onclick=()=>ai($("gen"),$("aiS"),"Пишу текст…",async()=>{const r=await sample.json(`Write an original English reading text, about 220 words, CEFR B2, IELTS style, on: «${topic()}». Do not invent statistics or cite studies. Return only JSON: {"title":"","text":"paragraphs separated by \\n\\n","glossary":{"word exactly as in text, lowercase":"перевод на русский"}} with 15 useful words.`);
 if(!r?.text)throw 0;const id=uid();if(!put("texts",id,{title:String(r.title||"Новый текст"),text:String(r.text),glossary:r.glossary||{}}))throw 0;cur=id;drawText();$("rT").scrollIntoView()});
$("uFind").onclick=()=>ai($("uFind"),$("uS"),"Ищу программы, это может занять минуту…",()=>search("Найди официальные страницы магистерских программ для иностранцев в государственных вузах Малайзии: TESL, Education, Educational Psychology, Counselling. 6 программ. В why укажи вуз и требования, если они видны.",$("uR"),"uni"));
const linkLi=([id,x])=>`<li><span class="t">${safe(x.url)?`<a href="${esc(x.url)}" target="_blank" rel="noopener">${esc(x.title)}</a>`:`<b>${esc(x.title)}</b>`}${x.due?`<br>Дедлайн: ${esc(nice(x.due))}`:""}${x.note?`<br><small>${esc(x.note)}</small>`:""}</span><button class="x" data-del="links/${esc(id)}">Удалить</button></li>`;
$("linkF").onsubmit=e=>{e.preventDefault();if(!safe($("linkU").value))return say("Ссылка должна начинаться с https://");if(put("links",uid(),{kind:"mat",title:$("linkT").value.trim(),url:$("linkU").value,added:today}))e.target.reset()};
$("uF").onsubmit=e=>{e.preventDefault();if(put("links",uid(),{kind:"uni",title:$("uT").value.trim(),url:$("uU").value,due:$("uD").value,note:$("uN").value.trim(),added:today}))e.target.reset()};
document.addEventListener("click",e=>{const b=e.target.closest("[data-del]");if(!b)return;const[l,id]=b.dataset.del.split("/"),old=S[l][id];if(put(l,id,null))say("Удалено",()=>put(l,id,old))});

/* слова: интервалы 1, 3, 7, 16, 35 дней */
const GAP=[0,1,3,7,16,35],dueWords=()=>Object.entries(S.words).filter(([,w])=>(w.due||"")<=today).sort((a,b)=>(a[1].seen||0)-(b[1].seen||0));
function drawCard(){const d=dueWords(),n=Object.keys(S.words).length;if(!d.length){$("card").innerHTML=n?`<b>На сегодня всё</b><span>Добавь новые слова или прочитай текст.</span>`:`<b>Словарь пуст</b><span>Нажми на слово в тексте или добавь своё.</span><button data-a="read">Открыть чтение</button>`;return}
 const[,w]=d[0];$("card").innerHTML=`<span>Осталось: ${d.length}</span><b lang="en">${esc(w.en)}</b>${shown?`<span style="font-size:20px">${esc(w.ru)}</span><i lang="en">${esc(w.ex)}</i><div class="row" style="justify-content:center"><button data-a="no">Не помню</button><button class="go" data-a="yes">Помню</button></div>`:`<div class="row" style="justify-content:center"><button data-a="show">Показать перевод</button>${tts?'<button data-a="say">Послушать</button>':""}</div>`}`}
$("card").onclick=e=>{const a=e.target.closest("button")?.dataset.a;if(!a)return;if(a=="read")return location.hash="#read";const d=dueWords();if(!d.length)return;const[id,w]=d[0];if(a=="say")return speak(w.en);if(a=="show"){shown=true;drawCard();$("card").querySelector(".go")?.focus();return}
 const ok=a=="yes",box=ok?Math.min((w.box||0)+1,5):0;shown=false;if(!put("words",id,{...w,box,due:ok?back(-GAP[box]):today,seen:Date.now()}))return;if(!dueWords().length&&!day().words){mark("words");say("Слова повторены")}};
$("wordF").onsubmit=e=>{e.preventDefault();if(addWord($("wE").value,$("wR").value,$("wX").value)){e.target.reset();$("wE").focus()}};
$("wAI").onclick=async()=>{const w=$("wE").value.trim();if(!w)return say("Сначала впиши слово");$("wAI").disabled=true;try{const r=await sample.json(`Слово или фраза: «${w}». Верни только JSON {"ru":"краткий перевод на русский","ex":"простое предложение уровня B2 об учёбе или школе"}`);$("wR").value||=String(r.ru||"");$("wX").value||=String(r.ex||"")}catch(e){say(aiErr(e))}$("wAI").disabled=false};
$("wQ").oninput=drawWords;
function drawWords(){const q=$("wQ").value.toLowerCase(),a=Object.entries(S.words).filter(([,w])=>(w.en+" "+w.ru).toLowerCase().includes(q)).sort((a,b)=>String(b[1].added).localeCompare(String(a[1].added)));
 $("wL").innerHTML=a.slice(0,200).map(([id,w])=>`<li><span class="t"><b lang="en">${esc(w.en)}</b> · ${esc(w.ru)}${w.ex?`<br><small lang="en">${esc(w.ex)}</small>`:""}</span><button class="x" data-del="words/${esc(id)}">Удалить</button></li>`).join("")||`<li class="s">${q?"Ничего не нашлось":"Пока нет слов"}</li>`}
$("anki").onclick=async()=>{const t=Object.values(S.words).map(w=>[w.en,w.ru+(w.ex?" — "+w.ex:"")].map(x=>x.replace(/[\t\n]/g," ")).join("\t")).join("\n");if(!t)return say("Словарь пока пуст");try{await navigator.clipboard.writeText(t);say("Скопировано. В Anki импортируй как текст с табуляцией.")}catch{say("Не удалось скопировать")}};
const speak=t=>tts?.speak(t.slice(0,2000),{language:"en"}).catch(()=>say("Сейчас не получилось озвучить"));
$("pSay").onclick=()=>speak($("pW").textContent);$("rSay").onclick=()=>speak(texts().find(t=>t.id==cur).x);

/* дела */
const itemLi=a=>{const v=S.items[a.id]||{};return `<li class="${v.done?"done":""}"><input type="checkbox" id="i-${esc(a.id)}" data-item="${esc(a.id)}"${v.done?" checked":""}><span class="t"><label for="i-${esc(a.id)}"><b>${esc(a.t)}</b></label>${a.h?`<br><small>${esc(a.h)}</small>`:""}${v.link?`<br>${safe(v.link)?`<a href="${esc(v.link)}" target="_blank" rel="noopener">Открыть файл</a>`:esc(v.link)}`:""}</span><button class="x" data-link="${esc(a.id)}">${v.link?"Изменить":"Ссылка"}</button>${a.own?`<button class="x" data-del="items/${esc(a.id)}">Удалить</button>`:""}</li>`};
document.addEventListener("change",e=>{const id=e.target.dataset?.item;if(!id)return;const on=e.target.checked;if(!put("items",id,{...S.items[id],done:on,at:on?today:""})){e.target.checked=!on;return}if(on&&!day().step)mark("step")});
document.addEventListener("click",e=>{const b=e.target.closest("[data-link]");if(!b)return;const id=b.dataset.link,f=document.createElement("form");f.className="row";f.innerHTML=`<input style="flex:1 1 180px;width:auto" aria-label="Ссылка или заметка" placeholder="https://… или заметка"><button class="go">ОК</button>`;const inp=f.firstChild;inp.value=S.items[id]?.link||"";f.onsubmit=ev=>{ev.preventDefault();const v=inp.value.trim();f.remove();put("items",id,{...S.items[id],link:v})};b.closest("li").querySelector(".t").append(f);b.hidden=true;inp.focus()});
$("pF").onsubmit=e=>{e.preventDefault();if(put("items",uid(),{title:$("pT").value.trim(),done:false}))e.target.reset()};
const list=(ul,h)=>{if(!$(ul).querySelector("form"))$(ul).innerHTML=h};
function drawPlans(){list("dL",DOCS.map(([id,t,h])=>itemLi({id,t,h})).join(""));
 list("pL",[...PORT.map(([id,t,h])=>({id,t,h})),...Object.entries(S.items).filter(([,v])=>v.title).map(([id,v])=>({id,t:v.title,own:1}))].map(itemLi).join(""));
 $("road").innerHTML=ROAD.map(([a,b,w,t])=>`<li class="${today>b?"past":today>=a?"now":""}"><time>${w}</time><span>${t}</span></li>`).join("");
 const L=Object.entries(S.links);$("uL").innerHTML=L.filter(x=>x[1].kind=="uni").sort((a,b)=>(a[1].due||"9").localeCompare(b[1].due||"9")).map(linkLi).join("");
 $("links").innerHTML=[...Object.entries(S.feed).sort((a,b)=>b[0].localeCompare(a[0])).slice(0,7).filter(([,v])=>safe(v.url)).map(([k,v])=>`<li><span class="t"><a href="${esc(v.url)}" target="_blank" rel="noopener">${esc(v.title)}</a><br><small>Статья дня, ${esc(nice(k.slice(0,10)))}. ${esc(v.why)}</small></span></li>`),...L.filter(x=>x[1].kind!="uni").reverse().map(linkLi)].join("")||`<li class="s">Сохраняй сюда найденные статьи.</li>`}

