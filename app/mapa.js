// Mapa del mundo con una bolita por idioma. El sitio de cada una (punto) está en idiomas/indice.json, y su ficha, en idiomas/<codigo>/info.json
import {$,json} from './motor.js';
import {aviso} from './creditos.js';
import {T,enCurso} from './lengua.js';
// Mercator: 2000 unidades de ancho para los 360 grados, con el corte en 169° oeste, igual que en mundo.svg
const X=o=>((o-11+540)%360-180)/360*2000+1000,Y=a=>-Math.log(Math.tan(Math.PI/4+a*Math.PI/360))*1000/Math.PI,ARR=Y(78),ABA=Y(-56),MIN=70;
let L=[],TODO=[],vista={},v={x:0,y:0,w:2000},listo,ZN={},luz='';
const geo=$('geo'),alto=()=>v.w*geo.clientHeight/geo.clientWidth;
function encaja(){const r=geo.clientHeight/geo.clientWidth;v.w=Math.max(MIN,Math.min(v.w,Math.max(2000,(ABA-ARR)/r)));const h=v.w*r;
 v.x=v.w>2000?1000-v.w/2:Math.max(0,Math.min(v.x,2000-v.w));v.y=h>ABA-ARR?(ARR+ABA-h)/2:Math.max(ARR,Math.min(v.y,ABA-h))}
// encuadra unos idiomas, con margen para las bolitas y sus nombres
function ve(l,min=MIN){const xs=l.map(I=>X(I.punto[1])),ys=l.map(I=>Y(I.punto[0])),r=geo.clientHeight/geo.clientWidth,a=Math.min(...xs),b=Math.max(...xs),c=Math.min(...ys),d=Math.max(...ys);
 v.w=Math.max(min,(b-a)*1.3,(d-c)*1.5/r);v.x=(a+b)/2-v.w/2;v.y=(c+d)/2-v.w*r/2;encaja();pinta()}
// f<1 acerca. El punto px,py de la pantalla se queda donde está
function zoom(f,px=geo.clientWidth/2,py=geo.clientHeight/2){const a=px/geo.clientWidth,b=py/geo.clientHeight,x=v.x+a*v.w,y=v.y+b*alto();v.w*=f;encaja();v.x=x-a*v.w;v.y=y-b*alto();encaja();pinta()}
function mueve(dx,dy){v.x-=dx/geo.clientWidth*v.w;v.y-=dy/geo.clientHeight*alto();encaja();pinta()}

const bandera=I=>I.bandera?`<img class="bola" src="banderas/${I.bandera}.svg" alt="" draggable="false">`:`<span class="bola sin">${I.codigo.slice(0,3)}</span>`;
function pinta(){const W=geo.clientWidth,H=geo.clientHeight,ancho=W>700,choca=(a,b)=>ancho?Math.abs(a.x-b.x)<86&&Math.abs(a.y-b.y)<70:Math.hypot(a.x-b.x,a.y-b.y)<50;
 geo.querySelector('svg')?.setAttribute('viewBox',`${v.x} ${v.y} ${v.w} ${alto()}`);
 let G=L.map(I=>({l:[I],x:(X(I.punto[1])-v.x)/v.w*W,y:(Y(I.punto[0])-v.y)/alto()*H}));
 // las que se pisarían se juntan en un número; con el mapa ya al máximo, se ponen en fila
 for(let i=0;i<G.length;i++)for(let j=i+1;j<G.length;j++)if(choca(G[i],G[j])){const a=G[i],b=G[j],n=a.l.length,m=b.l.length;G.splice(j,1);G[i]={l:[...a.l,...b.l],x:(a.x*n+b.x*m)/(n+m),y:(a.y*n+b.y*m)/(n+m)};i=-1;break}
 if(v.w<=MIN+.1)G=G.flatMap(g=>g.l.map((I,i)=>({l:[I],x:g.x+(i-(g.l.length-1)/2)*(ancho?90:52),y:g.y})));
 const foco=document.activeElement?.dataset?.id;
 $('pines').innerHTML=G.filter(g=>g.x>-20&&g.x<W+20&&g.y>-20&&g.y<H+20).map(({l,x,y})=>l.length>1?`<button class="pin" data-id="${l.map(I=>I.codigo)}" data-grupo style="left:${x.toFixed(1)}px;top:${y.toFixed(1)}px" aria-label="${T`${l.length} idiomas juntos: ${l.map(I=>I.nombre).join(', ')}. Acercar`}"><span class="bola num">${l.length}</span></button>`
  :`<button class="pin" data-id="${l[0].codigo}" style="left:${x.toFixed(1)}px;top:${y.toFixed(1)}px" aria-label="${l[0].nombre}">${bandera(l[0])}<span class="rot">${l[0].nombre}</span></button>`).join('');
 if(foco)$('pines').querySelector(`[data-id="${foco}"]`)?.focus({preventScroll:true});
 // tras mover o acercar, la bolita bajo el ratón puede ser otra o ninguna
 if(luz&&!$('pines').querySelector(`[data-id="${luz}"]`))ilumina('')}

