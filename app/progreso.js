// Progreso en localStorage: 'niche-languages' guarda el último idioma usado, cuándo se abrió cada uno ('fechas') el orden de la lista ('orden'), el modo claro u oscuro ('tema') y la lengua de la app ('lengua'), y 'niche-languages/<codigo>', el progreso de cada uno
const B='niche-languages',V=1;
const lee=k=>{try{const d=JSON.parse(localStorage.getItem(k));return d&&typeof d==='object'&&!Array.isArray(d)?d:null}catch{return null}};
const pon=(k,d)=>{try{localStorage.setItem(k,JSON.stringify(d))}catch{}};
export const leer=c=>lee(`${B}/${c}`),guardar=(c,d)=>pon(`${B}/${c}`,{...d,v:V});
export const general=()=>lee(B)||{},usar=c=>pon(B,{...general(),v:V,ultimo:c,fechas:{...general().fechas,[c]:Date.now()}}),ajustar=o=>pon(B,{...general(),v:V,...o});
const CAMPOS=['best','miss','abc','lm','rd','rc'],conAvance=d=>!!d&&CAMPOS.some(k=>Object.keys(d[k]||{}).length);
// copia el progreso de antes de separar los idiomas. El original no se toca, y nunca pisa un progreso nuevo que ya tenga algo
export function migrar(indice){for(const {codigo,progresoAntiguo:k} of indice){if(!k||conAvance(leer(codigo)))continue;const d=lee(k);if(d)guardar(codigo,d)}}
export const hechas=I=>Object.entries(leer(I.codigo)?.best||{}).filter(([k,x])=>+k<I.lecciones&&x!=null).length;
// copia de seguridad con el progreso de todos los idiomas: {"niche-languages":{"v":1,"idiomas":{"fa":{...}}}}. Sin nada que guardar, null
export function copia(indice){const l=indice.map(I=>[I.codigo,leer(I.codigo)]).filter(([,d])=>conAvance(d));return l.length?JSON.stringify({[B]:{v:V,idiomas:Object.fromEntries(l)}}):null}
// suma una copia, o el progreso del artifact {"persa-cero-1":{...}}, al que haya: en cada dato se queda el número más alto. Devuelve los idiomas traídos
export function traer(indice,texto){let t;try{t=JSON.parse(texto)}catch{return[]}
 return indice.filter(({codigo,progresoAntiguo:k})=>{const d=t?.[B]?.idiomas?.[codigo]??(k&&t?.[k]);if(!d||typeof d!=='object')return false;
  const viejo=leer(codigo),n={tl:true,snd:true,...viejo};let hay=false;
  for(const c of CAMPOS){n[c]={...n[c]};for(const [i,x] of Object.entries(d[c]||{}))if(/^\d+$/.test(i)&&Number.isFinite(x)&&x>=0){n[c][i]=Math.max(n[c][i]??0,x);hay=true}}
  if(!conAvance(viejo))for(const c of['tl','snd'])if(typeof d[c]==='boolean')n[c]=d[c];
  delete n.sig;if(hay)guardar(codigo,n);return hay})}
