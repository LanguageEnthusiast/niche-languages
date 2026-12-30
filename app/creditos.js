// Créditos: con #creditos se ven las fuentes de toda la app, y con #creditos/fa, abiertas por ese curso.
// Las de cada curso son su FUENTES.md, el mismo archivo que se mantiene al hacerlo: aquí no se copia nada. En inglés van en `creditos`, dentro de su en.json
import {$} from './motor.js';
import {T,EN,enCurso} from './lengua.js';
const limpia=s=>s.replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
// del Markdown, solo lo que usan esos archivos: enlaces, negrita, cursiva y código. La dirección puede llevar un par de paréntesis
const linea=s=>limpia(s).split(/(\[[^\]]+\]\(https?:\/\/(?:[^()\s]|\([^()\s]*\))+\))/).map((x,i)=>{
 if(i%2){const [,t,u]=x.match(/^\[([^\]]+)\]\((.+)\)$/);return`<a href="${u}" target="_blank" rel="noopener noreferrer">${t}</a>`}
 return x.replace(/`([^`]+)`/g,'$1').replace(/\*\*([^*]+)\*\*/g,'<strong>$1</strong>').replace(/\*([^*\s][^*]*)\*/g,'<em>$1</em>')}).join('');
function bloques(t){let o='',l=false;const cierra=()=>{if(l)o+='</ul>';l=false};
 for(const x of t.split(/\r?\n/)){const s=x.trim();
  if(s.startsWith('- ')){if(!l)o+='<ul>';l=true;o+=`<li>${linea(s.slice(2))}</li>`}
  else{cierra();if(s.startsWith('## '))o+=`<h4>${linea(s.slice(3))}</h4>`;else if(s&&!s.startsWith('# '))o+=`<p>${linea(s)}</p>`}}
 cierra();return o}
// el principio cuenta de dónde sale el curso; desde el primer «##» va la lista de frases, que es larga
function fuentes(t){const i=t.search(/^## /m),cab=i<0?t:t.slice(0,i),resto=i<0?'':t.slice(i),n=(resto.match(/^- /gm)||[]).length;
 return bloques(cab)+(n?`<details class="frases"><summary>${T`De dónde sale cada frase (${n})`}</summary>${bloques(resto)}</details>`:'')}

// quién ha hecho el curso y si lo ha revisado alguien: revisado, en idiomas/indice.json, es el nombre de quien lo haya hecho
export const aviso=I=>I.revisado&&!EN?T`Este curso lo ha escrito una inteligencia artificial, Claude, y lo ha revisado ${limpia(I.revisado)}.`
 :I.historica||I.inventada?T`Este curso lo ha escrito una inteligencia artificial, Claude, y no lo ha revisado ningún especialista. Puede tener errores.`:T`Este curso lo ha escrito una inteligencia artificial, Claude, y no lo ha revisado ningún hablante. Puede tener errores.`;

async function abre(d){const c=d.querySelector('.cuerpo');if(c.dataset.listo)return;c.dataset.listo='1';
 try{let t;if(EN)t=(await enCurso(d.dataset.codigo)).creditos;else{const r=await fetch(`idiomas/${d.dataset.codigo}/FUENTES.md`,{cache:'no-cache'});if(!r.ok)throw Error('No se encuentran las fuentes');t=await r.text()}
  c.querySelector('.carga').outerHTML=fuentes(t)}
 catch(e){delete c.dataset.listo;c.querySelector('.carga').textContent=T`No se han podido cargar las fuentes de este curso.`;console.error(e)}}
export function creditos(indice,codigo){
 $('cursos').innerHTML=[...indice].sort((a,b)=>a.nombre.localeCompare(b.nombre,EN?'en':'es')).map(I=>`<details class="curso-cr" id="cr-${I.codigo}" data-codigo="${I.codigo}"><summary>${I.nombre}</summary><div class="cuerpo"><p>${aviso(I)}</p><p class="carga">${T`Cargando…`}</p></div></details>`).join('');
 $('cursos').querySelectorAll('.curso-cr').forEach(d=>d.addEventListener('toggle',()=>d.open&&abre(d)));
 const d=codigo&&$('cr-'+codigo);if(d){d.open=true;d.scrollIntoView();d.querySelector('summary').focus({preventScroll:true})}else scrollTo(0,0)}
