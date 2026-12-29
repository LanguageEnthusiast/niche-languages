// Lengua de la app: español, que es la que va escrita en el código, o inglés. Se elige con el botón de la pantalla principal
// T`Palabra nueva` devuelve el texto tal cual en español; en inglés lo busca en app/en.json, con {} donde iba cada valor
import {general} from './progreso.js';
const pide=u=>fetch(u,{cache:'no-cache'}).then(r=>{if(!r.ok)throw Error('No se encuentra '+u);return r.json()});
export const EN=general().lengua==='en',faltan=new Set;
const D=EN?await pide('app/en.json').catch(()=>({})):{};
export function T(s,...v){const k=s.join('{}'),x=D[k];if(!EN||x==null){if(EN)faltan.add(k);return s.reduce((a,p,i)=>a+v[i-1]+p)}
 let n=0;return x.replace(/\{(\d*)\}/g,(_,i)=>v[i===''?n++:+i])}
// cursos que hay en inglés, con su nombre y dónde se habla: idiomas/en.json. En inglés solo se ven esos
export async function enLengua(indice){if(!EN)return indice;const N=await pide('idiomas/en.json');return indice.filter(I=>N[I.codigo]).map(I=>({...I,...N[I.codigo]}))}
// contenido de un curso: idiomas/<codigo>/en.json lleva solo lo que cambia, en el mismo orden que el original
export const enCurso=async c=>EN?pide(`idiomas/${c}/en.json`):null;
// la pronunciación es la última casilla si la fila la tiene; si no, va en la segunda. Sin ella se queda la segunda línea del original
const fila=(x,[es,lee,nota,letras],s,l,n)=>{const y=[...x];y[s]=es;if(lee)y[x[l]?l:1]=lee;if(n)y[n]=nota||'';if(letras)y[3]=letras;return y};
// la séptima casilla guarda la lectura española, que dice si la palabra es difícil de leer
const palabra=(x,e)=>{const y=fila(x,e,2,5,4);y[6]=x[1];return y},frase=(x,e)=>fila(x,e,2,4),verso=(x,[es,lee,g])=>{const y=fila(x,[es,lee],2,4);if(x[3])y[3]=x[3].map((z,i)=>[z[0],g[i][1]||z[1],g[i][0]]);return y};
const texto=(u,e)=>u.x&&{x:u.x.map((y,i)=>verso(y,e.x[i])),q:e.q};
export const enLecciones=({niveles:n,lecciones:l},E)=>!E?{niveles:n,lecciones:l}:{niveles:n.map((x,i)=>[x[0],...E.niveles[i],x[3]]),lecciones:l.map((u,k)=>{const e=E.lecciones[k];
 return{...u,n:e.n||u.n,...Object.fromEntries(['w','f'].filter(c=>u[c]).map(c=>[c,u[c].map((x,i)=>palabra(x,e[c][i]))])),...(u.p&&{p:u.p.map((x,i)=>frase(x,e.p[i]))}),...(u.g&&{g:[...e.g,u.g[2]]}),...texto(u,e)}})};
export const enPoemas=(p,E)=>!E?.poemas?p:{titulo:E.poemas.titulo||p.titulo,texto:E.poemas.texto,poemas:p.poemas.map((x,k)=>{const e=E.poemas.poemas[k];return{...x,...e,v:x.v.map((y,i)=>verso(y,e.v[i]))}})};
export const enLecturas=(r,E)=>!E?.lecturas?r:r.map((x,k)=>{const e=E.lecturas[k];return{...x,n:e.n||x.n,...texto(x,e)}});
export const enAlfabeto=(a,E)=>!E?.alfabeto?a:{...a,texto:E.alfabeto.texto,letras:a.letras.map((l,i)=>{const [n,s,x]=E.alfabeto.letras[i];return[l[0],n||l[1],s||l[2],x,l[4]]}),grupos:a.grupos.map((g,i)=>[g[0],g[1],E.alfabeto.grupos[i]]),ejemplos:(a.ejemplos||[]).map((x,i)=>[x[0],x[1],E.alfabeto.ejemplos[i]]),aclaraciones:E.alfabeto.aclaraciones||{}};
// textos fijos de index.html: los sueltos se buscan en el mismo diccionario; los que llevan enlaces dentro, enteros, por su id (#comun)
if(EN){document.documentElement.lang='en';document.querySelectorAll('[data-lengua]').forEach(e=>{if(D['#'+e.id])e.innerHTML=D['#'+e.id]});
 const w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);while(w.nextNode()){const n=w.currentNode,k=n.data.trim();if(k&&!n.parentElement.closest('script,style,[data-lengua]')){if(D[k])n.data=n.data.replace(k,()=>D[k]);else if(/\p{L}{3}/u.test(k)&&k!=='Niche Languages')faltan.add(k)}}
 for(const a of['placeholder','aria-label','title'])document.querySelectorAll(`[${a}]`).forEach(e=>{const k=e.getAttribute(a);if(D[k])e.setAttribute(a,D[k]);else if(k)faltan.add(k)})}
