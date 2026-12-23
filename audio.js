
// EMBER RUSH — AUDIO ENGINE V1

(() => {
  let audio = null;
  let musicBus, effectsBus, master;
  let timer = null;
  let beat = 0;
  let nextBeat = 0;

  let musicEnabled = true;
  let effectsEnabled = true;

  try {
    musicEnabled =
      localStorage.getItem("emberMusic") !== "off";
    effectsEnabled =
      localStorage.getItem("emberEffects") !== "off";
  } catch(e) {}

  function initAudio() {
    try {
      if (!audio) {
        const AudioContext =
          window.AudioContext ||
          window.webkitAudioContext;

        if (!AudioContext) return false;

        audio = new AudioContext();

        master = audio.createGain();
        master.gain.value = .55;

        const compressor =
          audio.createDynamicsCompressor();

        master.connect(compressor);
        compressor.connect(audio.destination);

        musicBus = audio.createGain();
        musicBus.gain.value =
          musicEnabled ? .22 : 0;
        musicBus.connect(master);

        effectsBus = audio.createGain();
        effectsBus.gain.value =
          effectsEnabled ? .55 : 0;
        effectsBus.connect(master);
      }

      if (audio.state === "suspended") {
        audio.resume().catch(() => {});
      }

      return true;
    } catch(e) {
      return false;
    }
  }

  function tone(freq, duration, volume,
    type="sine", endFreq=null,
    when=null, bus=null) {

    if (!audio) return;

    const t = when === null ?
      audio.currentTime : when;

    const osc = audio.createOscillator();
    const gain = audio.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq,t);

    if (endFreq !== null) {
      osc.frequency.exponentialRampToValueAtTime(
        Math.max(1,endFreq),t+duration);
    }

    gain.gain.setValueAtTime(.0001,t);
    gain.gain.exponentialRampToValueAtTime(
      Math.max(.0001,volume),t+.008);

    gain.gain.exponentialRampToValueAtTime(
      .0001,t+duration);

    osc.connect(gain);
    gain.connect(bus || effectsBus);

    osc.start(t);
    osc.stop(t+duration+.02);

    osc.onended = () => {
      osc.disconnect();
      gain.disconnect();
    };
  }

  function noise(duration, volume,
    frequency=1800, when=null, bus=null) {

    if (!audio) return;

    const t = when === null ?
      audio.currentTime : when;

    const length =
      Math.ceil(audio.sampleRate*duration);

    const buffer =
      audio.createBuffer(1,length,audio.sampleRate);

    const data = buffer.getChannelData(0);

    for(let i=0;i<length;i++) {
      data[i] = Math.random()*2-1;
    }

    const source = audio.createBufferSource();
    source.buffer = buffer;

    const filter = audio.createBiquadFilter();
    filter.type = "highpass";
    filter.frequency.value = frequency;

    const gain = audio.createGain();
    gain.gain.setValueAtTime(volume,t);
    gain.gain.exponentialRampToValueAtTime(
      .0001,t+duration);

    source.connect(filter);
    filter.connect(gain);
    gain.connect(bus || effectsBus);

    source.start(t);

    source.onended = () => {
      source.disconnect();
      filter.disconnect();
      gain.disconnect();
    };
  }

  // Original electronic soundtrack
  const bpm = 132;
  const stepTime = 60/bpm/4;

  const bass = [
    41.20,41.20,82.41,41.20,
    41.20,61.74,41.20,82.41,
    32.70,32.70,65.41,32.70,
    36.71,36.71,73.42,36.71
  ];

  const melody = [
    329.63,0,392.00,0,
    493.88,0,392.00,0,
    261.63,0,329.63,0,
    293.66,0,369.99,0
  ];

  function scheduleBeat(t) {
    const s = beat%16;

    // Deep electronic kick
    if(s%4===0) {
      tone(120,.19,.75,"sine",42,t,musicBus);
    }

    // Snare
    if(s===4 || s===12) {
      noise(.12,.22,1100,t,musicBus);
      tone(180,.09,.15,"triangle",85,t,musicBus);
    }

    // Hi-hats
    if(s%2===0) {
      noise(.045,.09,6500,t,musicBus);
    }

    // Driving synth bass
    tone(bass[s],.13,.30,
      "triangle",null,t,musicBus);

    // Dark melodic arpeggio
    if(melody[s]) {
      tone(melody[s],.18,.075,
        "triangle",null,t,musicBus);

      tone(melody[s]*2,.10,.025,
        "sine",null,t+.025,musicBus);
    }

    beat++;
  }

  function startMusic() {
    if(!initAudio()) return;

    stopMusic();

    if(!musicEnabled) return;

    beat=0;
    nextBeat=audio.currentTime+.05;

    musicBus.gain.setTargetAtTime(
      .22,audio.currentTime,.03);

    timer=setInterval(() => {
      if(!audio || mode!=="running" ||
        !musicEnabled) return;

      if(nextBeat<audio.currentTime) {
        nextBeat=audio.currentTime+.03;
      }

      while(nextBeat<audio.currentTime+.12) {
        scheduleBeat(nextBeat);
        nextBeat+=stepTime;
      }
    },25);
  }

  function stopMusic() {
    if(timer!==null) {
      clearInterval(timer);
      timer=null;
    }

    if(audio && musicBus) {
      musicBus.gain.setTargetAtTime(
        0,audio.currentTime,.025);
    }
  }

  function sound(name) {
    if(!effectsEnabled || !audio) return;

    const t=audio.currentTime;

    switch(name) {

      case "coin":
        tone(880,.09,.16,"sine");
        tone(1318.51,.12,.12,
          "sine",null,t+.045);
        break;

      case "jump":
        tone(180,.18,.12,"triangle",620);
        noise(.10,.035,1800);
        break;

      case "slide":
        noise(.23,.12,650);
        tone(210,.18,.08,"triangle",75);
        break;

      case "dodge":
        tone(320,.065,.045,"sine",190);
        break;

      case "shield":
        noise(.35,.10,500);
        tone(180,.35,.15,"triangle",540);
        tone(720,.22,.10,
          "sine",null,t+.15);
        break;

      case "boost":
        tone(70,.65,.22,"sawtooth",400);
        noise(.55,.12,850);
        break;

      case "magnet":
        tone(440,.18,.12,"triangle",880);
        tone(660,.18,.10,
          "triangle",330,t+.12);
        break;

      case "double":
        [440,554.37,659.25].forEach((f,i)=>{
          tone(f,.20,.12,
            "triangle",null,t+i*.07);
        });
        break;

      case "impact":
        noise(.20,.25,250);
        tone(100,.25,.25,"triangle",35);
        break;

      case "caught":
        tone(520,.24,.15,"triangle",760);
        tone(760,.24,.15,
          "triangle",520,t+.25);
        tone(160,.65,.18,
          "triangle",45,t+.5);
        noise(.30,.15,400);
        break;

      case "record":
        [261.63,329.63,392,523.25].forEach(
          (f,i)=>{
            tone(f,.30,.15,
              "triangle",null,t+i*.13);
          }
        );
        break;

      case "start":
        tone(220,.18,.12,"triangle",440);
        tone(660,.20,.10,
          "sine",null,t+.12);
        break;
    }
  }

  // Connect audio to existing gameplay
  const originalStart=start;

  start=function(...args) {
    initAudio();
    originalStart(...args);
    startMusic();
    sound("start");
  };

  const originalMove=move;

  move=function(action) {
    if(mode!=="running") return;

    const oldLane=lane;
    const oldJump=jump;

    originalMove(action);

    if(action==="jump" &&
      oldJump<=0 && jump>0) {
      sound("jump");
    }

    if(action==="slide") sound("slide");

    if(lane!==oldLane) sound("dodge");
  };

  const originalCollect=collect;

  collect=function(type) {
    originalCollect(type);
    sound(type);
  };

  const originalCrash=crash;

  crash=function(...args) {
    const record=Math.floor(score)>best;

    stopMusic();
    originalCrash(...args);
    sound("caught");

    if(record) sound("record");
  };

  // Detect a shield absorbing a collision
  const originalUpdate=update;

  update=function(dt) {
    const hadShield=shield;
    originalUpdate(dt);

    if(hadShield && !shield) {
      sound("impact");
    }
  };

  const originalPause=pauseGame;

  pauseGame=function() {
    originalPause();
    stopMusic();
  };

  // Refresh button handlers to use audio wrappers
  $("start").onclick=start;
  $("retry").onclick=start;
  $("pause").onclick=pauseGame;

  const originalResume=$("resume").onclick;

  $("resume").onclick=function(e) {
    initAudio();
    originalResume.call(this,e);
    startMusic();
  };

  // Audio settings buttons
  const panel=document.createElement("div");

  panel.style.cssText=`
    position:absolute;
    top:110px;
    left:15px;
    display:flex;
    gap:6px;
    z-index:20;
  `;

  function audioButton() {
    const b=document.createElement("button");

    b.style.cssText=`
      padding:8px 10px;
      font-size:10px;
      background:#201520dd;
      border:1px solid #ff805066;
      border-radius:6px;
      min-height:36px;
    `;

    return b;
  }

  const musicButton=audioButton();
  const effectsButton=audioButton();

  function refreshButtons() {
    musicButton.textContent=
      musicEnabled?"♫ MUSIC ON":"♫ MUSIC OFF";

    effectsButton.textContent=
      effectsEnabled?"SFX ON":"SFX OFF";
  }

  musicButton.onclick=()=>{
    musicEnabled=!musicEnabled;

    try {
      localStorage.setItem("emberMusic",
        musicEnabled?"on":"off");
    } catch(e) {}

    if(musicEnabled && mode==="running") {
      startMusic();
    } else {
      stopMusic();
    }

    refreshButtons();
  };

  effectsButton.onclick=()=>{
    effectsEnabled=!effectsEnabled;

    try {
      localStorage.setItem("emberEffects",
        effectsEnabled?"on":"off");
    } catch(e) {}

    if(initAudio()) {
      effectsBus.gain.setTargetAtTime(
        effectsEnabled?.55:0,
        audio.currentTime,.02);
    }

    refreshButtons();
  };

  refreshButtons();

  panel.appendChild(musicButton);
  panel.appendChild(effectsButton);
  $("game").appendChild(panel);

  window.addEventListener("pagehide",()=>{
    stopMusic();
    if(audio) audio.suspend().catch(()=>{});
  });

})();
