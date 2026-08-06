const colors = [
  {de:'Schwarz II',en:'Black II',code:'668',cat:'STANDARD',hex:'#090A0C',p:0.000},
  {de:'Alpinweiß III',en:'Alpine White III',code:'300',cat:'STANDARD',hex:'#E9E8E1',p:0.055},
  {de:'Titansilber Metallic',en:'Titanium Silver Metallic',code:'354',cat:'METALLIC',hex:'#AEB6BC',p:0.115},
  {de:'Silbergrau Metallic',en:'Silver Grey Metallic',code:'A08',cat:'METALLIC',hex:'#747E83',p:0.170},
  {de:'Stahlgrau Metallic',en:'Steel Grey Metallic',code:'400',cat:'METALLIC',hex:'#4D565B',p:0.225},
  {de:'Carbonschwarz Metallic',en:'Carbon Black Metallic',code:'416',cat:'METALLIC',hex:'#101823',p:0.280},
  {de:'Orientblau Metallic',en:'Orient Blue Metallic',code:'317',cat:'METALLIC',hex:'#10263C',p:0.335},
  {de:'Topasblau Metallic',en:'Topaz Blue Metallic',code:'364',cat:'METALLIC',hex:'#24557B',p:0.390},
  {de:'Mysticblau Metallic',en:'Mystic Blue Metallic',code:'A07',cat:'METALLIC',hex:'#3E6D96',p:0.445},
  {de:'Estorilblau Metallic',en:'Estoril Blue Metallic',code:'335',cat:'INDIVIDUAL',hex:'#2868A0',p:0.500},
  {de:'Laguna Seca Blau',en:'Laguna Seca Blue',code:'448',cat:'INDIVIDUAL',hex:'#3B9AC0',p:0.555},
  {de:'Oxfordgrün II Metallic',en:'Oxford Green II Metallic',code:'430',cat:'INDIVIDUAL',hex:'#25483C',p:0.610},
  {de:'Phoenixgelb Metallic',en:'Phoenix Yellow Metallic',code:'445',cat:'INDIVIDUAL',hex:'#A6A43B',p:0.665},
  {de:'Dakar Gelb II',en:'Dakar Yellow II',code:'337',cat:'INDIVIDUAL',hex:'#D8BE3C',p:0.720},
  {de:'Japanrot',en:'Japan Red',code:'438',cat:'INDIVIDUAL',hex:'#B52A2F',p:0.775},
  {de:'Imolarot II',en:'Imola Red II',code:'405',cat:'INDIVIDUAL',hex:'#8D1722',p:0.830},
  {de:'Mora Metallic',en:'Mora Metallic',code:'359',cat:'INDIVIDUAL',hex:'#68465F',p:0.875},
  {de:'Velvet Blue Metallic',en:'Velvet Blue Metallic',code:'379',cat:'INDIVIDUAL',hex:'#302A5A',p:0.920},
  {de:'Blau-Schwarz Übergang',en:'Blue-Black Transition',code:'—',cat:'TRANSITION',hex:'#111724',p:0.965},
  {de:'Schwarz II',en:'Black II',code:'668',cat:'STANDARD',hex:'#090A0C',p:1.000}
];

