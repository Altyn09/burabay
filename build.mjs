import {build} from "esbuild";import fs from "fs";import crypto from "crypto";
const o="docs";fs.rmSync(o,{recursive:true,force:true});fs.mkdirSync(o);
for(const f of["style.css","data.js","app.js","grow.js","week.js","tests.js","focus.js","today.js","speak.js","hub.js"])fs.copyFileSync("web/"+f,o+"/"+f);
fs.cpSync("static",o,{recursive:true});fs.writeFileSync(o+"/.nojekyll","");
const DF=fs.readdirSync("static").find(f=>/^dict-/.test(f));
await build({define:{__DICT__:JSON.stringify(DF)},entryPoints:["src/phone.js"],bundle:true,minify:true,format:"iife",outfile:o+"/phone.js",target:"safari15"});
await build({entryPoints:["src/fonts.css"],bundle:true,minify:true,outfile:o+"/fonts.css",loader:{".woff2":"file"}});
let h=fs.readFileSync("web/index.html","utf8");
h=h.replace(/<link rel="preconnect"[^>]*>\n?/g,"").replace(/<script>addEventListener\("DOMContentLoaded".*?<\/script>\n?/s,"").replace(/<meta name="claude:search"[^>]*>\n?/,"")
.replace('<link rel="stylesheet" href="style.css">','<meta name="robots" content="noindex">\n<meta name="mobile-web-app-capable" content="yes">\n<meta name="apple-mobile-web-app-capable" content="yes">\n<meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">\n<meta name="apple-mobile-web-app-title" content="Grow">\n<link rel="manifest" href="manifest.webmanifest">\n<link rel="apple-touch-icon" href="icon-180.png">\n<link rel="icon" href="icon-192.png">\n<link rel="stylesheet" href="style.css">\n<link rel="stylesheet" href="fonts.css">').replace('<script src="data.js">','<script src="phone.js"></script>\n<script src="data.js">');
if(/googleapis|claude:search/.test(h))throw"лишнее";fs.writeFileSync(o+"/index.html",h);
const F=fs.readdirSync(o).filter(f=>f[0]!="."&&!/vietnamese|extra|^dict-/.test(f)).sort(),V=crypto.createHash("sha1");F.forEach(f=>V.update(fs.readFileSync(o+"/"+f)));
fs.writeFileSync(o+"/sw.js",fs.readFileSync("src/sw.js","utf8").replace("__V__",V.digest("hex").slice(0,8)).replace("__DF__",JSON.stringify(DF)).replace("__F__",JSON.stringify(["./",...F.filter(f=>f!="index.html")])));