// la zona donde se habla la lengua se ilumina al pasar por su bolita o al llegar a ella con el teclado. En un grupo, las de todas
function ilumina(id){if(id===luz)return;luz=id;const g=geo.querySelector('.zonas');if(g)g.innerHTML=id.split(',').filter(c=>ZN[c]).map(c=>`<path class="zona${ZN[c].rayas?' rayas':''}" d="${ZN[c].d}"/>`).join('')}
const deBola=e=>e.target.closest?.('.pin')?.dataset.id,enfocada=()=>document.activeElement?.closest?.('.pin')?.dataset.id||'';
geo.addEventListener('pointerover',e=>{if(!dedos.size)ilumina(deBola(e)||enfocada())});
geo.addEventListener('pointerleave',()=>ilumina(enfocada()));
geo.addEventListener('focusin',e=>ilumina(deBola(e)||''));
geo.addEventListener('focusout',e=>{if(!e.relatedTarget?.closest?.('.pin')&&!geo.querySelector('.pin:hover'))ilumina('')});

async function ficha(I){const d=$('ficha'),lengua=t=>`<bdi lang="${I.codigo}" dir="${I.dir}">${t}</bdi>`;
 const cab=`<div class="fcab">${bandera(I)}<div><h2 id="fnom">${I.nombre}</h2><p class="prop">${lengua(I.propio)}</p></div><button class="fx" data-cierra aria-label="${T`Cerrar`}"><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M5 5l14 14M19 5L5 19"/></svg></button></div>${I.donde?`<p>${I.historica?T`Se hablaba en ${I.donde}.`:T`Se habla en ${I.donde}.`}</p>`:''}`,pie=`<a class="seguir" href="#${I.codigo}">${T`Ir al curso`}</a>`;
 d.dataset.codigo=I.codigo;d.innerHTML=cab+`<p>${T`Cargando…`}</p>`+pie;if(!d.open)d.showModal();d.scrollTop=0;
 let c;try{const F={...await json(`idiomas/${I.codigo}/info.json`),...(await enCurso(I.codigo))?.info};
  c=`<h3>${T`Familia`}</h3><p class="fam2">${F.familia.map(x=>`<span>${x}</span>`).join('<i aria-hidden="true">›</i>')}</p><h3>${T`Hablantes`}</h3><p class="cuantos">${F.hablantes}</p><p>${F.detalle}</p><h3>${T`Un poco de historia`}</h3>${F.historia.map(p=>`<p>${p}</p>`).join('')}${pie}<h3>${T`De dónde sale`}</h3><ul>${F.fuentes.map(([t,u])=>`<li><a href="${u}" target="_blank" rel="noopener noreferrer">${t}</a></li>`).join('')}</ul><p class="nota">${aviso(I)} <a href="#creditos/${I.codigo}">${T`Ver las fuentes del curso`}</a></p>`}
 catch{c=`<p>${T`No se ha podido cargar la ficha de este idioma.`}</p>`+pie}
 if(d.open&&d.dataset.codigo===I.codigo)d.innerHTML=cab+c}

