/* статьи английской Википедии по темам, близким к IELTS Reading */
export const TOPICS={
"Образование":"Bilingual education|Montessori education|Homeschooling|Education in Finland|Critical thinking|Reading comprehension|Second-language acquisition|Active learning|Boarding school|Distance education|Literacy|Mentorship|Educational technology|Problem-based learning|Growth mindset|Early childhood education|Flipped classroom|Class size|Homework|Lifelong learning|Teacher|Student engagement|Study skills",
"Психология":"Motivation|Memory|Sleep|Placebo|Procrastination|Emotional intelligence|Attention span|Habit|Cognitive bias|Forgetting curve|Delayed gratification|Stress management|Adolescence|Creativity|Mindfulness|Empathy|Decision-making|Body language|Dream|Bystander effect|Flow (psychology)|Laughter|Loneliness|Self-esteem",
"Наука":"Artificial intelligence in education|History of timekeeping devices|Printing press|Bioluminescence|Renewable energy|Space debris|Vaccine|Color blindness|Tsunami|Antikythera mechanism|History of paper|Penicillin|Memory consolidation|Geothermal energy|Volcano|Biomimetics|History of the bicycle|Radiocarbon dating|Robotics|Satellite navigation|Handedness|Glass|Ocean exploration|Optical illusion",
"Природа":"Honey bee|Bird migration|Coral reef|Migration (ecology)|Tardigrade|Snow leopard|Elephant cognition|Rainforest|Desertification|Aral Sea|Mangrove|Whale vocalization|Seed bank|Wildfire|Permafrost|Octopus|Glacier|Invasive species|Urban wildlife|Bamboo|Pollination|Reforestation|Lake Baikal|Animal communication",
"Общество":"Urbanization|Tourism|Fast fashion|Food waste|Gross National Happiness|Work–life balance|Remote work|Globalization|Social media|Public library|Volunteering|Endangered language|Ageing|Microfinance|Sharing economy|Traffic congestion|Ecotourism|Consumerism|Four-day workweek|Digital divide|Minimalism|Coffee culture|Vertical farming|Street food",
"История и места":"Silk Road|Nomad|History of tea|Penang|Kuala Lumpur|Malacca City|Great Wall of China|Machu Picchu|Terracotta Army|Yurt|Domestication of the horse|Batik|Library of Alexandria|Angkor Wat|Petra|History of chocolate|Venice|Peranakan Chinese|Samarkand|Astana|Easter Island|Stonehenge|Pompeii|History of writing"};
export const ALL=Object.entries(TOPICS).flatMap(([k,v])=>v.split("|").map(t=>[t,k]));
const SKIP=/^(see also|references|notes|further reading|external links|bibliography|sources|citations|gallery|footnotes|in popular culture|works cited|explanatory notes|notes and references)$/i;
export const words=t=>(t.match(/[A-Za-z][A-Za-z'’-]*/g)||[]).length;
/* 700–950 слов: вступление и целые абзацы по порядку, заголовки строками «## » */
export function cut(x,min=700,max=950){const out=[];let n=0,h="",skip=0;
 for(let l of x.split("\n")){l=l.trim();const m=l.match(/^(={2,})\s*(.+?)\s*\1$/);if(m){if(m[1].length==2)skip=SKIP.test(m[2]);h=m[2];continue}
  if(skip||!l||/\\displaystyle|\{\\/.test(l))continue;l=l.replace(/\s*\(\s*[;,]?\s*\)/g,"").replace(/\(\s*[;,]\s*/g,"(").replace(/\s{2,}/g," ");const w=words(l);if(w<25||!/[.!?]["”')]?$/.test(l))continue;
  if(n>=min)break;let p=l;if(n+w>max){const s=l.split(/(?<=[.!?])\s+(?=[A-Z])/);p="";for(const q of s){if(n+words(p+" "+q)>max)break;p+=(p?" ":"")+q}if(!p)break}
  if(h&&out.length)out.push("## "+h);h="";out.push(p);n+=words(p);if(p!=l)break}
 return{text:out.join("\n\n"),n}}
