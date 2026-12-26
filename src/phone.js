import {TOPICS,ALL,cut} from "./topics.js";
import {lookup,forms} from "./dict.js";
/* то, что в версии для Claude делал Claude: озвучка, перевод, статья дня, установка */
import {touched,initSync} from "./sync.js";
const $=i=>document.getElementById(i),standalone=navigator.standalone===true||matchMedia("(display-mode: standalone)").matches;
const synth=window.speechSynthesis;let said="";
window.claude={use:async n=>n=="tts"&&synth?{speak:async t=>{const same=synth.speaking&&said==t;synth.cancel();if(same)return;said=t;const v=synth.getVoices().find(v=>/^en[-_](US|GB)/.test(v.lang));for(const q of t.replace(/^## (.+)$/gm,"$1.").split(/(?<=[.!?])\s+/)){const u=new SpeechSynthesisUtterance(q);u.lang="en-US";u.rate=.95;if(v)u.voice=v;synth.speak(u)}}}:null};
const get=async url=>{const c=new AbortController(),t=setTimeout(()=>c.abort(),10000);try{const r=await fetch(url,{signal:c.signal});if(!r.ok)throw r.status;return await r.json()}finally{clearTimeout(t)}};
const seen=()=>{try{return JSON.parse(localStorage.getItem("read-seen"))||[]}catch{return[]}},API="https://en.wikipedia.org/w/api.php?action=query&format=json&formatversion=2&origin=*&redirects=1&prop=extracts%7Cinfo&inprop=url&explaintext=1&exsectionformat=wiki&titles=";
/* новая статья на выбранную тему, без повторов; короткие пропускаем */
let busy=null;
const fresh=(topic,id)=>busy||(busy=(async()=>{const sn=seen(),pool=ALL.filter(a=>!topic||a[1]==topic);let c=pool.filter(a=>!sn.includes(a[0]));if(!c.length)c=pool;
 for(let i=0;i<4&&c.length;i++){const[a]=c.splice(Math.floor(Math.random()*c.length),1);let p;try{p=(await get(API+encodeURIComponent(a[0]))).query?.pages?.[0]}catch{return null}
  const r=p?.extract?cut(p.extract):{n:0};localStorage.setItem("read-seen",JSON.stringify([...seen().filter(x=>x!=a[0]),a[0]].slice(-120)));if(r.n<450)continue;
  S.feed={...Object.fromEntries(Object.entries(S.feed).filter(([k])=>k!=id).sort().slice(-29)),[id]:{title:p.title,url:p.fullurl,why:a[1],text:r.text,glossary:{},long:1}};localStorage.setItem("my-path",JSON.stringify(S));return id}
 return null})().finally(()=>busy=null));
async function article(){if(S.feed[today]?.long||!navigator.onLine)return;if(await fresh(localStorage.getItem("read-topic")||"",today)){if(!picked)cur="f"+today;draw()}}
let DP=null;const dict=()=>DP||(DP=fetch(__DICT__).then(r=>r.ok?r.json():Promise.reject()).catch(()=>{DP=null;return null}));
setTimeout(()=>{fetch(__DICT__).catch(()=>{})},4000);
window.NATIVE={touched,topics:Object.keys(TOPICS),fresh,
 changed(){},
 /* {ru:[значения],base} из словаря в приложении; чего там нет, спрашиваем в сети */
 async translate(w){const D=await dict(),r=D&&lookup(D,w);if(r)return r;try{const t=(await get("https://api.mymemory.translated.net/get?langpair=en%7Cru&q="+encodeURIComponent(w))).responseData?.translatedText||"";return/[а-яё]/i.test(t)?{ru:[t.toLowerCase()],base:w.toLowerCase()}:null}catch{return null}},
 forms,
 find(t){window.open("https://www.google.com/search?q="+encodeURIComponent(t+" article in English for B2 learners"),"_blank")},
 init(){const c=$("setup");
  if(!standalone&&/iPhone|iPad|Android/.test(navigator.userAgent)){c.hidden=false;c.innerHTML='<h3>Поставь на экран «Домой»</h3><p style="margin-top:8px">Нажми «Поделиться» (квадрат со стрелкой) в Safari, выбери «На экран "Домой"» и открой приложение с новой иконки. Записи вноси уже там: у иконки своя память, отдельная от Safari.</p>'}
  else if(!localStorage.getItem("started")){c.hidden=false;c.innerHTML='<h3>Первый запуск</h3><p style="margin:8px 0 14px">Чтобы перенести записи из Claude, открой там «Моё» и нажми «Скопировать всё». Потом вернись сюда.</p><div class="row"><button class="go" id="suI">Вставить записи</button><button id="suX">Начать с чистого листа</button></div>';
   const done=()=>{localStorage.setItem("started","1");c.hidden=true};$("suX").onclick=done;$("suI").onclick=async()=>{if(await askRestore())done()}}
  if(navigator.canShare){$("bkF").hidden=false;$("bkF").onclick=async()=>{const f=new File([backup()],`grow-${today}.txt`,{type:"text/plain"});try{await navigator.share({files:[f]})}catch(e){if(e.name!="AbortError")say("Не удалось сохранить файл")}}}
  document.addEventListener("visibilitychange",()=>{if(!document.hidden){if(key()!=today&&!noteDirty){today=key();draw()}clock();article()}});
  navigator.storage?.persist?.();initSync();article()}};
if("serviceWorker"in navigator&&location.protocol!="file:")navigator.serviceWorker.register("sw.js");
