// Novedades: tras una actualización, la pantalla principal enseña un botón que abre lo nuevo (novedades.json, lo último primero). Al abrirlo no vuelve a salir
// 'visto', en el progreso general, es el id de la última que se ha abierto. A quien entra por primera vez no le sale nada. Con #novedades en la dirección sale siempre, para probarlo
import {$,json} from './motor.js';
import {T,EN} from './lengua.js';
import {general,ajustar} from './progreso.js';
const dia=f=>new Date(f+'T12:00').toLocaleDateString(EN?'en-GB':'es',{day:'numeric',month:'long',year:'numeric'});
// indice: los cursos que se ven; bandera: cómo se pinta la de cada uno; nadie: true si en este navegador no se había entrado nunca
export async function novedades(indice,bandera,nadie){
 const N=await json('app/novedades.json').catch(()=>[]);if(!N.length)return;
 const ult=N[0].id,b=$('nuevo'),d=$('novs');let L=[];
 if(nadie)ajustar({visto:ult});
 const mira=()=>{const prueba=location.hash==='#novedades';L=N.filter((x,i)=>x.id>(general().visto||0)||prueba&&!i);b.hidden=!L.length};
 const linea=x=>{const I=indice.find(y=>y.codigo===x.c);if(x.c&&!I)return'';return`<li>${I?bandera(I):''}<div>${I?`<h3><a href="#${I.codigo}">${I.nombre}</a></h3>`:''}<p>${EN?x.en:x.es}</p></div></li>`};
 b.addEventListener('click',()=>{d.querySelector('.cuerpo').innerHTML=L.map(x=>`<p class="cuando">${dia(x.fecha)}</p><ul>${x.que.map(linea).join('')}</ul>`).join('');d.showModal();d.scrollTop=0;ajustar({visto:ult})});
 d.addEventListener('close',()=>{if(location.hash==='#novedades')history.replaceState(null,'',location.pathname+location.search);mira()});
 d.addEventListener('click',e=>{if(e.target===d||e.target.closest('[data-cierra],a'))d.close()});
 addEventListener('hashchange',mira);mira()}
