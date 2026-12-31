// Motor de los cursos, igual para todos los idiomas. Aquí no va nada de ninguno: lo suyo está en idiomas/<codigo>/ (formato en CLAUDE.md)
import {leer,guardar,hoy} from './progreso.js';
import {T,EN,enCurso,enLecciones,enPoemas,enLecturas,enAlfabeto} from './lengua.js';
export const $=i=>document.getElementById(i);
const pide=u=>fetch(u,{cache:'no-cache'}).then(r=>{if(!r.ok)throw Error('No se encuentra '+u);return r});
export const json=u=>pide(u).then(r=>r.json());

// fuente, colores y tema del idioma; vestir() sin idioma los quita
const hoja=(id,href)=>new Promise(ok=>{$(id)?.remove();if(!href)return ok();const l=document.createElement('link');l.id=id;l.rel='stylesheet';l.href=href;l.onload=l.onerror=ok;document.head.append(l)});
export function vestir(I,tema){const s=document.documentElement.style,p=(k,v)=>v?s.setProperty(k,v):s.removeProperty(k),c=I?.colores,f=I?.fuente;
 p('--tq',c?.principal);p('--deep',c?.profundo);p('--ac',c?.acento);p('--fx',f?.texto&&`${f.texto},system-ui,sans-serif`);p('--ft',f?.titulos&&`${f.titulos},${f.texto||'system-ui'},sans-serif`);
 document.body.className=I?'curso':'';hoja('hfuente',f?.css);return hoja('htema',tema)}

