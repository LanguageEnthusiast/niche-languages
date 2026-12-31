// Pantalla principal y navegación: la dirección sin nada es la lista de idiomas; #fa abre el curso de persa; #mapa, el mapa del mundo (mapa.js), y #creditos, las fuentes (creditos.js)
import {$,json,abrir,vestir} from './motor.js';
import {creditos,aviso} from './creditos.js';
import {T,EN,enLengua} from './lengua.js';
import {novedades} from './novedades.js';
import {migrar,copia,traer,usar,leer,general,ajustar,hechas,racha} from './progreso.js';
const NOMBRE='Niche Languages';
let indice=[],todos=[],ctl; // todos: el registro entero, para el progreso; indice: los que hay en la lengua de la app
// de entrada solo salen las lenguas vivas; el botón de la portada y el del mapa cambian a las muertas (historica). Las inventadas (inventada) van aparte, con su botón, y no salen en el mapa
const vista={muertas:false,inventadas:false},toca=I=>vista.inventadas?!!I.inventada:!I.inventada&&!!I.historica===vista.muertas;

const bandera=I=>I.bandera?`<img class="ban" src="banderas/${I.bandera}.svg" alt="" width="64" height="48">`:`<span class="ban sin" aria-hidden="true">${I.codigo}</span>`;
function tarjeta(I){
 const n=hechas(I),t=I.lecciones;
 return`<li class="tj"${I.donde?` title="${I.historica?T`Se hablaba en ${I.donde}`:T`Se habla en ${I.donde}`}"`:''}>${bandera(I)}<div class="nom"><h2><a href="#${I.codigo}">${I.nombre}</a></h2><p class="prop"><bdi lang="${I.codigo}" dir="${I.dir}">${I.propio}</bdi></p></div>
 <div class="av"><p>${t===1?T`${n} de ${t} lección`:T`${n} de ${t} lecciones`}</p><div class="barra" role="progressbar" aria-label="${T`Lecciones hechas de ${I.nombre}`}" aria-valuemin="0" aria-valuemax="${t}" aria-valuenow="${n}"><i style="width:${n/t*100}%"></i></div></div>
 ${I.donde?`<img class="mapa" src="idiomas/${I.codigo}/mapa.svg" alt="${I.historica?T`Mapa: se hablaba en ${I.donde}`:T`Mapa: se habla en ${I.donde}`}" width="160" height="140">`:''}</li>`}
// órdenes de la lista. recientes: los últimos abiertos; de los que no tienen fecha, primero el último usado y los que ya tengan progreso. nuevos: los últimos del registro
const fecha=I=>general().fechas?.[I.codigo]||(I.codigo===general().ultimo?2:hechas(I)?1:0);
const ORDEN={recientes:l=>l.sort((a,b)=>fecha(b)-fecha(a)),hechas:l=>ORDEN.recientes(l).sort((a,b)=>hechas(b)-hechas(a)),nuevos:l=>l.reverse()};
// buscador: por nombre en español o en la propia lengua, sin distinguir mayúsculas ni tildes
const llano=s=>s.normalize('NFD').replace(/[\p{M}\u00ad]/gu,'').toLowerCase().trim();
function lista(){const o=general().orden,k=Object.hasOwn(ORDEN,o)?o:'recientes',q=llano($('busca').value),hay=ORDEN[k]([...indice]).filter(I=>llano(I.nombre+' '+I.propio).includes(q)),suyas=hay.filter(toca),l=q&&!suyas.length?hay:suyas; // al buscar por nombre, si no está en este grupo se mira en el otro
 $('muertas').hidden=!indice.some(I=>I.historica);$('muertas').ariaPressed=String(vista.muertas&&!vista.inventadas);$('inventadas').hidden=!indice.some(I=>I.inventada);$('inventadas').ariaPressed=String(vista.inventadas);
 $('orden').value=k;$('tarjetas').innerHTML=l.map(tarjeta).join('');$('nada').textContent=l.length?'':T`No hay ningún idioma que se llame «${$('busca').value.trim()}».`;return l}
function inicio(){
 vestir();document.title=NOMBRE;$('home').hidden=$('play').hidden=true;$('inicio').hidden=false;$('ordenar').hidden=$('busca').hidden=indice.length<2;$('vermapa').hidden=!indice.some(I=>I.punto);$('busca').value='';lista();const d=racha();$('racha').textContent=!d?'':d===1?T`Racha: 1 día`:T`Racha: ${d} días seguidos`;$('guardar').hidden=!copia(todos);$('parcial').textContent=EN&&indice.length<todos.length?T`Por ahora hay ${indice.length} de ${todos.length} cursos en inglés. Los demás están en español.`:''}
