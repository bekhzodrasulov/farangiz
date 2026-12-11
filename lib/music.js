import { CFG } from './config';

// Jingle Bells (общественное достояние): мелодия + бас + бубенцы, синтез через Web Audio
const MEL=[[64,1],[64,1],[64,2],[64,1],[64,1],[64,2],[64,1],[67,1],[60,1.5],[62,.5],[64,4],[65,1],[65,1],[65,1.5],[65,.5],[65,1],[64,1],[64,1],[64,.5],[64,.5],[64,1],[62,1],[62,1],[64,1],[62,2],[67,2],[64,1],[64,1],[64,2],[64,1],[64,1],[64,2],[64,1],[67,1],[60,1.5],[62,.5],[64,4],[65,1],[65,1],[65,1.5],[65,.5],[65,1],[64,1],[64,1],[67,1],[67,1],[65,1],[62,1],[60,4]];
const BS='CCCCFFCGCCCCFFGC',R={C:36,F:41,G:43},B=.26; // B — длительность доли (меньше = быстрее)
let ac,master,cur,nb,loopT,playing=false;
const fq=m=>440*2**((m-69)/12);
function tone(m,t0,d){[[1,1],[2,.3],[3,.12],[4.2,.07]].forEach(([k,a])=>{const o=ac.createOscillator(),v=ac.createGain();o.frequency.value=fq(m+12)*k;v.gain.setValueAtTime(0,t0);v.gain.linearRampToValueAtTime(a*.45,t0+.008);v.gain.exponentialRampToValueAtTime(.0001,t0+d+.45);o.connect(v);v.connect(cur);o.start(t0);o.stop(t0+d+.5)})}
function bs(m,t0){const o=ac.createOscillator(),v=ac.createGain();o.type='triangle';o.frequency.value=fq(m);v.gain.setValueAtTime(0,t0);v.gain.linearRampToValueAtTime(.5,t0+.01);v.gain.exponentialRampToValueAtTime(.001,t0+B*1.8);o.connect(v);v.connect(cur);o.start(t0);o.stop(t0+B*2)}
function bell(t0,a){const s=ac.createBufferSource(),f=ac.createBiquadFilter(),v=ac.createGain();s.buffer=nb;f.type='highpass';f.frequency.value=6500;v.gain.setValueAtTime(a,t0);v.gain.exponentialRampToValueAtTime(.001,t0+.06);s.connect(f);f.connect(v);v.connect(cur);s.start(t0);s.stop(t0+.08)}
function sched(){if(!playing)return;cur=ac.createGain();cur.connect(master);const s=ac.currentTime+.1;let t0=s;
MEL.forEach(([m,b])=>{tone(m,t0,b*B);t0+=b*B});
for(let i=0;i<16;i++){const r=R[BS[i]],b0=s+i*4*B;bs(r,b0);bs(r+7,b0+2*B)}
for(let k=0;k<128;k++)bell(s+k*B/2,k%2?.18:.4);
loopT=setTimeout(sched,(t0-ac.currentTime+.6)*1000)}
let el;
function songEl(){
  if(!el){el=new Audio(CFG.song);el.loop=true;el.preload='auto';el.volume=CFG.volume??.7}
  return el;
}
/** Начать загрузку песни заранее, пока она читает первый экран */
export function preloadMusic(){
  if(!CFG.song)return;
  try{songEl().load()}catch(e){}
}
/**
 * music(true) — включить, music(false) — выключить.
 * Возвращает Promise<boolean>: играет ли музыка на самом деле
 * (если браузер не дал запустить звук, вернётся false и иконка покажет 🔇).
 */
export function music(on){
  // своя песня: файл лежит в public/music/, путь указан в CFG.song
  if(CFG.song){
    try{
      const a=songEl();
      if(!on){a.pause();return Promise.resolve(false)}
      const r=a.play(); // вызывается сразу в обработчике нажатия, иначе iOS не разрешит звук
      return r&&r.then?r.then(()=>true,()=>false):Promise.resolve(!a.paused);
    }catch(e){return Promise.resolve(false)}
  }
  try{
    if(on){
      if(!ac){ac=new(window.AudioContext||window.webkitAudioContext)();master=ac.createGain();master.gain.value=.2;master.connect(ac.destination);nb=ac.createBuffer(1,Math.floor(ac.sampleRate*.1),ac.sampleRate);const d=nb.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1}
      const r=ac.resume();if(!playing){playing=true;sched()}
      return Promise.resolve(r).then(()=>ac.state==='running',()=>false);
    }else{playing=false;clearTimeout(loopT);if(cur)cur.disconnect()}
  }catch(e){}
  return Promise.resolve(playing);
}