// Abre un curso. I es su entrada en idiomas/indice.json; al abortar signal se cierra
export async function abrir(I,{signal}={}){
const DIR=`idiomas/${I.codigo}/`,hay=s=>I.secciones.includes(s);
// niveles LV: código, título, qué sabrás hacer, y sus lecciones en orden, por posición en U
const [ID,LX,AX,RX,PX,XE]=await Promise.all([json(DIR+'idioma.json'),json(DIR+'lecciones.json'),hay('alfabeto')?json(DIR+'alfabeto.json'):null,hay('lecturas')?json(DIR+'lecturas.json'):[],hay('poemas')?json(DIR+'poemas.json'):{poemas:[]},enCurso(I.codigo)]);
const {niveles:LV,lecciones:U}=enLecciones(LX,XE),PO=enPoemas(PX,XE),RC=enLecturas(RX,XE),ABC=AX&&enAlfabeto(AX,XE);
const arte=ID.portada.svg?await pide(DIR+ID.portada.svg).then(r=>r.text()).then(t=>XE?.arte?t.replace(/aria-label="[^"]*"/,()=>`aria-label="${XE.arte}"`):t):`<div class="port" style="--n:${[...ID.portada.palabra].length}"><b lang="${I.codigo}" dir="${I.dir}">${ID.portada.palabra}</b><span>${ID.portada.pie}</span></div>`;
if(signal?.aborted)return;await vestir(I,ID.tema&&DIR+ID.tema);if(signal?.aborted)return;
const RD=PO.poemas,ORD=LV.flatMap(l=>l[3]),RK=[];ORD.forEach((u,i)=>RK[u]=i);
// equivalencia (opcional): la segunda línea es el mismo texto en otra escritura, y lleva su propio título
const EQ=XE?.equivalencia||ID.equivalencia,seg=x=>x&&EQ?`<small class="eq">${EQ.titulo}</small>${x}`:x;
// lectura (opcional): cómo se lee la palabra o la frase, si la segunda línea no lo dice ya
const lec=x=>x?`<span class="lec"><small class="eq">${T`Se lee`}</small>${x}</span>`:'';
const TR=hay('transliteracion')||hay('pronunciacion'),LA=`lang="${I.codigo}" dir="${I.dir}"`,SB=ID.sobrantes||{};
// escritura: signos propios del idioma, caracteres que no cuentan al comparar y letras que no se unen a la siguiente
const ES=ID.escritura||{},cl=s=>[...(s||'')].map(c=>'\\u{'+c.codePointAt(0).toString(16)+'}').join(''),PUN=new RegExp(`[¿?¡!.,;:${cl(ES.puntuacion)}]`,'gu'),IGN=ES.ignorar?new RegExp(`[${cl(ES.ignorar)}]`,'gu'):null,LET=new RegExp(`.[\\p{M}${cl(ES.ignorar)}${cl(ES.combinan)}]*`,'gu');
const C0=[];{let n=0;RC.forEach((t,k)=>{C0[k]=n;n+=t.x.length})}
// audio de textos (t0, t1...) y versos (v0, v1...), numerados en el orden de U y de RD
const T0=[],V0=[];{let n=0;U.forEach((u,k)=>{T0[k]=n;n+=(u.x||[]).length});n=0;RD.forEach((p,k)=>{V0[k]=n;n+=p.v.length})}
// f (opcional): formas que salen en las frases de la lección. Van detrás de todas las palabras, para no mover su número
const fila=x=>U.flatMap((u,k)=>(u[x]||[]).map(([pal,tr,es,l,no,pr,ori])=>({pal,tr,es,l:l?l.split(' '):[],no,pr,ori,u:k}))),NW=fila('w').length,W=[...fila('w'),...fila('f')],P=U.flatMap((u,k)=>(u.p||[]).map(([f,tr,es,o,pr])=>[f,tr,es,o||[],k,pr])),N=U.length,R=-1,all=W.slice(0,NW).map((_,i)=>i);
const main=w=>w.es.split('/')[0],shuf=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
const limpia=s=>s.replace(PUN,''),bare=s=>IGN?limpia(s).replace(IGN,''):limpia(s),toks=p=>limpia(P[p][0]).trim().split(/\s+/),chars=s=>s.match(LET)||[],F=(s,c='',tag='span')=>`<${tag} ${LA} class="${c}">${s}</${tag}>`;
const D=Object.assign({best:{},miss:{},tl:true,snd:true,abc:{},lm:{},rd:{},rc:{}},leer(I.codigo));
// sig: nombre de la siguiente lección pendiente. La pantalla principal ya no lo enseña, pero es parte del progreso guardado
const save=()=>{const k=ORD.find(k=>D.best[k]==null);D.sig=k==null?'':U[k].n;guardar(I.codigo,D)};
// letras y palabras que sobran en los ejercicios de montar; si el idioma no las da, salen de sus propias palabras. Las mayúsculas de los nombres propios no sobran nunca, porque se notaría que no van
const LT=SB.letras?[...SB.letras]:[...new Set(W.flatMap(w=>chars(w.pal).map(bare)))].filter((c,_,l)=>c.trim()&&(c===c.toLowerCase()||!l.includes(c.toLowerCase())&&W.some(w=>w.pal.slice(1).includes(c)))),RE=SB.palabras||W.map(w=>w.pal);
const OM=ID.omitibles?.length?new RegExp(`^(${ID.omitibles.join('|')}) `,'iu'):/^$/;
const co=(...a)=>a.filter(Boolean).join(', '),pt=(...a)=>a.filter(Boolean).join(' · '),neg=(s,f='')=>s?`<b>${s}</b>${f}`:'';
// alfabeto (opcional): letra | nombre | sonido | explicación | palabra de ejemplo. NJ solo existe si las letras se unen al escribir
// signos (opcional, en idioma.json): la escritura no es un alfabeto, así que se habla de signos y no de letras
const RO=ID.signos?{t:T`Los signos`,b:T`Signos`,el:T`el signo`,q:T`¿Qué signo es?`,e:T`¿Con qué signo empieza?`,m:T`signo a signo`,s:T`Sobran dos signos`,r:T`Signos que conviene repasar`,v:T`Ver los signos`}:{t:T`El alfabeto`,b:T`Alfabeto`,el:T`la letra`,q:T`¿Qué letra es?`,e:T`¿Con qué letra empieza?`,m:T`letra a letra`,s:T`Sobran dos letras`,r:T`Letras que conviene repasar`,v:T`Ver el alfabeto`};
const AB=ABC?.letras||[],FM=ABC?.grupos||[],XW=ABC?.ejemplos||[],NJ=ES.noUnen,CF=ABC?.parecidas||{},TODAS=FM.length,J=ES.union||'';
const une=NJ!=null,joins=c=>une&&!NJ.includes(c),fam=i=>FM.findIndex(x=>i<x[1]),frm=(c,p)=>p===0?c+(joins(c)?J:''):p===1?J+c+(joins(c)?J:''):J+c;
const exa=i=>{const f=AB[i][4],x=XW.findIndex(w=>w[0]===f);if(x>=0)return{k:'x'+x,pal:f,tr:XW[x][1],es:XW[x][2]};const n=W.findIndex(w=>w.pal===f);return{k:'w'+n,pal:f,tr:W[n].tr,es:W[n].es.split('/')[0]}};
const otra=AB.length>0&&AB.every((_,i)=>exa(i).k[0]==='x');
const forms=c=>!une?'':`<div class="frm" dir="${I.dir}">${[[T`Sola`,c],[T`Al principio`,frm(c,0)],[T`En medio`,frm(c,1)],[T`Al final`,frm(c,2)]].map(([t,x])=>`<span><b lang="${I.codigo}">${x}</b>${t}</span>`).join('')}</div>`;
let S=null,A=null; // S: lección en curso; A: estado del ejercicio actual

// voces: cada archivo guarda un mp3 en base64 por clave; ID.audio dice qué tramo de claves hay en cada uno
const snd=new Audio(),clip={},AU=ID.audio||[],bad=AU.map(()=>0),part=k=>{const n=+k.slice(1);return AU.findIndex(a=>a[k[0]]&&n>=a[k[0]][0]&&n<=a[k[0]][1])};let want='';bad[-1]=1;
const ready=[],load=async n=>n<0?0:ready[n]??=fetch(DIR+AU[n].archivo).then(r=>{if(!r.ok)throw 0;return r.json()}).then(l=>l.forEach(c=>clip[c.k]=c.b)).catch(()=>{bad[n]=1;document.querySelectorAll('.say').forEach(b=>{if(b.dataset.say&&part(b.dataset.say)===n){b.disabled=true;b.textContent=T`Audio no disponible`}})});
const say=async k=>{want=k;await load(part(k));if(want!==k||!clip[k])return;try{snd.src='data:audio/mpeg;base64,'+clip[k];await snd.play()}catch{}};
const seq=async ks=>{for(const k of ks){const end=new Promise(r=>snd.onended=r);await say(k);if(want!==k||!clip[k])return;await end;if(want!==k)return}};
const hush=()=>{want='';snd.pause()},auto=k=>{if(D.snd)say(k)};
const sayB=(k,t=T`Escuchar`)=>!AU.length?'':`<button class="say" data-say="${k}" ${bad[part(k)]?'disabled':''}>${bad[part(k)]?T`Audio no disponible`:t}</button>`;

const line=(l,k,open)=>`<div class="tx"><button class="ln" dir="${I.dir}" data-ln="${k}" aria-expanded="${open}">${F(l[0])}</button><p ${open?'':'hidden'}>${neg(l[1],'<br>')}${l[2]}</p>${l[3]?`<div class="gl" ${open?'':'hidden'}>${l[3].map(g=>`<span>${F(g[0])} ${neg(g[1])} ${g[2]}</span>`).join('')}</div>`:''}</div>`;
const src=s=>s.rc!=null?{l:RC[s.rc].x,q:RC[s.rc].q,k:'c',n:C0[s.rc]}:s.rd!=null?{l:RD[s.rd].v,q:RD[s.rd].q,k:'v',n:V0[s.rd]}:{l:U[s.tu].x,q:U[s.tu].q,k:'t',n:T0[s.tu]};
const lines=(s,open)=>{const x=src(s);return x.l.map((l,i)=>line(l,x.k+(x.n+i),open)).join('')};
const near=(i,n=3)=>{const k=W[i].u,same=shuf(all.filter(j=>W[j].pal!==W[i].pal&&W[j].u===k)),rest=shuf(all.filter(j=>W[j].pal!==W[i].pal&&RK[W[j].u]<RK[k]));return shuf([i,...[...same.slice(0,RK[k]?2:3),...rest,...same.slice(2)].filter((x,a,b)=>b.findIndex(y=>W[y].pal===W[x].pal)===a).slice(0,n)])};
// «¿Cómo se lee?» solo sale si leyendo como en español no se acierta: otra escritura, letras que no tenemos o letras normales que suenan distinto.
// tal: la palabra se lee tal cual. Se comparan la palabra y su lectura escritas como suenan en español; ori es la lectura española, también con la app en inglés
const pelada=s=>s.toLowerCase().normalize('NFD').replace(/n\u0303/g,'ñ').replace(/[^\p{L}]/gu,''),RARA=EN?/[jñ]|ll|(?![a-záéíóúàèìòùü])[\p{L}\p{M}]/u:/(?![a-záéíóúàèìòùüñ])[\p{L}\p{M}]/u;
const suena=s=>[[/ll/g,'ʎ'],[/qu(?=[ei])/g,'k'],[/c(?=[ei])/g,'z'],[/ch/g,'ʧ'],[/c/g,'k'],[/g(?=[ei])/g,'j'],[/gu(?=[ei])/g,'g'],[/v/g,'b'],[/w/g,'u'],[/y/g,'i'],[/x/g,'ks'],[/(.)\1+/gu,'$1']].reduce((a,[r,x])=>a.replace(r,x),pelada(s));
const tal=w=>{const {pal,tr,ori}=W[w],l=ori||tr;return!EQ&&(pelada(pal)===pelada(l)&&!(EN&&RARA.test(pal))||!RARA.test(pal.normalize('NFC').toLowerCase())&&suena(pal.toLowerCase().replace(/(?<!c)h/g,''))===suena(l))},rara=w=>!tal(w);
// palabras iguales en las dos lenguas (pan, luna): tienen tarjeta, pero no se pregunta por ellas, porque la respuesta está a la vista. La ñ sí cuenta (ano, año)
const clara=(a,b)=>norm(a)===norm(b)&&/ñ/i.test(a)===/ñ/i.test(b),obvia=w=>clara(W[w].pal,main(W[w]));
const ch=(t,w)=>({t,w,o:near(w)}),rd=w=>ch(TR&&rara(w)?'rd':'pal',w),si=(f,...ws)=>ws.filter(w=>w!=null).map(f),monta=w=>chars(W[w].pal).length>2&&!/\s/.test(W[w].pal);
const letr=w=>{const c=chars(W[w].pal).map(bare).filter(Boolean),x=shuf(LT.filter(l=>!c.includes(l))).slice(0,2);return{t:'let',w,k:shuf([...c,...x])}};
const pch=p=>{const k=P[p][4],de=f=>shuf(P.map((_,x)=>x).filter(x=>x!==p&&P[x][2]!==P[p][2]&&f(P[x][4])));return{t:'pc',p,o:shuf([p,...[...de(u=>u===k),...de(u=>RK[u]<RK[k])].slice(0,2)])}};
// sobran dos palabras, siempre de las ya dadas y nunca con el mismo significado que otra de la frase; solo si no hay bastantes se usan las sobrantes del idioma
const igual=s=>limpia(s).normalize('NFD').replaceAll('\u0300','\u0301').toLowerCase(),raiz=w=>main(w).split(' (')[0],enF=(i,p)=>toks(p).some(t=>igual(t)===igual(W[i].pal));
const phr=p=>{const c=toks(p),k=P[p][4],nc=c.map(igual),dadas=W.filter((w,i)=>!/\s/.test(w.pal)&&(RK[w.u]<RK[k]||w.u===k&&(i<NW||P.some((y,x)=>x<=p&&y[4]===k&&enF(i,x))))),ya=new Set(dadas.filter(w=>nc.includes(igual(w.pal))).map(raiz)),no=[...nc,...(SB.evitar||[]).map(igual),...dadas.filter(w=>ya.has(raiz(w))).map(w=>igual(w.pal))],pick=(a,n)=>shuf([...new Set(a)].filter(l=>!no.includes(igual(l)))).slice(0,n),x=pick(dadas.filter(w=>w.u===k).map(w=>w.pal),1);
 for(const a of [dadas.map(w=>w.pal),RE])x.push(...pick(a.filter(l=>!x.includes(l)),2-x.length));return{t:'ph',p,k:shuf([...c,...x])}};
function build(u){
 // con formas, la gramática que cita frases va al final, cuando ya se han visto
 const ws=all.filter(i=>W[i].u===u),fs=W.map((_,i)=>i).filter(i=>i>=NW&&W[i].u===u),fin=U[u].f&&U[u].g?.[2].length,q=U[u].g&&!fin?[{t:'gr',u}]:[];
 for(let i=0;i<ws.length;i+=2){const g=ws.slice(i,i+2);g.forEach(w=>q.push({t:'new',w}));g.reverse().filter(w=>!obvia(w)).forEach(w=>q.push(ch('es',w)));if(i&&!obvia(ws[i-1]))q.push(ch('pal',ws[i-1]))}
 // si por quitar las obvias quedan menos de cinco, se completa repasando palabras de lecciones anteriores
 const v=ws.filter(w=>!obvia(w)),mas=shuf(all.filter(w=>RK[W[w].u]<RK[u]&&!obvia(w)&&!v.some(x=>W[x].pal===W[w].pal||main(W[x])===main(W[w])))).slice(0,Math.max(0,5-v.length));
 const m=shuf([...v,...mas]).slice(0,7);if(m.length>2)q.push({t:'mt',l:m,r:shuf(m)});const l=[...shuf(v),...mas].filter(monta),s=[...shuf(v).sort((a,b)=>rara(b)-rara(a)),...mas];
 q.push(...si(letr,l[0]),...si(rd,s[0]),...si(letr,l[1]),...si(w=>ch('pal',w),s[1]),...si(rd,s[2]),...si(w=>({t:'wr',w}),s[3],s[4]));
 P.forEach((p,x)=>{if(p[4]===u){const v=fs.filter(i=>enF(i,x));v.forEach(i=>fs.splice(fs.indexOf(i),1));for(let i=0;i<v.length;i+=2){const g=v.slice(i,i+2);g.forEach(w=>q.push({t:'new',w}));g.reverse().filter(w=>!obvia(w)).forEach(w=>q.push(ch('es',w)))}if(x%2)q.push(pch(x));q.push(phr(x))}});
 if(fin)q.push({t:'gr',u});
 if(U[u].x){q.push({t:'tx',tu:u});U[u].q.forEach((_,n)=>q.push({t:'tq',tu:u,n,ans:0,o:shuf([0,1,2])}))}
 return q}
function review(){
 const vis=all.filter(i=>D.best[W[i].u]!=null),util=vis.filter(i=>!obvia(i)),ws=shuf(util.length>5?util:vis).sort((a,b)=>(D.miss[b]||0)-(D.miss[a]||0)).filter((w,i,a)=>a.findIndex(x=>W[x].pal===W[w].pal)===i).slice(0,12),q=[];
 ws.forEach((w,i)=>q.push(i%4===0?ch('es',w):i%4===1?ch('pal',w):i%4===2?(monta(w)?letr(w):rd(w)):{t:'wr',w}));
 const m=ws.slice(0,6);q.push({t:'mt',l:shuf(m),r:shuf(m)});
 shuf(P.map((_,x)=>x).filter(x=>D.best[P[x][4]]!=null)).slice(0,4).forEach((x,i)=>q.push(i%2?pch(x):phr(x)));return q}

// opciones: primero letras parecidas; con dif, ninguna comparte sonido
function opt(i,dif){const f=fam(i),c=AB[i][0],al=AB.map((_,x)=>x).filter(x=>x!==i),o=[i];
 for(const x of [...shuf(al.filter(x=>fam(x)===f||(CF[c]||'').includes(AB[x][0]))),...shuf(al)])if(o.length<4&&!o.includes(x)&&(!dif||!o.some(y=>AB[y][2].split(', ').some(z=>AB[x][2].split(', ').includes(z)))))o.push(x);
 return shuf(o)}
const mk={ls:i=>({t:'ls',a:i,ans:i,o:opt(i,1)}),lo:i=>({t:'lo',a:i,ans:i,o:opt(i,0)}),lf:i=>({t:'lf',a:i,ans:i,f:joins(AB[i][0])?Math.random()*3|0:2,o:opt(i,0)}),lc:i=>({t:'lc',a:i,ans:joins(AB[i][0])?1:0,o:[1,0]}),
 la:i=>{const w=shuf(all.filter(x=>W[x].pal[0].toLowerCase()===AB[i][0].toLowerCase()));return D.snd&&w.length&&!(ABC.dudosas||'').includes(AB[i][0])&&!bad[part('w'+w[0])]?{t:'la',a:i,ans:i,x:w[0],o:opt(i,1)}:mk.lo(i)}};
const lee=(L,n)=>otra?shuf(L).slice(0,n).map(i=>({t:'lv',a:i,ans:i,o:shuf([i,...shuf(AB.map((_,x)=>x).filter(x=>x!==i)).slice(0,3)])})):[];
const withL=(ls,n)=>{const c=ls.map(i=>AB[i][0]);return shuf(all.filter(w=>RK[W[w].u]<(ABC.hasta??N)&&monta(w)&&c.some(x=>W[w].pal.includes(x)))).slice(0,n)};
function abc(f){
 if(f<TODAS){const L=[];for(let i=FM[f][0];i<FM[f][1];i++)L.push(i);const w=withL(L,3);
  return[{t:'lx',f},...shuf(L).map(mk.ls),...(une?shuf(L).map(mk.lf):[]),...shuf(L).map(mk.la),...(L.some(i=>joins(AB[i][0]))?[mk.lc(shuf(L)[0])]:[]),...lee(L,4),...si(rd,w[0],w[1]),...si(letr,w[2])]}
 const L=shuf(AB.map((_,i)=>i)).sort((a,b)=>(D.lm[b]||0)-(D.lm[a]||0)).slice(0,14),w=withL(L,4);
 return[...shuf(L.map((i,n)=>mk[une?['ls','lf','la','lo','lf'][n%5]:['ls','la','lo'][n%3]](i))),...(une?si(mk.lc,L[0],L[5]):[]),...lee(L,6),...si(rd,w[0],w[1]),...si(letr,w[2],w[3])]}
function beginR(n){const p=RD[n],g=p.v.flatMap(v=>v[3]),pk=shuf(g.map((_,i)=>i)).filter((x,i,a)=>a.findIndex(y=>g[y][0]===g[x][0])===i),qs=pk.slice(0,Math.min(4,pk.length)).map(i=>{const o=[i];for(const x of shuf(pk))if(o.length<4&&!o.some(y=>g[y][2]===g[x][2]))o.push(x);return{t:'gq',rd:n,ans:i,o:shuf(o)}});
 S={u:'r'+n,rd:n,q:[{t:'tx',rd:n},...p.q.map((_,i)=>({t:'tq',rd:n,n:i,ans:0,o:shuf([0,1,2])})),...qs],i:0,ok:0,n:0,bad:[]};show();step()}
function beginC(n){S={u:'c'+n,rc:n,q:[{t:'tx',rc:n},...RC[n].q.map((_,i)=>({t:'tq',rc:n,n:i,ans:0,o:shuf([0,1,2])}))],i:0,ok:0,n:0,bad:[]};show();step()}
function beginA(f){S={u:'a'+f,f,q:abc(f),i:0,ok:0,n:0,bad:[],bl:[]};show();step()}
function begin(u){if(u>=0)load(part('w'+W.findIndex(w=>w.u===u)));S={u,q:u===R?review():build(u),i:0,ok:0,n:0,bad:[]};show();step()}
function show(){if(!S)hush();$('home').hidden=!!S;$('play').hidden=!S;scrollTo(0,0);if(!S)home()}
function home(){
 drawAbc();
 $('rcs').innerHTML=LV.map(l=>{const t=RC.map((x,n)=>({...x,n0:n})).filter(x=>x.lv===l[0]);return t.length?`<div class="rl"><strong>${l[0]}</strong><div>${t.map(x=>`<button data-c="${x.n0}"><b>${x.n}</b><small>${T`${x.x.length} frases`}</small>${D.rc[x.n0]!=null?`<i>${D.rc[x.n0]} %</i>`:''}</button>`).join('')}</div></div>`:''}).join('');
 $('rds').innerHTML=RD.map((p,n)=>`<button data-r="${n}">${F(p.v[0][0])}<b>${p.n}</b><small>${p.a}</small>${D.rd[n]!=null?`<i>${D.rd[n]} %</i>`:''}</button>`).join('');
 const nx=ORD.find(k=>D.best[k]==null)??-1,any=Object.keys(D.best).length;
 $('start').textContent=nx<0?T`Hacer un repaso`:any?T`Seguir: ${U[nx].n}`:T`Empezar: ${U[nx].n}`;$('start').dataset.u=nx<0?R:nx;$('rev').hidden=!any||nx<0;
 const row=(k,n,d,b,off)=>`<button class="les ${b!=null?'done':''}" data-u="${k}" ${off?'disabled':''}><span class="num">${k===R?'':RK[k]+1}</span><span><b>${n}</b><small>${d}</small></span><i>${b!=null?b+' %':''}</i></button>`;
 const cur=nx<0?LV.length-1:LV.findIndex(l=>l[3].includes(nx));
 $('list').innerHTML=LV.map(([c,t,d,l],i)=>{const n=l.filter(k=>D.best[k]!=null).length;return`<details class="lv" ${i===cur?'open':''}><summary><strong>${c}</strong><span><b>${t}</b><small>${d}</small></span><i>${T`${n} de ${l.length}`}</i></summary><div class="g">${l.map(k=>row(k,U[k].n,U[k].w.map(w=>w[2].split('/')[0]).join(', '),D.best[k])).join('')}</div></details>`}).join('')}
const drawAbc=()=>$('fam').innerHTML=FM.map(([a,b,t],f)=>`<div><div class="ltr" dir="${I.dir}">${AB.slice(a,b).map((l,i)=>`<button data-l="${a+i}" aria-expanded="false" aria-label="${T`${l[1]}, suena ${l[2]}`}"><b lang="${I.codigo}">${l[0]}</b>${l[2]}</button>`).join('')}</div><div class="lp" id="lp${f}" hidden></div><div class="ft"><span>${t}</span><button class="alt" data-a="${f}">${T`Practicar`}${D.abc[f]!=null?` · ${D.abc[f]} %`:''}</button></div></div>`).join('');
function letter(b){const i=+b.dataset.l,l=AB[i],p=$('lp'+fam(i)),was=b.getAttribute('aria-expanded')==='true',e=exa(i);b.parentNode.querySelectorAll('button').forEach(x=>x.setAttribute('aria-expanded',false));p.hidden=was;if(was)return;b.setAttribute('aria-expanded',true);
 p.innerHTML=`${T`<b>${l[1]}</b>, suena ${l[2]}.`} ${l[3]}${!une||joins(l[0])?'':' '+T`No se une a la letra siguiente.`}${forms(l[0])} ${T`En ${co(F(e.pal),neg(e.tr),e.es)}.`}${sayB(e.k)}`}
// textos fijos de la portada y secciones que este idioma no tiene
$('titulo').textContent=I.nombre;document.title=I.nombre;$('arte').innerHTML=arte;
$('intro').textContent=`${T`${NW} palabras y ${P.length} frases en ${N} lecciones cortas, ${LV.length>1?T`del nivel ${LV[0][0]} al ${LV.at(-1)[0]}`:T`nivel ${LV[0][0]}`}. Lo que falles vuelve a salir hasta que lo aciertes.`} ${XE?XE.voz||'':ID.voz||''}`;
$('abc').hidden=$('toabc').hidden=!AB.length;$('toabc').textContent=RO.b;$('abc').querySelector('h2').textContent=RO.t;$('comp').hidden=$('tocomp').hidden=!RC.length;$('lect').hidden=$('tolect').hidden=!RD.length;$('tl').hidden=!TR;$('tl').textContent=EQ?EQ.boton:hay('pronunciacion')?T`Pronunciación`:T`Transliteración`;$('sn').hidden=!AU.length;
$('abct').textContent=ABC?.texto||'';$('abcgo').textContent=T`Practicar las ${AB.length}`;$('abcgo').dataset.a=TODAS;$('lectn').textContent=PO.titulo||T`Poemas`;$('lectt').textContent=PO.texto||'';
$('voc').innerHTML=LV.map(([c,t,,l])=>`<details class="lv"><summary><strong>${c}</strong><span><b>${t}</b></span><i>${T`${all.filter(i=>l.includes(W[i].u)).length} palabras`}</i></summary><div class="cols">${l.map(k=>U[k]).map(u=>`<div><h3>${u.n}</h3>${u.w.map(w=>`<div><span>${w[2].split('/').slice(0,2).join(', ')}</span><em>${w[1]}${w[5]?`<br>${w[5]}`:''}</em>${F(w[0])}</div>`).join('')}</div>`).join('')}</div></details>`).join('');

const foot=(c,m,b)=>{$('foot').className='foot '+c;$('msg').innerHTML=m;$('next').textContent=b;$('next').hidden=!b};
function step(){
 hush();const s=S.q[S.i],pc=Math.round(S.i/S.q.length*100);$('pr').style.width=pc+'%';$('pr').parentNode.setAttribute('aria-valuenow',pc);$('tl').setAttribute('aria-pressed',D.tl);$('sn').setAttribute('aria-pressed',D.snd);
 if(!s)return finish();
 A={done:/new|gr|lx|tx/.test(s.t),pick:[],sel:null,left:s.t==='mt'?s.l.length:0,slip:false};
 const w=W[s.w],g=$('stage'),TRL=w?`<p class="tr" id="tr">${D.tl?seg(w.tr):''}</p>${lec(w.pr)}`:'';
 const ops=(f,pal,one)=>`<div class="opts ${one?'one':''}">${s.o.map((x,n)=>`<button class="o" data-o="${x}" data-n="${n+1}" ${pal?LA:''}>${f(x)}</button>`).join('')}</div>`;
 const tray=`<div class="tray" dir="${I.dir}">${(s.k||[]).map((c,n)=>`<button class="t" lang="${I.codigo}" data-t="${n}">${c}</button>`).join('')}</div>`;
 foot('','',/new|gr|lx|tx/.test(s.t)?T`Entendido`:/let|ph|wr/.test(s.t)?T`Comprobar`:'');
 // un punto en los sonidos dice que esa letra se lee junto con la anterior, o que no suena: van en la misma casilla
 if(s.t==='new')g.innerHTML=`<h2>${s.w<NW?T`Palabra nueva`:T`Así sale en la frase`}</h2>${F(w.pal,'big','p')}<p class="tr">${seg(w.tr)}</p>${lec(w.pr)}<p class="mean">${w.es.split('/').join(', ')}</p>${sayB('w'+s.w)}${w.l.length?`<div class="lets" dir="${I.dir}">${chars(w.pal).reduce((a,c,i)=>{w.l[i]==='·'&&a.length?a[a.length-1][0]+=c:a.push([c,w.l[i]||'']);return a},[]).map(([c,x])=>`<span><b lang="${I.codigo}">${c}</b>${x}</span>`).join('')}</div>`:''}<p class="note">${w.no}</p>`;
 if(s.t==='gr'){const [t,x,e]=U[s.u].g,p0=P.findIndex(p=>p[4]===s.u);g.innerHTML=`<h2>${t}</h2><p class="gx">${x}</p>${e.map(n=>`<div class="ex">${F(P[p0+n][0],'','p')}<p>${EQ?`<span class="tr">${seg(P[p0+n][1])}</span>`:neg(P[p0+n][1],'<br>')}${lec(P[p0+n][5])}${P[p0+n][2]}</p>${sayB('p'+(p0+n))}</div>`).join('')}`}
 if(s.a!=null||s.t==='lx'){const l=AB[s.a],L=x=>AB[x][0],so=x=>ABC.aclaraciones?.[AB[x][2]]||AB[x][2];
 if(s.t==='lx')g.innerHTML=`<h2>${T`Fíjate en esto`}</h2><p class="gx">${FM[s.f][2]}</p>${AB.slice(FM[s.f][0],FM[s.f][1]).map(l=>`<p class="lb">${T`<b>${l[1]}</b>, suena ${l[2]}`}</p>${forms(l[0])}`).join('')}`;
 if(s.t==='ls')g.innerHTML=`<h2>${T`¿Qué sonido tiene?`}</h2>${F(l[0],'big','p')}${ops(so)}`;
 if(s.t==='lo')g.innerHTML=`<h2>${T`¿Cuál es ${RO.el} ${l[1]}?`}</h2><p class="gx">${T`Suena ${so(s.a)}.`}</p>${ops(L,1)}`;
 if(s.t==='lf')g.innerHTML=`<h2>${RO.q}</h2>${F(frm(l[0],s.f),'big','p')}<p class="tr">${[T`Al principio de palabra`,T`En medio de palabra`,T`Al final de palabra`][s.f]}</p>${ops(L,1)}`;
 if(s.t==='lc')g.innerHTML=`<h2>${T`¿Se une a la letra siguiente?`}</h2>${F(l[0],'big','p')}${ops(x=>x?T`Sí`:T`No`)}`;
 if(s.t==='lv')g.innerHTML=`<h2>${T`¿Qué palabra es?`}</h2>${F(exa(s.a).pal,'big','p')}${ops(x=>exa(x).tr)}`;
 if(s.t==='la')g.innerHTML=`<h2>${RO.e}</h2>${sayB('w'+s.x)}${ops(L,1)}`}
 if(s.t==='tx'){const p=RD[s.rd],x=src(s);load(part(x.k+x.n));g.innerHTML=`<h2>${p?p.n:s.rc!=null?RC[s.rc].n:T`Lee el texto`}</h2><p class="gx">${p?`<b>${p.a}. ${p.d}.</b> ${p.c}`:T`Léelo primero entero y después compruébalo.`} ${AU.length?T`Toca una línea para oírla y ver qué dice.`:T`Toca una línea para ver qué dice.`}</p><div class="tb">${AU.length?`<button class="alt" data-all="${x.k},${x.n},${x.l.length}">${T`Escuchar todo`}</button>`:''}<button class="alt" id="alltr" data-ve="">${T`Mostrar traducción`}</button></div>${lines(s,false)}`}
 if(s.t==='tq'){const x=src(s);g.innerHTML=`<div class="mini">${lines(s,false)}</div><h2 class="q">${x.q[s.n][0]}</h2>${ops(n=>x.q[s.n][1+n],0,1)}`}
 if(s.t==='gq'){const y=RD[s.rd].v.flatMap(v=>v[3]);g.innerHTML=`<h2>${T`En el poema, ¿qué significa?`}</h2>${F(y[s.ans][0],'big','p')}${ops(n=>y[n][2])}`}
 if(s.t==='es')g.innerHTML=`<h2>${T`¿Qué significa?`}</h2>${F(w.pal,'big','p')}${TRL}${sayB('w'+s.w)}${ops(x=>main(W[x]))}`;
 if(s.t==='rd')g.innerHTML=`<h2>${EQ?EQ.pregunta:T`¿Cómo se lee?`}</h2>${F(w.pal,'big','p')}${ops(x=>W[x].tr)}`;
 if(s.t==='pal')g.innerHTML=`<h2>${T`¿Cuál es «${main(w)}»?`}</h2>${ops(x=>W[x].pal,1)}`;
 if(s.t==='wr')g.innerHTML=`<h2>${T`Escribe qué significa`}</h2>${F(w.pal,'big','p')}${TRL}${sayB('w'+s.w)}<input class="txt" id="txt" aria-label="${T`Significado en español`}" placeholder="${T`En español`}" autocomplete="off" autocapitalize="off" spellcheck="false">`;
 if(s.t==='let')g.innerHTML=`<h2>${T`Monta «${main(w)}» ${RO.m}`}</h2>${tal(s.w)?'':`<p class="tr">${seg(w.tr)}</p>`}${lec(w.pr)}${sayB('w'+s.w)}<div class="ans" id="ans" ${LA}></div>${tray}<p class="note">${T`${RO.s}. Toca la palabra para borrar la última.`}</p>`;
 if(s.t==='ph')g.innerHTML=`<h2>${P[s.p][2]}</h2>${sayB('p'+s.p,T`Pista: escuchar la frase`)}<div class="ans" id="ans" ${LA} style="font-size:34px"></div>${tray}<p class="note">${I.dir==='rtl'?T`Ordena la frase de derecha a izquierda. Sobran dos palabras.`:T`Ordena la frase. Sobran dos palabras.`}</p>`;
 if(s.t==='pc')g.innerHTML=`<h2>${T`¿Qué dice esta frase?`}</h2>${F(P[s.p][0],'mid','p')}<p class="tr" id="tr">${D.tl?seg(P[s.p][1]):''}</p>${lec(P[s.p][5])}${sayB('p'+s.p)}${ops(x=>P[x][2],0,1)}`;
 if(s.t==='mt')g.innerHTML=`<h2>${T`Une las parejas`}</h2><div class="opts">${s.l.map((x,i)=>`<button class="o" data-m="${x}">${main(W[x])}</button><button class="o" ${LA} data-m="${s.r[i]}" data-f="1">${W[s.r[i]].pal}</button>`).join('')}</div>`;
 $('next').disabled=/let|ph|wr/.test(s.t);
 if(s.t==='wr')$('txt').focus({preventScroll:true});else if(/new|gr|lx|tx/.test(s.t))$('next').focus({preventScroll:true});scrollTo(0,0);if(s.t==='new')auto('w'+s.w);if(s.t==='la')say('w'+s.x)}
function miss(i){D.miss[i]=(D.miss[i]||0)+1;if(!S.bad.includes(i))S.bad.push(i);save()}
function grade(ok){
 const s=S.q[S.i],w=W[s.w],l=AB[s.a],e=l&&(s.t==='la'?{k:'w'+s.x,...W[s.x]}:exa(s.a)),tq=/tq|gq/.test(s.t),key=l?e.k:w?'w'+s.w:tq?'':'p'+s.p;A.done=true;
 if(l){D.lm[s.a]=Math.max(0,(D.lm[s.a]||0)+(ok?-1:1));if(!ok&&!S.bl.includes(s.a))S.bl.push(s.a);save()}
 if(!s.r){S.n++;if(ok)S.ok++}
 if(ok){if(w&&D.miss[s.w]&&s.t!=='mt'){D.miss[s.w]--;save()}}else{if(w)miss(s.w);if(s.t!=='mt')S.q.push({...s,r:1})}
 document.querySelectorAll('#stage .o,#stage .t,#stage input').forEach(b=>b.disabled=true);
 if($('tr')&&!l&&!tq)$('tr').innerHTML=seg(w?w.tr:P[s.p][1]);
 const y=s.t==='gq'&&RD[s.rd].v.flatMap(v=>v[3])[s.ans],sol=y?pt(F(y[0]),y[1],y[2]):tq?src(s).q[s.n][1]:l?`${F(l[0])} · ${l[1]} · ${T`suena ${l[2]}`}. ${s.t==='lc'?(s.ans?T`Sí se une.`:T`No se une a la siguiente.`):''} ${T`En ${co(F(e.pal),e.tr)}.`}`:w?pt(F(w.pal),w.tr,w.pr,w.es.split('/').join(', ')):s.p!=null?pt(F(P[s.p][0]),P[s.p][1],P[s.p][5],P[s.p][2]):ok?T`Todas a la primera`:T`Las parejas que se te resistieron quedan apuntadas para el repaso`;
 foot(ok?'ok':'no',`${s.t==='mt'||tq?'':sayB(key,T`Oír otra vez`)}<b>${ok?T`Correcto`:s.t==='mt'?T`Completado con fallos`:T`No es esa. La respuesta era:`}</b>${sol}`,T`Continuar`);
 $('next').disabled=false;$('next').focus({preventScroll:true});if(s.t!=='mt'&&!tq)auto(key)}
function choose(b){
 const s=S.q[S.i],v=+b.dataset.o,right=s.ans??(s.t==='pc'?s.p:s.w),ok=v===right;
 document.querySelectorAll('#stage .o').forEach(x=>{if(+x.dataset.o===right)x.classList.add('ok')});if(!ok)b.classList.add('no');grade(ok)}
function match(b){
 if(b.classList.contains('gone'))return;const p=A.sel;
 if(!p||!p.dataset.f===!b.dataset.f){if(p)p.classList.remove('sel');A.sel=p===b?null:b;if(p!==b)b.classList.add('sel');return}
 p.classList.remove('sel');A.sel=null;
 if(p.dataset.m===b.dataset.m){[p,b].forEach(x=>{x.classList.add('ok','gone');x.disabled=true});foot('','','');if(!--A.left)grade(!A.slip)}
 else{A.slip=true;miss(+(p.dataset.f?p:b).dataset.m);foot('no',`<b>${T`Esas dos no son pareja`}</b>`,'');[p,b].forEach(x=>{x.classList.add('no');setTimeout(()=>x.classList.remove('no'),700)})}}
function draw(){
 const s=S.q[S.i],a=A.pick.map(n=>s.k[n]);let x=a.join(s.t==='ph'?' ':'');
 if(s.t==='let'&&bare(W[s.w].pal).startsWith(x))x=chars(W[s.w].pal).slice(0,a.length).join('');$('ans').textContent=x;
 document.querySelectorAll('.t').forEach(t=>t.classList.toggle('used',A.pick.includes(+t.dataset.t)));$('next').disabled=!a.length}
const norm=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f¡!¿?.,]/g,'').replace(EN?/^(the|an?|to) /:/^(el|la|un|una|los|las) /,'').trim().replace(/\s+/g,' ');
function next(){
 if(!S||$('next').disabled||$('next').hidden)return;const s=S.q[S.i];
 if(A.done){S.i++;return step()}
 if(s.t==='wr')grade(W.filter(w=>w.pal===W[s.w].pal).some(w=>w.es.split('/').some(e=>norm(e)===norm($('txt').value))));
 else if(s.t==='let')grade(A.pick.map(n=>s.k[n]).join('')===bare(W[s.w].pal));
 else if(s.t==='ph'){const f=x=>bare(x).trim().replace(/\s+/g,' ').replace(OM,''),a=f(A.pick.map(n=>s.k[n]).join(' '));grade([P[s.p][0],...P[s.p][3]].some(x=>f(x)===a))}}