// arrastrar con un dedo o con el ratón; con dos dedos, además, acercar y alejar
const dedos=new Map;let movido=false;
geo.addEventListener('pointerdown',e=>{if(e.button||e.target.closest('.zz'))return;dedos.set(e.pointerId,{x:e.clientX,y:e.clientY});if(dedos.size===1)movido=false});
geo.addEventListener('pointermove',e=>{const a=dedos.get(e.pointerId);if(!a)return;const b={x:e.clientX,y:e.clientY};
 if(!movido&&dedos.size===1&&Math.hypot(b.x-a.x,b.y-a.y)<6)return;movido=true;geo.setPointerCapture(e.pointerId);geo.classList.add('mueve');
 if(dedos.size===1)mueve(b.x-a.x,b.y-a.y);
 else{const o=[...dedos].find(([i])=>i!==e.pointerId)[1],R=geo.getBoundingClientRect(),d0=Math.hypot(a.x-o.x,a.y-o.y),d1=Math.hypot(b.x-o.x,b.y-o.y);mueve((b.x-a.x)/2,(b.y-a.y)/2);if(d0>10&&d1>10)zoom(d0/d1,(b.x+o.x)/2-R.left,(b.y+o.y)/2-R.top)}
 dedos.set(e.pointerId,b)});
for(const t of['pointerup','pointercancel'])geo.addEventListener(t,e=>{dedos.delete(e.pointerId);if(!dedos.size)geo.classList.remove('mueve')});
geo.addEventListener('wheel',e=>{e.preventDefault();const R=geo.getBoundingClientRect();zoom(Math.exp(Math.max(-60,Math.min(60,e.deltaY))*.004),e.clientX-R.left,e.clientY-R.top)},{passive:false});
geo.addEventListener('keydown',e=>{const p=80,m={ArrowLeft:[p,0],ArrowRight:[-p,0],ArrowUp:[0,p],ArrowDown:[0,-p]}[e.key];if(m){e.preventDefault();mueve(...m)}else if(e.key==='+')zoom(.6);else if(e.key==='-')zoom(1/.6)});
geo.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if('zoom' in b.dataset)return zoom(+b.dataset.zoom);if('todos' in b.dataset)return ve(L,500);
 const l=b.dataset.id.split(',').map(c=>L.find(I=>I.codigo===c));// al abrir un grupo se deja ver algo de alrededor, si basta para separarlo
 if('grupo' in b.dataset){ve(l,190);if($('pines').querySelector(`[data-id="${b.dataset.id}"]`))ve(l);$('pines').querySelector(`[data-id*="${l[0].codigo}"]`)?.focus({preventScroll:true})}else ficha(l[0])});
$('ficha').addEventListener('click',e=>{if(e.target===e.currentTarget||e.target.closest('[data-cierra],.seguir'))e.currentTarget.close()});
let an=0;new ResizeObserver(()=>{if(!geo.clientWidth||geo.clientWidth===an)return;an=geo.clientWidth;ve(L,500)}).observe(geo);

// vivas o muertas, según el botón
function elige(){L=TODO.filter(I=>!!I.historica===vista.muertas);const b=$('mapamuertas');b.hidden=!TODO.some(I=>I.historica);b.ariaPressed=String(vista.muertas);if(L.length)ve(L,500);else pinta()}
$('mapamuertas').addEventListener('click',()=>{vista.muertas=!vista.muertas;elige()});

export async function mapa(indice,v0){TODO=indice.filter(I=>I.punto);vista=v0;
 listo??=fetch('app/mundo.svg').then(r=>{if(!r.ok)throw Error('No se encuentra el mapa');return r.text()}).then(t=>{geo.insertAdjacentHTML('afterbegin',t);const s=geo.querySelector('svg');s.setAttribute('preserveAspectRatio','none');s.setAttribute('aria-hidden','true');
  // las zonas van entre la tierra y las fronteras, recortadas con la costa
  s.insertAdjacentHTML('afterbegin',`<defs><clipPath id="costa"><path d="${s.querySelector('.tierra').getAttribute('d')}" clip-rule="evenodd"/></clipPath><pattern id="rayas" width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><path d="M0 0h2.6v5H0z"/></pattern></defs>`);
  s.querySelector('.tierra').insertAdjacentHTML('afterend','<g class="zonas" clip-path="url(#costa)"></g>');
  return json('app/zonas.json').then(z=>{ZN=z}).catch(e=>console.error(e))}).catch(e=>{listo=null;console.error(e)});
 elige();await listo;pinta()}
