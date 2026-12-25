import {DB} from "./config.js";import {canon,merge3,union} from "./merge.js";
const $=i=>document.getElementById(i),SKIP=["feed"],read=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))??d}catch{return d}},keep=(k,v)=>localStorage.setItem(k,JSON.stringify(v));
let ses=read("sync-user",null),st=read("sync-state",{at:"",out:{}}),busy=null,again=false,timer,note="";
const saveS=()=>keep("my-path",S),saveSt=()=>keep("sync-state",st);
const on=()=>!!DB.url;
async function call(path,opt={},auth=true){const c=new AbortController(),t=setTimeout(()=>c.abort(),20000);try{const r=await fetch(DB.url+path,{...opt,signal:c.signal,headers:{apikey:DB.key,"Content-Type":"application/json",...(auth?{Authorization:"Bearer "+ses.token}:{}),...opt.headers}});const x=await r.text(),j=x?JSON.parse(x):null;if(!r.ok)throw Object.assign(Error(j?.error_code||j?.code||r.status),{status:r.status,code:j?.error_code||j?.error});return j}finally{clearTimeout(t)}}
const setSes=j=>{ses={token:j.access_token,refresh:j.refresh_token,till:Date.now()+(j.expires_in-90)*1e3,id:j.user.id,email:j.user.email};keep("sync-user",ses)};
const login=(grant,b)=>call("/auth/v1/token?grant_type="+grant,{method:"POST",body:JSON.stringify(b)},false);
async function fresh(force){if(!force&&Date.now()<ses.till)return;try{setSes(await login("refresh_token",{refresh_token:ses.refresh}))}catch(e){if(e.status>=400&&e.status<500&&e.status!=429){ses.lost=true;keep("sync-user",ses)}throw e}}
/* put сообщает о каждой правке до её записи */
export function touched(l,id,before){if(!on()||SKIP.includes(l))return;const k=l+"/"+id,o=st.out[k];st.out[k]=o?{...o,n:o.n+1}:{b:before??null,n:1};saveSt();if(ses&&!ses.lost){clearTimeout(timer);timer=setTimeout(sync,1200)}}
function apply(rows){let ch=false;for(const{list:l,id,data}of rows){if(!LISTS.includes(l)||SKIP.includes(l))continue;const k=l+"/"+id,o=st.out[k],mine=S[l][id];let v=data;
  if(o){if(o.first)v=data&&mine?union(mine,data):data;else if(data&&mine)v=o.b?merge3(o.b,mine,data):union(mine,data);else v=mine??null;
   if(canon(v??null)==canon(data??null))delete st.out[k];else st.out[k]={b:data,n:o.n+1}}
  if(canon(v??null)==canon(mine??null))continue;ch=true;S[l]={...S[l]};if(v)S[l][id]=v;else delete S[l][id]}
 if(ch){saveS();draw()}}
async function pull(){let from=st.at?new Date(new Date(st.at)-15000).toISOString():"1970-01-01T00:00:00Z";for(;;){const r=await call(`/rest/v1/records?select=list,id,data,updated_at&updated_at=gt.${encodeURIComponent(from)}&order=updated_at.asc&limit=500`);apply(r);if(r.length)from=st.at=r[r.length-1].updated_at;saveSt();if(r.length<500)return}}
async function push(){const ks=Object.keys(st.out);for(let i=0;i<ks.length;i+=100){const part=ks.slice(i,i+100).filter(k=>st.out[k]).map(k=>{const j=k.indexOf("/"),l=k.slice(0,j),id=k.slice(j+1);return{k,n:st.out[k].n,row:{user_id:ses.id,list:l,id,data:S[l][id]??null}}});if(!part.length)continue;const body=JSON.stringify(part.map(p=>p.row));
  await call("/rest/v1/records?on_conflict=user_id,list,id",{method:"POST",body,headers:{Prefer:"resolution=merge-duplicates,return=minimal"}});
  JSON.parse(body).forEach((row,x)=>{const{k,n}=part[x];if(st.out[k]?.n==n)delete st.out[k];else if(st.out[k])st.out[k]={b:row.data,n:st.out[k].n}});saveSt()}}
export function sync(){if(!on()||!ses||ses.lost)return Promise.resolve();if(busy){again=true;return busy}
 return busy=(async()=>{try{await fresh();try{await pull()}catch(e){if(e.status!=401)throw e;await fresh(true);await pull()}await push();note=""}catch(e){note=ses?.lost?"":navigator.onLine===false||!e.status?"Нет связи. Записи сохранены здесь и уйдут позже.":"Облако не ответило ("+(e.code||e.status)+"). Попробую ещё раз."}finally{busy=null;show();if(again){again=false;clearTimeout(timer);timer=setTimeout(sync,300)}}})()}
function show(){if(!on())return;const n=Object.keys(st.out).length,t=!ses?"Выключена. Войди на каждом устройстве, и записи станут общими.":ses.lost?"Вход устарел. Войди ещё раз, записи на месте.":note||(n?`Отправляю: ${n}`:"Включена. Записи одинаковые на всех твоих устройствах.");
 $("syT").textContent=t;$("syIn").hidden=!!ses&&!ses.lost;$("syOut").hidden=$("syNow").hidden=!ses||!!ses.lost;$("sync").textContent=ses?t:"Записи хранятся только на этом устройстве."}
export function initSync(){if(!on())return;
 /* после обновления с новыми видами записей перечитываем облако целиком */
 if(st.lists!=LISTS.length){st.at="";st.lists=LISTS.length;saveSt()}
 $("syS").hidden=false;show();
 $("syIn").onclick=async()=>{const v=await ask("Вход",[["email","Почта","email","req"],["password","Пароль","password","req"]],{email:ses?.email||""});if(!v)return;$("syT").textContent="Вхожу…";const was=ses?.id;
  try{setSes(await login("password",{email:v.email.trim(),password:v.password}))}catch(e){show();return say(e.code=="invalid_credentials"||e.status==400?"Почта или пароль не подходят":e.status?"Не получилось войти ("+(e.code||e.status)+")":"Нет связи с облаком")}
  if(was!=ses.id){st={at:"",out:{},lists:LISTS.length};for(const l of LISTS)if(!SKIP.includes(l))for(const id in S[l])st.out[l+"/"+id]={b:null,n:1,first:true};saveSt()}
  $("syT").textContent="Собираю записи…";await sync();if(!note)say("Синхронизация включена");localStorage.setItem("started","1");$("setup").hidden=true};
 $("syNow").onclick=async()=>{await sync();say(note||"Всё свежее")};
 $("syOut").onclick=async()=>{await sync();if(Object.keys(st.out).length)return say("Есть неотправленные записи. Подключись к интернету и попробуй снова.");call("/auth/v1/logout?scope=local",{method:"POST"}).catch(()=>{});ses=null;st={at:"",out:{},lists:LISTS.length};localStorage.removeItem("sync-user");saveSt();show();say("Выход выполнен. Записи на этом устройстве остались.")};
 document.addEventListener("visibilitychange",()=>{clearTimeout(timer);sync()});addEventListener("online",sync);setInterval(()=>{if(!document.hidden)sync()},10000);sync()}
