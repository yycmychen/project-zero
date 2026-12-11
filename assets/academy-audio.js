/* PROJECT ZERO original, real-time synthesized soundtrack. No recorded audio or external calls. */
(() => {
  let ctx, master, music, fx, timer, cursor = 0, scene = 'home';
  let prefs = { mute: false, music: .35, fx: .55 };
  const themes = {
    home: { bpm: 84, bass:[33,33,36,31], lead:[69,76,72,74,67,72,64,67], mode: 0 },
    mission: { bpm: 112, bass:[33,36,31,38], lead:[69,72,76,72,74,77,74,67], mode:1 },
    danger: { bpm: 144, bass:[32,32,30,35], lead:[68,71,75,71,66,70,73,70], mode:2 },
    victory: { bpm: 98, bass:[36,43,45,41], lead:[72,76,79,84,81,79,76,79], mode:3 }
  };
  function init() {
    if(!ctx){ const A=window.AudioContext||window.webkitAudioContext;if(!A)return;ctx=new A();master=ctx.createGain();music=ctx.createGain();fx=ctx.createGain();music.connect(master);fx.connect(master);master.connect(ctx.destination);apply(); }
    if(ctx.state==='suspended') ctx.resume().catch(()=>{});
    if(!timer) timer=setInterval(tick,100);
  }
  const pitch = n => 440*Math.pow(2,(n-69)/12);
  function tone(note,t,d,amp,w='sine',bus=fx,sweep=0){if(!ctx||!bus)return;const o=ctx.createOscillator(),g=ctx.createGain();o.type=w;o.frequency.setValueAtTime(pitch(note),t);if(sweep)o.frequency.exponentialRampToValueAtTime(pitch(note+sweep),t+d);g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(Math.max(.0002,amp),t+Math.min(.025,d/3));g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g);g.connect(bus);o.start(t);o.stop(t+d+.02);}
  function noise(t,d,amp,bus){if(!ctx)return;const b=ctx.createBuffer(1,Math.ceil(ctx.sampleRate*d),ctx.sampleRate),a=b.getChannelData(0);for(let i=0;i<a.length;i++)a[i]=(Math.random()*2-1)*(1-i/a.length);const s=ctx.createBufferSource(),f=ctx.createBiquadFilter(),g=ctx.createGain();s.buffer=b;f.type='highpass';f.frequency.value=4200;g.gain.value=amp;s.connect(f);f.connect(g);g.connect(bus);s.start(t);}
  let next=0;
  function tick(){if(!ctx||ctx.state!=='running')return;const th=themes[scene],step=60/th.bpm/2;if(next<ctx.currentTime)next=ctx.currentTime+.03;while(next<ctx.currentTime+.16){const i=cursor%32,bar=Math.floor(i/8),root=th.bass[bar];if(i%4===0)tone(root,next,step*3.1,.115,'triangle',music);if(i%8===0){[0,7,12].forEach((n,j)=>tone(root+24+n,next,step*7.8,.025/(j*.3+1),'sine',music));}if(i%2===0||th.mode===2)tone(th.lead[(i+bar)%8],next,step*.72,.043,'triangle',music);if(th.mode!==0&&i%4===0)tone(37,next,.12,.10,'sine',music,-24);if(th.mode===2||i%4===2)noise(next,.055,.022,music);next+=step;cursor++;}}
  function apply(){if(!ctx)return;master.gain.setTargetAtTime(prefs.mute?0:.55,ctx.currentTime,.045);music.gain.setTargetAtTime(prefs.music,ctx.currentTime,.05);fx.gain.setTargetAtTime(prefs.fx,ctx.currentTime,.05);}
  function sfx(kind='click'){if(!ctx||prefs.mute)return;const t=ctx.currentTime+.007;switch(kind){case 'ok':tone(76,t,.09,.12,'triangle');tone(83,t+.065,.21,.11,'sine');break;case 'error':tone(49,t,.15,.13,'sawtooth',fx,-4);noise(t,.12,.10,fx);break;case 'swap':tone(59,t,.12,.12,'triangle',fx,12);tone(74,t+.07,.12,.08,'sine',fx,-5);break;case 'scan':tone(65,t,.16,.085,'sine',fx,13);break;case 'alert':tone(64,t,.15,.11,'square');tone(60,t+.18,.18,.08,'square');break;case 'unlock':case 'win': [60,67,72,76,79].forEach((n,i)=>tone(n,t+i*.09,.4,.12,'triangle'));break;case 'comms':tone(69,t,.06,.07,'square');tone(81,t+.07,.09,.08,'sine');break;default:tone(74,t,.055,.065,'sine',fx,-3);}}
  window.ZeroAudio={init,setScene(s){if(themes[s]&&s!==scene){scene=s;cursor=0;}},sfx,setPrefs(p){prefs={...prefs,...p};apply();},getPrefs:()=>({...prefs})};
})();
