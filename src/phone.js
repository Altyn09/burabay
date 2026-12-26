import {lookup,forms} from "./dict.js";
/* то, что в версии для Claude делал Claude: озвучка, перевод, статья дня, установка */
import {touched,initSync} from "./sync.js";
const $=i=>document.getElementById(i),standalone=navigator.standalone===true||matchMedia("(display-mode: standalone)").matches;
const synth=window.speechSynthesis;
window.claude={use:async n=>n=="tts"&&synth?{speak:async t=>{synth.cancel();const u=new SpeechSynthesisUtterance(t);u.lang="en-US";u.rate=.95;const v=synth.getVoices().find(v=>/^en[-_](US|GB)/.test(v.lang));if(v)u.voice=v;synth.speak(u)}}:null};
const get=async url=>{const c=new AbortController(),t=setTimeout(()=>c.abort(),10000);try{const r=await fetch(url,{signal:c.signal});if(!r.ok)throw r.status;return await r.json()}finally{clearTimeout(t)}};
async function article(){if(S.feed[today]?.text||!navigator.onLine)return;let a;
 try{const t=(await get(`https://en.wikipedia.org/api/rest_v1/feed/featured/${today.replace(/-/g,"/")}`)).tfa;if(t?.extract?.length>200)a={title:t.titles?.normalized||t.title,url:t.content_urls.mobile.page,why:"Статья дня английской Википедии",text:t.extract,glossary:{}}}catch{}
 if(!a)return;S.feed={...Object.fromEntries(Object.entries(S.feed).sort().slice(-29)),[today]:a};localStorage.setItem("my-path",JSON.stringify(S));draw()}
let DP=null;const dict=()=>DP||(DP=fetch(__DICT__).then(r=>r.ok?r.json():Promise.reject()).catch(()=>{DP=null;return null}));
setTimeout(()=>{fetch(__DICT__).catch(()=>{})},4000);
window.NATIVE={touched,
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