function finish(){
 if(S.rc!=null){const pc=Math.round(S.ok/S.n*100),n=S.rc;if(!S.fin){D.rc[n]=Math.max(D.rc[n]||0,pc);save()}S.fin=1;foot('','','');
  $('stage').innerHTML=`<div class="end"><h2>${RC[n].n}</h2><div class="n">${T`${S.ok} de ${S.n}`}</div><p>${S.ok===S.n?T`Lo has entendido todo a la primera.`:T`Vuelve a leerlo y busca la frase donde estaba la respuesta.`}</p><div class="acts">${n<RC.length-1?`<button class="go" data-c="${n+1}">${T`Siguiente: ${RC[n+1].n}`}</button>`:''}<button class="alt" data-c="${n}">${T`Volver a leerlo`}</button><button class="alt" data-home="comp">${T`Ver las lecturas`}</button></div></div>`;return}
 if(S.rd!=null){const pc=Math.round(S.ok/S.n*100),n=S.rd;if(!S.fin){D.rd[n]=Math.max(D.rd[n]||0,pc);save()}S.fin=1;foot('','','');
  $('stage').innerHTML=`<div class="end"><h2>${RD[n].n}</h2><div class="n">${pc} %</div><p>${T`${S.ok} de ${S.n} preguntas bien a la primera.`}</p><div class="acts">${n<RD.length-1?`<button class="go" data-r="${n+1}">${T`Siguiente: ${RD[n+1].n}`}</button>`:''}<button class="alt" data-r="${n}">${T`Volver a leerlo`}</button><button class="alt" data-home="lect">${T`Ver las lecturas`}</button></div></div>`;return}
 if(S.f!=null){const pc=Math.round(S.ok/S.n*100),f=S.f;if(!S.fin){D.abc[f]=Math.max(D.abc[f]||0,pc);save()}S.fin=1;foot('','','');const nx=f<TODAS-1?f+1:TODAS;
  $('stage').innerHTML=`<div class="end"><h2>${T`Práctica terminada`}</h2><div class="n">${pc} %</div><p>${T`${S.ok} de ${S.n} ejercicios bien a la primera.`}</p>${S.bl.length?`<p>${RO.r}:</p><div class="rep">${S.bl.map(i=>`<span>${F(AB[i][0])} ${AB[i][1]}, ${AB[i][2]}</span>`).join('')}</div>`:''}<div class="acts"><button class="go" data-a="${nx}">${nx===TODAS?T`Practicar las ${AB.length}`:T`Siguiente grupo`}</button>${f<TODAS?`<button class="alt" data-a="${f}">${T`Repetir grupo`}</button>`:''}<button class="alt" data-home="abc">${RO.v}</button></div></div>`;return}
 const pc=Math.round(S.ok/S.n*100),u=S.u;if(!S.fin){if(u!==R){D.best[u]=Math.max(D.best[u]||0,pc);save()}hoy()}S.fin=1;
 foot('','','');const nx=u!==R&&RK[u]<ORD.length-1?ORD[RK[u]+1]:R;
 $('stage').innerHTML=`<div class="end"><h2>${u===R?T`Repaso terminado`:T`Lección terminada`}</h2><div class="n">${pc} %</div><p>${T`${S.ok} de ${S.n} ejercicios bien a la primera.`}</p>${S.bad.length?`<p>${T`Conviene que repases:`}</p><div class="rep">${S.bad.map(i=>`<span>${F(W[i].pal)} ${co(W[i].tr,main(W[i]))}</span>`).join('')}</div>`:''}<div class="acts"><button class="go" data-u="${nx}">${nx===R?T`Repaso mixto`:T`Siguiente: ${U[nx].n}`}</button>${u!==R?`<button class="alt" data-u="${u}">${T`Repetir lección`}</button>`:''}<button class="alt" data-home="1">${T`Ver lecciones`}</button></div></div>`}