const copy = {
  de: {
    colorLabel:'AKTUELLE FARBE',
    hero:{eyebrow:'01 / E46',title:'Form. Funktion. Fahrfreude.',body:'Eine Baureihe, viele Charaktere.'},
    models:{eyebrow:'02 / Modelle',title:'Eine Plattform. Acht Perspektiven.',body:'Limousine, Touring, Coupé, Cabrio, Compact, M3 Coupé, M3 Cabrio und CSL.'},
    engines:{eyebrow:'03 / Motorisierung',title:'Der Charakter beginnt unter der Haube.',body:'Vierzylinder, Reihensechser, Diesel und der S54.'},
    facelift:{eyebrow:'04 / Evolution',title:'Verändert im Detail. Vertraut im Profil.',body:'Vorfacelift und Facelift in einer durchgehenden Frontansicht.'},
    performance:{eyebrow:'05 / M',title:'Breiter. Direkter. Konsequenter.',body:'M3, M3 Cabrio und CSL schärfen die Idee des E46.'},
    colors:{eyebrow:'06 / Farben',title:'Farbe als Bewegung.',body:'Uni, Metallic und Individual in einem fließenden Spektrum.'},
    legacy:{eyebrow:'07 / Vermächtnis',title:'Mehr als ein M3.',body:'Eine vollständige Familie zwischen analoger Mechanik und digitaler Moderne.'}
  },
  en: {
    colorLabel:'CURRENT COLOR',
    hero:{eyebrow:'01 / E46',title:'Form. Function. Driving pleasure.',body:'One generation, many characters.'},
    models:{eyebrow:'02 / Models',title:'One platform. Eight perspectives.',body:'Sedan, Touring, Coupé, Convertible, Compact, M3 Coupé, M3 Convertible and CSL.'},
    engines:{eyebrow:'03 / Engines',title:'Character begins beneath the hood.',body:'Four-cylinder, inline-six, diesel and the S54.'},
    facelift:{eyebrow:'04 / Evolution',title:'Changed in detail. Familiar in profile.',body:'Pre-facelift and facelift in one continuous front view.'},
    performance:{eyebrow:'05 / M',title:'Wider. More direct. More focused.',body:'M3, M3 Convertible and CSL sharpen the E46 idea.'},
    colors:{eyebrow:'06 / Colors',title:'Color as motion.',body:'Solid, metallic and Individual paints in one fluid spectrum.'},
    legacy:{eyebrow:'07 / Legacy',title:'More than an M3.',body:'A complete family between analogue mechanics and the digital age.'}
  }
};

let language = localStorage.getItem('e46-language') || 'de';
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const root = document.documentElement;
const vehicle = document.querySelector('.vehicle');
const progressBar = document.querySelector('.progress span');
const paintName = document.querySelector('#paintName');
const paintMeta = document.querySelector('#paintMeta');
const languageButton = document.querySelector('.language');

const clamp = (v,a=0,b=1) => Math.min(b,Math.max(a,v));
const smooth = t => t*t*(3-2*t);

