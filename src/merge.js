/* правила слияния двух версий одной записи; base — версия до местных правок */
export const canon=o=>JSON.stringify(o,(k,v)=>v&&typeof v=="object"&&!Array.isArray(v)?Object.fromEntries(Object.entries(v).sort(([a],[b])=>a<b?-1:1)):v);
const eq=(a,b)=>canon(a??null)===canon(b??null),obj=v=>v&&typeof v=="object"&&!Array.isArray(v),uni=(a,b)=>[...new Set([...(a||[]),...(b||[])])].sort((x,y)=>x-y);
/* изменённое здесь побеждает, остальное берём из облака */
export function merge3(base,mine,cloud){if(!mine||!cloud)return mine;const r={...cloud};for(const k of new Set([...Object.keys(mine),...Object.keys(base)])){if(eq(mine[k],base[k]))continue;r[k]=k=="hours"?uni(mine[k],cloud[k]):obj(mine[k])&&obj(cloud[k])?merge3(obj(base[k])?base[k]:{},mine[k],cloud[k]):mine[k]}return r}
/* общей версии не было (первый вход): ничего не теряем, при споре верим облаку */
export function union(mine,cloud){const r={...mine,...cloud};for(const k in mine){const a=mine[k],b=cloud[k];if(k=="hours")r[k]=uni(a,b);else if(k=="text"&&a&&b&&a!=b)r[k]=b.includes(a)?b:a.includes(b)?a:b+"\n"+a;else if(obj(a)&&obj(b))r[k]=union(a,b);else if(!b&&a)r[k]=a}return r}