document.addEventListener('click',e=>{const b=e.target.closest('button,#ans');if(!b)return;const d=b.dataset;
 if(d.home){S=null;show();if(d.home!=='1')$(d.home).scrollIntoView()}else if(d.r!=null)beginR(+d.r);else if(d.c!=null)beginC(+d.c);else if(d.ln){const o=b.getAttribute('aria-expanded')!=='true';b.setAttribute('aria-expanded',o);[...b.parentNode.children].slice(1).forEach(x=>x.hidden=!o);if(o)say(d.ln)}
 else if(d.all){const[k,n,l]=d.all.split(',');seq(Array.from({length:+l},(_,i)=>k+(+n+i)))}
 else if(b.id==='alltr'){const o=!b.dataset.ve;b.dataset.ve=o?'1':'';b.textContent=o?T`Ocultar traducción`:T`Mostrar traducción`;document.querySelectorAll('#stage .tx').forEach(x=>{x.children[0].setAttribute('aria-expanded',o);[...x.children].slice(1).forEach(y=>y.hidden=!o)})}
 else if(b.id==='tolect'||b.id==='tocomp')$(b.id.slice(2)).scrollIntoView({behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'});else if(d.a!=null)beginA(+d.a);else if(d.l!=null)letter(b);else if(b.id==='toabc')$('abc').scrollIntoView({behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'});else if(d.u!=null)begin(+d.u);
 else if(d.say){say(d.say);if($('txt')&&!A.done)$('txt').focus({preventScroll:true})}
 else if(b.id==='quit'){const a=S.f!=null?'abc':S.rd!=null?'lect':S.rc!=null?'comp':'';S=null;show();if(a)$(a).scrollIntoView()}
 else if(b.id==='tl'){D.tl=!D.tl;save();b.setAttribute('aria-pressed',D.tl);const s=S.q[S.i];if($('tr')&&!A.done)$('tr').innerHTML=D.tl?seg(s.w!=null?W[s.w].tr:P[s.p][1]):''}
 else if(b.id==='sn'){D.snd=!D.snd;save();b.setAttribute('aria-pressed',D.snd);if(!D.snd)hush()}
 else if(b.id==='next')next();
 else if(A&&!A.done){if(d.o!=null)choose(b);else if(d.m!=null)match(b);else if(d.t!=null){A.pick.push(+d.t);draw()}else if(b.id==='ans'){A.pick.pop();draw()}}},{signal});
document.addEventListener('input',e=>{if(e.target.id==='txt')$('next').disabled=!e.target.value.trim()},{signal});
document.addEventListener('keydown',e=>{if(!S||e.ctrlKey||e.metaKey||e.altKey)return;
 if(e.target.id==='txt'){if(e.key==='Enter'){e.preventDefault();next()}return}
 if(A&&!A.done&&/^[1-4]$/.test(e.key)){const b=document.querySelector(`.o[data-n="${e.key}"]`);if(b)choose(b)}
 else if(A&&!A.done&&e.key==='Backspace'&&$('ans')){A.pick.pop();draw()}
 else if(e.key==='Enter'&&(e.target===document.body)){e.preventDefault();next()}},{signal});

signal?.addEventListener('abort',()=>{S=null;hush()});
/*pruebas*/
$('inicio').hidden=true;save();show()}
