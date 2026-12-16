/* RX-0 transform controller. Original synthesized audio, no official audio assets. */
(() => {
 const stage=document.querySelector(".universe-stage"), model=document.querySelector(".mech-model"), transform=document.querySelector("#mech-transform"), sound=document.querySelector("#mech-sound"), modeLabel=document.querySelector("#mech-mode-label"), modeHud=document.querySelector(".mech-mode-hud"), avatarButton=document.querySelector('[data-dva-switch="avatar"]'), coreButton=document.querySelector('[data-dva-switch="core"]');
 if(!stage||!model||!transform||!sound||!modeLabel)return;
 const reduced=matchMedia("(prefers-reduced-motion: reduce)");
 let ntd=false,busy=false,timer=0,ctx=null,master=null,activeNodes=[],enabled=true;
 try{enabled=localStorage.getItem("dva-mecha-sound")!=="off"}catch{}
 function setSound(){sound.textContent=enabled?"Suara: aktif":"Suara: nonaktif";sound.setAttribute("aria-pressed",String(enabled));if(master&&ctx)master.gain.setTargetAtTime(enabled ? .18 : 0,ctx.currentTime,.035)}
 setSound();
 sound.addEventListener("click",()=>{enabled=!enabled;try{localStorage.setItem("dva-mecha-sound",enabled?"on":"off")}catch{}setSound()});
 function stopAudio(){for(const n of activeNodes){try{n.stop()}catch{}}activeNodes=[]}
 async function cue(enter){if(!enabled)return;try{
  const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return;
  if(!ctx){ctx=new AC();master=ctx.createGain();master.gain.value=.18;const limiter=ctx.createDynamicsCompressor();master.connect(limiter);limiter.connect(ctx.destination)}
  await ctx.resume();if(!enabled||document.hidden)return;stopAudio();const t=ctx.currentTime+.025;
  function tone(at,len,start,end,vol,type="sine"){const osc=ctx.createOscillator(),g=ctx.createGain();osc.type=type;osc.frequency.setValueAtTime(start,t+at);osc.frequency.exponentialRampToValueAtTime(Math.max(1,end),t+at+len);g.gain.setValueAtTime(.0001,t+at);g.gain.exponentialRampToValueAtTime(vol,t+at+.045);g.gain.exponentialRampToValueAtTime(.0001,t+at+len);osc.connect(g);g.connect(master);osc.start(t+at);osc.stop(t+at+len+.02);activeNodes.push(osc)}
  function noise(at,len,vol,freq){const buf=ctx.createBuffer(1,Math.floor(ctx.sampleRate*len),ctx.sampleRate),data=buf.getChannelData(0);for(let i=0;i<data.length;i++)data[i]=(Math.random()*2-1)*(1-i/data.length);const src=ctx.createBufferSource(),filter=ctx.createBiquadFilter(),g=ctx.createGain();src.buffer=buf;filter.type="bandpass";filter.frequency.value=freq;filter.Q.value=1.8;g.gain.value=vol;src.connect(filter);filter.connect(g);g.connect(master);src.start(t+at);activeNodes.push(src)}
  tone(0,.58,enter?65:220,enter?220:55,.45,"triangle");tone(.1,1.05,enter?135:440,enter?570:95,.16,"sawtooth");for(let i=0;i<5;i++){noise(.14+i*.18,.16,.4,1200+i*180);tone(.16+i*.18,.10,520+i*95,180+i*60,.08,"square")}
  tone(.95,.8,enter?95:160,enter?57:38,.48,"sine");noise(.92,.38,.38,600);
  const notes=enter?[110,164.81,220,261.63]:[98,146.83,196];notes.forEach((n,i)=>tone(1.05+i*.055,2.05,n,n*.999,.10,"triangle"));
  tone(1.14,.8,enter?330:196,enter?660:110,.12,"sine");
 }catch(e){/* visual transform stays available even if audio is blocked */}}
 function update(){model.dataset.mode=ntd?"ntd":"unicorn";stage.classList.toggle("is-ntd",ntd&&!model.hidden);transform.setAttribute("aria-pressed",String(ntd));transform.textContent=ntd?"Transform · Unicorn":"Transform · NT-D";modeLabel.textContent=ntd?"NT-D / DESTROY MODE":"UNICORN MODE";modeHud.querySelector("small").textContent=ntd?"PSYCHO-FRAME / ACTIVE":"PSYCHO-FRAME / STANDBY"}
 function finish(){busy=false;transform.disabled=false;stage.classList.remove("is-transforming")}
 transform.addEventListener("click",()=>{if(busy)return;if(model.hidden)avatarButton?.click();stage.dispatchEvent(new Event("dva:transform"));ntd=!ntd;update();cue(ntd);if(reduced.matches)return;busy=true;transform.disabled=true;stage.classList.add("is-transforming");clearTimeout(timer);timer=setTimeout(finish,1450)});
 avatarButton?.addEventListener("click",()=>{modeHud.hidden=false;update()});
 coreButton?.addEventListener("click",()=>{stage.classList.remove("is-ntd");modeHud.hidden=true;stopAudio()});
 document.addEventListener("visibilitychange",()=>{if(document.hidden)stopAudio()});
 update();
})();
