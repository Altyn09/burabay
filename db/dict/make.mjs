/* Собирает static/dict-*.json из npm-пакета @langle/en-ru (CC BY-SA 4.0). Запуск: node db/dict/make.mjs <папка package> */
import fs from "fs";import crypto from "crypto";
const P=process.argv[2]+"/",out={},ok=/^[a-z][a-z'-]*$/i;
const POS={noun:"n",verb:"v",adjective:"a",adverb:"r"};
const add=(w,e,cap)=>{const s=[],seen=new Set();for(const[p,ru]of e[0]){const t=String(ru).split(", ").slice(0,2).join(", ").toLowerCase();if(!/[а-яё]/i.test(t)||t.length>48||seen.has(t))continue;seen.add(t);s.push((POS[p]||"o")+(cap?String(ru).split(", ")[0]:t));if(s.length==5)break}if(s.length)out[w]=s.join("|")};
const rd=f=>JSON.parse(fs.readFileSync(P+f,"utf8"));
for(const f of fs.readdirSync(P).filter(f=>/^capital.*json$/.test(f)))for(const[w,e]of Object.entries(rd(f)))if(ok.test(w)&&w.length>2&&!e[1]&&w.toUpperCase()!=w)add(w,e,1);
for(const f of fs.readdirSync(P).filter(f=>/^dict-.*json$/.test(f)))for(const[w,e]of Object.entries(rd(f)))if(ok.test(w))add(w,e);
Object.assign(out,JSON.parse(fs.readFileSync(new URL("./fix.json",import.meta.url),"utf8")));
const t=JSON.stringify(out),h=crypto.createHash("sha1").update(t).digest("hex").slice(0,8);for(const f of fs.readdirSync("static"))if(/^dict-/.test(f))fs.rmSync("static/"+f);fs.writeFileSync(`static/dict-${h}.json`,t);console.log(Object.keys(out).length,t.length);
