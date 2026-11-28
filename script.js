const A = [[1, 2, 3], [2, 1, 3], [3, 1, 2]];
let fila = 1, columna = 1, turno = 0;
const $ = id => document.getElementById(id);
const matriz = $('matriz'), submatriz = $('submatriz');
const resultado = $('resultado'), seleccion = $('seleccion');
const reducido = matchMedia('(prefers-reduced-motion: reduce)').matches;
const pausa = ms => new Promise(resolve => setTimeout(resolve, reducido ? 0 : ms));
function dibujar() {
  turno++;
  document.querySelectorAll('.voladora').forEach(x => x.remove());
  $('animar').disabled = false;
  $('flechas').replaceChildren();
  matriz.replaceChildren(); submatriz.replaceChildren();
  resultado.textContent = 'El resultado aparecerá al terminar la animación.';
  $('paso').textContent = 'Listo. Pulsa «Animar paso a paso».';
  seleccion.textContent = `Elemento a(${fila+1}, ${columna+1}) = ${A[fila][columna]}`;
  A.forEach((r,i) => r.forEach((valor,j) => {
    const b = document.createElement('button'); b.className = 'celda';
    b.textContent = valor;
    b.setAttribute('aria-label', `Fila ${i+1}, columna ${j+1}: ${valor}`);
    b.setAttribute('aria-pressed', String(i===fila && j===columna));
    if(i===fila && j===columna) b.classList.add('elegida');
    b.onclick = () => { fila=i; columna=j; dibujar(); };
    matriz.append(b);
  }));
}
function diagonal(a,b,color) {
  const rect = $('flechas').getBoundingClientRect();
  const r1=a.getBoundingClientRect(), r2=b.getBoundingClientRect();
  const line = document.createElementNS('http://www.w3.org/2000/svg','line');
  const scale=166/rect.width;
  Object.entries({x1:(r1.x+r1.width/2-rect.x)*scale, y1:r1.y+r1.height/2-rect.y,
    x2:(r2.x+r2.width/2-rect.x)*scale, y2:r2.y+r2.height/2-rect.y, stroke:color}).forEach(([k,v])=>line.setAttribute(k,v));
  $('flechas').append(line);
}
$('animar').onclick = async () => {
  dibujar(); const actual=turno;
  const vigente=()=>actual===turno;
  $('animar').disabled = true;
  const celdas=[...matriz.children];
  const supervivientes=celdas.filter((_,n)=>Math.floor(n/3)!==fila && n%3!==columna);
  const eliminadas=celdas.filter(x=>!supervivientes.includes(x));
  $('paso').textContent=`1 / 5 · Marcamos la fila ${fila+1} y la columna ${columna+1}.`;
  eliminadas.forEach(x=>x.classList.add('marcada'));
  await pausa(1200); if(!vigente()) return;
  $('paso').textContent='2 / 5 · Eliminamos los cinco elementos marcados.';
  await Promise.all(eliminadas.map(x=>x.animate([
    {opacity:1, transform:'scale(1)'},
    {opacity:0, transform:'translateY(-35px) rotate(15deg) scale(.4)'}
  ],{duration:reducido?0:850,fill:'forwards'}).finished));
  if(!vigente()) return;
  $('paso').textContent='3 / 5 · Los cuatro números restantes forman una matriz de 2 × 2.';
  supervivientes.forEach(origen=>{
    const destino=document.createElement('span'); destino.className='celda destino';
    destino.textContent=origen.textContent; submatriz.append(destino);
  });
  const destinos=[...submatriz.children];
  await Promise.all(supervivientes.map(async(origen,i)=>{
    const r=origen.getBoundingClientRect(), d=destinos[i].getBoundingClientRect();
    const clon=document.createElement('span'); clon.className='celda voladora'; clon.textContent=origen.textContent;
    Object.assign(clon.style,{left:r.x+'px',top:r.y+'px',width:r.width+'px',height:r.height+'px'});
    document.body.append(clon); origen.style.opacity='.15';
    await clon.animate([{transform:'translate(0,0) scale(1)'},
      {transform:`translate(${(d.x-r.x)*.5}px,${(d.y-r.y)*.5-35}px) scale(1.15)`,offset:.5},
      {transform:`translate(${d.x-r.x}px,${d.y-r.y}px) scale(1)`}],
      {duration:reducido?0:1500,delay:reducido?0:i*180,easing:'ease-in-out',fill:'forwards'}).finished;
    clon.remove(); if(vigente()) destinos[i].classList.remove('destino');
  }));
  if(!vigente()) return;
  const B=A.filter((_,i)=>i!==fila).map(r=>r.filter((_,j)=>j!==columna));
  const primero=B[0][0]*B[1][1], segundo=B[0][1]*B[1][0];
  $('paso').textContent='4 / 5 · Multiplicamos las diagonales y restamos los productos.';
  destinos[0].classList.add('producto'); destinos[3].classList.add('producto');
  diagonal(destinos[0],destinos[3],'#ffc56e');
  resultado.textContent=`Diagonal principal: (${B[0][0]}) × (${B[1][1]}) = ${primero}`;
  await pausa(1800); if(!vigente()) return;
  destinos[1].classList.add('producto2'); destinos[2].classList.add('producto2');
  diagonal(destinos[1],destinos[2],'#a9a1ff');
  resultado.innerHTML+=`<br>Otra diagonal: (${B[0][1]}) × (${B[1][0]}) = ${segundo}`;
  await pausa(1800); if(!vigente()) return;
  const menor=primero-segundo, signo=(-1)**(fila+columna+2);
  $('paso').textContent='5 / 5 · Aplicamos el signo del cofactor. ¡Completado!';
  resultado.innerHTML+=`<br><b>Menor M<sub>${fila+1}${columna+1}</sub> = ${primero} − (${segundo}) = ${menor}</b><br><b>Cofactor C<sub>${fila+1}${columna+1}</sub> = (−1)<sup>${fila+1}+${columna+1}</sup> × (${menor}) = ${signo*menor}</b>`;
  $('animar').disabled=false;
};
$('reiniciar').onclick=()=>{fila=1;columna=1;dibujar();};
dibujar();
