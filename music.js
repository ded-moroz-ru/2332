/* =====================================================================
   МУЗЫКА: фоновые мелодии генерируются прямо в браузере (Web Audio), файлов не нужно.
   Три трека; в story.js карта BGM связывает локации с треками (режим «Авто»).
   Свои файлы: положи mp3 в assets/music/ и добавь в TRACKS поле src:"assets/music/имя.mp3".
   ===================================================================== */
const MUSIC = (() => {
  const TRACKS = [
    {id:"morning", name:"Утро в колледже", bpm:76, root:60, scale:[0,2,4,7,9], prog:[[0,4,7],[-3,0,4],[-7,-3,0],[-5,-1,2]], wave:"triangle"},
    {id:"snow",    name:"Снег за окном",   bpm:58, root:57, scale:[0,3,5,7,10], prog:[[0,3,7],[-4,0,3],[3,7,10],[-2,2,5]], wave:"sine"},
    {id:"warm",    name:"Чак-Чак вечером", bpm:88, root:53, scale:[0,2,4,7,9], prog:[[0,4,7],[7,11,14],[2,5,9],[5,9,12]], wave:"triangle"}
  ];
  let ctx, master, rev, bus, cur = null, tm = null, step = 0, nextT = 0, started = false, pending = null, audio = null;
  const mtof = m => 440 * Math.pow(2, (m - 69) / 12);
  function init(){
    if (ctx) return true;
    try {
      ctx = new (window.AudioContext || window.webkitAudioContext)();
      master = ctx.createGain(); master.gain.value = 0;
      const comp = ctx.createDynamicsCompressor(); master.connect(comp); comp.connect(ctx.destination);
      rev = ctx.createConvolver(); const len = ctx.sampleRate * 2.8, buf = ctx.createBuffer(2, len, ctx.sampleRate);
      for (let c = 0; c < 2; c++){ const d = buf.getChannelData(c); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 2.6); }
      rev.buffer = buf; const rg = ctx.createGain(); rg.gain.value = .55; rev.connect(rg); rg.connect(master);
      return true;
    } catch(e){ return false; }
  }
  function note(t, m, dur, vol, wave, lp){
    const o = ctx.createOscillator(), g = ctx.createGain(), f = ctx.createBiquadFilter();
    o.type = wave; o.frequency.value = mtof(m); f.type = "lowpass"; f.frequency.value = lp;
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + Math.min(.7, dur * .3)); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
    o.connect(f); f.connect(g); g.connect(bus); o.start(t); o.stop(t + dur + .1);
  }
  function tick(){
    if (!cur || !ctx) return;
    const eighth = 30 / cur.bpm;
    while (nextT < ctx.currentTime + 1.2){
      const bar = Math.floor(step / 8) % cur.prog.length, i = step % 8, ch = cur.prog[bar], r = cur.root;
      if (i === 0){
        ch.forEach(n => note(nextT, r + n, eighth * 8 + 1.6, .05, "sine", 900));
        note(nextT, r + ch[0] - 12, eighth * 6, .07, "sine", 500);
      }
      if (i % 2 === 0 && Math.random() < .42){
        const n = cur.scale[Math.floor(Math.random() * cur.scale.length)] + (Math.random() < .5 ? 12 : 24);
        note(nextT, r + n, 2.2, .055, cur.wave, 2600);
      }
      nextT += eighth; step++;
    }
  }
  function play(id){
    const t = TRACKS.find(x => x.id === id) || TRACKS[0];
    if (!init()) return; if (ctx.state === "suspended") ctx.resume();
    if (cur && cur.id === t.id && bus) return;
    if (bus){ const old = bus; old.gain.setTargetAtTime(0, ctx.currentTime, .6); setTimeout(() => { try { old.disconnect(); } catch(e){} }, 3500); }
    bus = ctx.createGain(); bus.gain.value = 1; bus.connect(master); bus.connect(rev);
    cur = t; step = 0; nextT = ctx.currentTime + .2; if (!tm) tm = setInterval(tick, 250);
    apply();
  }
  function apply(){ if (ctx) master.gain.setTargetAtTime(CFG.mus ? CFG.vol / 100 * .9 : 0, ctx.currentTime, .35); }
  function start(){
    if (started) return; started = true;
    const id = CFG.trk !== "auto" ? CFG.trk : (pending || "morning"); play(id);
  }
  function scene(bg){
    if (CFG.trk !== "auto") return;
    const id = typeof BGM !== "undefined" && BGM[bg]; if (!id) return;
    if (started) play(id); else pending = id;
  }
  function setTrack(id){ CFG.trk = id; saveCFG(); if (id === "auto"){ const s = S && S.bg && typeof BGM !== "undefined" ? BGM[S.bg] : null; if (started && s) play(s); } else { started = true; play(id); } if (CFG.mus) apply(); }
  function cycle(){ const ids = ["auto"].concat(TRACKS.map(t => t.id)); setTrack(ids[(ids.indexOf(CFG.trk) + 1) % ids.length]); }
  function stepTrack(d){ const i = TRACKS.findIndex(t => cur && t.id === cur.id); setTrack(TRACKS[(i + d + TRACKS.length) % TRACKS.length].id); }
  const label = () => CFG.trk === "auto" ? "Авто" : (TRACKS.find(t => t.id === CFG.trk) || TRACKS[0]).name;
  const first = () => { start(); };
  document.addEventListener("pointerdown", first, {once:true}); document.addEventListener("keydown", first, {once:true});
  return {tracks:TRACKS, play, apply, start, scene, setTrack, cycle, step:stepTrack, label, current:() => cur};
})();