function hexToRgb(hex){
  const n=parseInt(hex.slice(1),16); return [(n>>16)&255,(n>>8)&255,n&255].map(v=>v/255);
}
function srgbToLinear(c){ return c<=.04045?c/12.92:Math.pow((c+.055)/1.055,2.4); }
function linearToSrgb(c){ return c<=.0031308?12.92*c:1.055*Math.pow(c,1/2.4)-.055; }
function rgbToOklab(rgb){
  const [r,g,b]=rgb.map(srgbToLinear);
  const l=.4122214708*r+.5363325363*g+.0514459929*b;
  const m=.2119034982*r+.6806995451*g+.1073969566*b;
  const s=.0883024619*r+.2817188376*g+.6299787005*b;
  const l3=Math.cbrt(l),m3=Math.cbrt(m),s3=Math.cbrt(s);
  return [.2104542553*l3+.793617785*m3-.0040720468*s3,1.9779984951*l3-2.428592205*m3+.4505937099*s3,.0259040371*l3+.7827717662*m3-.808675766*s3];
}
function oklabToRgb([L,a,b]){
  const l=Math.pow(L+.3963377774*a+.2158037573*b,3);
  const m=Math.pow(L-.1055613458*a-.0638541728*b,3);
  const s=Math.pow(L-.0894841775*a-1.291485548*b,3);
  const rgb=[4.0767416621*l-3.3077115913*m+.2309699292*s,-1.2684380046*l+2.6097574011*m-.3413193965*s,-.0041960863*l-.7034186147*m+1.707614701*s].map(linearToSrgb).map(v=>Math.round(clamp(v)*255));
  return `rgb(${rgb.join(' ')})`;
}
function mixColor(a,b,t){
  const A=rgbToOklab(hexToRgb(a)), B=rgbToOklab(hexToRgb(b));
  return oklabToRgb(A.map((v,i)=>v+(B[i]-v)*smooth(t)));
}
function segmentAt(p){
  let i=0; while(i<colors.length-2 && p>colors[i+1].p) i++;
  const a=colors[i], b=colors[i+1];
  return {a,b,t:clamp((p-a.p)/(b.p-a.p||1))};
}
function nearestColor(p){ return colors.reduce((best,c)=>Math.abs(c.p-p)<Math.abs(best.p-p)?c:best,colors[0]); }
function local(p,a,b){ return clamp((p-a)/(b-a)); }
function sceneMotion(p){
  let x=0,y=0,s=1,r=0,o=.94;
  if(p>=.12 && p<.30){ const t=smooth(local(p,.12,.30)); x=-20*t; y=38*t; s=1-.06*t; r=-1.5*t; }
  if(p>=.30 && p<.47){ const t=smooth(local(p,.30,.47)); x=-90*t; y=45*t; s=1+.55*t; r=-3*t; }
  if(p>=.47 && p<.61){ const t=smooth(local(p,.47,.61)); x=-55+25*t; y=20-12*t; s=1.35-.12*t; r=-3+3*t; }
  if(p>=.61 && p<.75){ const t=smooth(local(p,.61,.75)); x=-30+15*t; y=8+8*t; s=1.23-.08*t; r=1.5*t; }
  if(p>=.75 && p<.93){ const t=smooth(local(p,.75,.93)); x=-15+8*Math.sin(t*Math.PI); y=16-8*t; s=1.15; r=1.5-1.5*t; }
  if(p>=.93){ const t=smooth(local(p,.93,1)); x=-7+7*t; y=8-8*t; s=1.15-.15*t; r=0; }
  if(innerWidth<760){ x*=.32; y+=45; s*=1.02; o=.56 + .10*Math.sin(p*Math.PI); }
  return {x,y,s,r,o};
}
function updateCopy(){
  document.documentElement.lang=language;
  document.querySelector('[data-copy="colorLabel"]').textContent=copy[language].colorLabel;
  document.querySelectorAll('[data-key]').forEach(el=>{
    const [section,key]=el.dataset.key.split('.'); el.textContent=copy[language][section][key];
  });
  const c=nearestColor(currentProgress); paintName.textContent=c[language];
}
let currentProgress=0, renderedProgress=0;
function onScroll(){
  const max=document.documentElement.scrollHeight-innerHeight;
  currentProgress=max>0?clamp(scrollY/max):0;
}
function frame(){
  renderedProgress += (currentProgress-renderedProgress)*(reduced?1:.085);
  const p=renderedProgress;
  const seg=segmentAt(p);
  root.style.setProperty('--scene',mixColor(seg.a.hex,seg.b.hex,seg.t));
  const m=sceneMotion(p);
  root.style.setProperty('--vehicle-x',`${m.x}px`);
  root.style.setProperty('--vehicle-y',`${m.y}px`);
  root.style.setProperty('--vehicle-scale',m.s.toFixed(4));
  root.style.setProperty('--vehicle-rotate',`${m.r}deg`);
  root.style.setProperty('--vehicle-opacity',m.o.toFixed(3));
  progressBar.style.transform=`scaleX(${p})`;
  const c=nearestColor(p);
  if(paintName.dataset.id!==c.de){
    paintName.dataset.id=c.de; paintName.textContent=c[language]; paintMeta.textContent=`${c.code} · ${c.cat}`;
  }
  requestAnimationFrame(frame);
}
languageButton.addEventListener('click',()=>{
  language=language==='de'?'en':'de'; localStorage.setItem('e46-language',language); updateCopy();
});
addEventListener('scroll',onScroll,{passive:true});
addEventListener('resize',onScroll);
onScroll(); updateCopy(); frame();