function falla(e){vestir();$('mundo').hidden=$('creditos').hidden=$('ordenar').hidden=$('busca').hidden=$('vermapa').hidden=$('muertas').hidden=$('inventadas').hidden=true;$('nada').textContent='';$('home').hidden=$('play').hidden=true;$('inicio').hidden=false;
 $('tarjetas').innerHTML=`<li class="aviso"><h2>${T`No se ha podido cargar`}</h2><p>${location.protocol==='file:'?T`La app no funciona abriendo el archivo directamente. Ejecuta «python -m http.server 8000» en su carpeta y abre http://localhost:8000.`:T`Comprueba la conexión y vuelve a intentarlo.`}</p><button class="seguir" data-otra>${T`Volver a intentarlo`}</button></li>`;console.error(e)}

async function ruta(){
 ctl?.abort();const {signal}=ctl=new AbortController();
 $('ficha').close();$('novs')?.close();$('creditos').hidden=true;
 const cr=location.hash.match(/^#creditos(?:\/([\w-]+))?$/);if(cr){vestir();document.title=T`Créditos y fuentes`+' · '+NOMBRE;$('home').hidden=$('play').hidden=$('inicio').hidden=$('mundo').hidden=true;$('creditos').hidden=false;return creditos(indice,cr[1])}
 if(location.hash==='#mapa')try{const {mapa}=await import('./mapa.js');if(signal.aborted)return;vestir();document.title=T`Mapa de idiomas`+' · '+NOMBRE;$('home').hidden=$('play').hidden=$('inicio').hidden=true;$('mundo').hidden=false;scrollTo(0,0);return await mapa(indice,vista)}catch(e){return falla(e)}
 const I=indice.find(x=>'#'+x.codigo===location.hash);if(!I){$('mundo').hidden=true;inicio();return scrollTo(0,0)}
 try{await abrir(I,{signal});if(signal.aborted)return;$('mundo').hidden=true;$('aviso').textContent=aviso(I);$('susfuentes').href='#creditos/'+I.codigo;usar(I.codigo)}catch(e){if(!signal.aborted)falla(e)}}

$('inicio').addEventListener('click',e=>{if(e.target.closest('[data-otra]'))location.reload()});
$('busca').addEventListener('input',lista);
$('busca').addEventListener('keydown',e=>{if(e.key!=='Enter')return;const l=lista();if(l.length===1)location.hash=l[0].codigo});
$('inventadas').addEventListener('click',()=>{vista.inventadas=!vista.inventadas;$('busca').value='';lista()});
$('muertas').addEventListener('click',()=>{vista.muertas=vista.inventadas||!vista.muertas;vista.inventadas=false;$('busca').value='';lista()});
$('orden').addEventListener('change',e=>{ajustar({orden:e.target.value});lista()});
// modo oscuro, y claro solo si se elige aquí. index.html lo pone antes de pintar nada
const raiz=document.documentElement,claro=()=>raiz.dataset.theme==='light';
function sol(){$('sol').ariaPressed=String(claro());$('sol').title=claro()?T`Volver al modo oscuro`:T`Cambiar al modo claro`}
$('sol').addEventListener('click',()=>{const tema=claro()?'dark':'light';raiz.dataset.theme=tema;ajustar({tema});sol()});sol();
$('lengua').textContent=EN?'Español':'English';$('lengua').lang=EN?'es':'en';
$('lengua').addEventListener('click',()=>{ajustar({lengua:EN?'es':'en'});location.reload()});
$('inicio').addEventListener('error',e=>{const i=e.target;if(i.matches?.('img.ban')){const s=document.createElement('span');s.className='ban sin';s.ariaHidden='true';s.textContent=i.closest('.tj').querySelector('a').hash.slice(1);i.replaceWith(s)}},true);
// copia de seguridad: guardarla y recuperarla
const dice=(i,t)=>$(i).textContent=t;
$('archivo').addEventListener('click',()=>{const f=new Date(),n=x=>String(x).padStart(2,'0'),a=document.createElement('a');a.href=URL.createObjectURL(new Blob([copia(todos)],{type:'application/json'}));
 a.download=`niche-languages-progreso-${f.getFullYear()}-${n(f.getMonth()+1)}-${n(f.getDate())}.json`;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),6e4);dice('guardado',T`Copia guardada en tus descargas: ${a.download}`)});
$('copiar').addEventListener('click',async()=>{try{await navigator.clipboard.writeText(copia(todos));dice('guardado',T`Copiado. Pégalo en una nota, o en «Traer mi progreso de otro sitio» en el otro dispositivo.`)}catch{dice('guardado',T`El navegador no deja copiar. Usa «Guardar en un archivo».`)}});
$('fichero').addEventListener('change',async e=>{const f=e.target.files[0];if(!f)return;recibe(await f.text().catch(()=>''));e.target.value=''});
$('traer').addEventListener('submit',e=>{e.preventDefault();recibe($('pegado').value)});
function recibe(t){const l=traer(todos,t).map(I=>indice.find(x=>x.codigo===I.codigo)||I);if(l.length){$('pegado').value='';inicio()}
 $('traido').textContent=l.length?T`Hecho. ${l.map(I=>I.nombre+': '+T`${hechas(I)} de ${I.lecciones} lecciones`).join('. ')}.`:T`Eso no parece un progreso de la app. Prueba a guardarlo o copiarlo de nuevo.`}
try{todos=await json('idiomas/indice.json');migrar(todos);const nadie=!Object.keys(general()).length&&!todos.some(I=>leer(I.codigo));indice=await enLengua(todos);addEventListener('hashchange',ruta);novedades(indice,bandera,nadie);await ruta()}catch(e){falla(e)}
