/* Páginas interiores: la luz, la barra, el botón de WhatsApp, las frases y la cuenta de horas */
(()=>{
const $=(s,e=document)=>e.querySelector(s),$$=(s,e=document)=>[...e.querySelectorAll(s)],html=document.documentElement;
const quieto=matchMedia('(prefers-reduced-motion:reduce)').matches,WA='https://wa.me/34666225457?text=';

/* La luz */
const llave=$('.llave');
const dice=()=>{const claro=html.dataset.theme==='light';llave.setAttribute('aria-pressed',claro);llave.setAttribute('aria-label',claro?'Apagar la luz':'Encender la luz');$('meta[name=theme-color]').content=claro?'#c5b6fb':'#2d2159'};
dice();
llave.addEventListener('click',()=>{
  const nuevo=html.dataset.theme==='light'?'dark':'light',cambia=()=>{html.dataset.theme=nuevo;dice()};
  if(document.startViewTransition&&!quieto)document.startViewTransition(cambia);else cambia();
  try{localStorage.setItem('jagc-theme',nuevo)}catch{}
});

/* La barra y el botón flotante: sale cuando no hay otro botón de contacto a la vista */
const barra=$('.barra'),flota=$('.flota'),vistos=new Set();
const alMover=()=>barra.classList.toggle('lejos',scrollY>8);
addEventListener('scroll',alMover,{passive:true});alMover();
const mira=new IntersectionObserver(es=>{for(const e of es)e.isIntersecting?vistos.add(e.target):vistos.delete(e.target);flota.classList.toggle('sale',!vistos.size)});
$$('.abre,.remate,.recado,.final,.cuenta__boton').forEach(e=>mira.observe(e));

/* El mensaje: lo que marques y la cuenta que hagas van escritos en todos los enlaces de WhatsApp */
const enlaces=$$('[data-wa]');
if(enlaces.length){
  const base=new URL(enlaces[0].href).searchParams.get('text'),frases=$$('.mepasa'),recado=$('.recado span');
  let horas='';
  const escribe=()=>{
    const si=frases.filter(b=>b.getAttribute('aria-pressed')==='true').map(b=>b.dataset.frase);
    const t=base+(si.length?' Me pasa esto: '+(si.length>1?si.slice(0,-1).join('; ')+', y además '+si.at(-1):si[0])+'.':'')+horas;
    enlaces.forEach(a=>a.href=WA+encodeURIComponent(t));
    if(recado)recado.textContent=t;
  };
  frases.forEach(b=>b.addEventListener('click',()=>{const si=b.getAttribute('aria-pressed')!=='true';b.setAttribute('aria-pressed',si);b.textContent=si?'Apuntado':'Me pasa';escribe()}));

  /* La cuenta de horas */
  const cuenta=$('.cuenta');
  if(cuenta){
    const n=v=>v.toLocaleString('es-ES',{maximumFractionDigits:0,useGrouping:'always'});
    const pinta=ev=>{
      const {minutos,veces,personas}=cuenta.elements,m=+minutos.value,v=+veces.value,p=+personas.value,h=m*v*p*cuenta.dataset.semanas/60,j=h/8;
      const dura=m<60?m+' min':Math.floor(m/60)+' h'+(m%60?' '+m%60+' min':'');
      [[minutos,dura],[veces,v],[personas,p]].forEach(([c,t])=>{c.nextElementSibling.textContent=t;c.style.setProperty('--lleno',(c.value-c.min)/(c.max-c.min));c.setAttribute('aria-valuetext',t)});
      const redondo=h<10?Math.round(h):h<1000?Math.round(h):Math.round(h/10)*10;
      $('.tira-papel b',cuenta).textContent=n(redondo)+(redondo===1?' hora al año':' horas al año');
      $('.cuenta__nota span',cuenta).textContent=j<1?'menos de una':Math.abs(j-Math.round(j))<.02?n(j):j<Math.round(j)?'casi '+n(j):'algo más de '+n(j);
      $('.cuenta__nota',cuenta).firstChild.textContent=j<1?'Es ':'Son ';
      $('.cuenta__nota span',cuenta).nextSibling.textContent=(Math.round(j)<=1?' jornada':' jornadas')+' de ocho horas, contando '+cuenta.dataset.semanas+' semanas de trabajo.';
      if(ev){horas=` Tengo una tarea que se nos lleva unas ${n(redondo)} horas al año (${dura}, ${v} ${v===1?'vez':'veces'} por semana${p>1?', '+p+' personas':''}).`;escribe()}
    };
    cuenta.addEventListener('input',pinta);cuenta.addEventListener('submit',e=>e.preventDefault());pinta();
  }
}

/* En esta página: dónde vas */
const puntos=$$('.indice a');
if(puntos.length&&matchMedia('(min-width:1001px)').matches){
  const de=new Map(puntos.map(a=>[$(a.hash),a]));
  const ve=new IntersectionObserver(es=>{for(const e of es)if(e.isIntersecting){puntos.forEach(a=>a.removeAttribute('aria-current'));de.get(e.target).setAttribute('aria-current','true')}},{rootMargin:'-12% 0px -72%'});
  de.forEach((a,h)=>h&&ve.observe(h));
}
})();
